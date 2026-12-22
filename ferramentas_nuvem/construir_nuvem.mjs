// Nuvem de pontos de Jundiaí em 3D Tiles (.pnts), sem Cesium ion.
//
// Uso (PowerShell, de dentro desta pasta):
//   node construir_nuvem.mjs trabalhar <k> <N>   # processo k de N: PDAL + distribuição nos tiles
//   node construir_nuvem.mjs finalizar           # grava os .pnts e o tileset.json
//   (rodar_nuvem.ps1 dispara os N processos e depois o finalizar)
//
// Etapas por arquivo .laz (PDAL do QGIS, em modo streaming = pouca memória):
//   lê (SIRGAS 2000 / UTM 23S, que o cabeçalho não declara) -> tira ruído (classes
//   7 e 18) -> fica com 1 ponto a cada DECIMACAO (~2,4 pts/m²) -> pinta com a
//   ortofoto de 25 cm (COG em Web Mercator) -> converte para lon/lat.
// Depois, aqui:
//   - densidade mista: dentro de RAIO_DENSO da Estação Jundiaí ficam todos os pontos;
//     fora, 1 em 4 (~0,6 pts/m²);
//   - cada ponto vai para um nível de uma "pirâmide" (quadtree em lon/lat, NIVEIS
//     níveis): poucos pontos nos níveis de cima, a maioria no último. O tileset usa
//     refinamento ADD: de longe o Cesium mostra só os níveis de cima (amostra
//     esparsa e uniforme); chegando perto, soma os de baixo. Nenhum ponto é repetido.
//   - formato .pnts (3D Tiles 1.0): POSITION em float32 relativa ao RTC_CENTER do
//     tile (precisão de milímetros) + RGB; 15 bytes por ponto.
// Pontos sem cor (fora da ortofoto, ex.: folhas que faltam) ganham a cor da classe.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// CONFIG_NUVEM permite apontar outro config (ex.: um teste com poucos arquivos).
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CFG = JSON.parse(
  fs.readFileSync(process.env.CONFIG_NUVEM ?? path.join(AQUI, "config_nuvem.json"), "utf8")
);
const {
  pastaLaz, ortofoto, pastaTrabalho, saida, pdal, projData,
  decimacao: DECIMACAO, raioDenso: RAIO_DENSO, fracaoFora: FRACAO_FORA,
  niveis: NIVEIS, estacao: ESTACAO, raiz: RAIZ
} = CFG;

// ---------------------------------------------------------------- geometria
const A = 6378137.0, E2 = 6.69437999014e-3; // WGS84
function ecef(lonDeg, latDeg, h) {
  const lon = (lonDeg * Math.PI) / 180, lat = (latDeg * Math.PI) / 180;
  const s = Math.sin(lat), c = Math.cos(lat);
  const N = A / Math.sqrt(1 - E2 * s * s);
  return [(N + h) * c * Math.cos(lon), (N + h) * c * Math.sin(lon), (N * (1 - E2) + h) * s];
}
const M_LON = 111320 * Math.cos((ESTACAO.lat * Math.PI) / 180), M_LAT = 110574;
function dentroDoRaio(lon, lat) {
  const dx = (lon - ESTACAO.lon) * M_LON, dy = (lat - ESTACAO.lat) * M_LAT;
  return dx * dx + dy * dy <= RAIO_DENSO * RAIO_DENSO;
}
// nível 0 = raiz; nível NIVEIS-1 = folha. Probabilidade 3/4 no último, 3/16 no anterior...
function sortearNivel() {
  const r = Math.random();
  let acumulado = 0;
  for (let nivel = NIVEIS - 1; nivel > 0; nivel--) {
    acumulado += 0.75 * Math.pow(0.25, NIVEIS - 1 - nivel);
    if (r < acumulado) return nivel;
  }
  return 0;
}
function celula(nivel, lon, lat) {
  const n = 2 ** nivel;
  const x = Math.min(n - 1, Math.max(0, Math.floor(((lon - RAIZ.oeste) / (RAIZ.leste - RAIZ.oeste)) * n)));
  const y = Math.min(n - 1, Math.max(0, Math.floor(((lat - RAIZ.sul) / (RAIZ.norte - RAIZ.sul)) * n)));
  return [x, y];
}
function limitesDoNo(nivel, x, y) {
  const n = 2 ** nivel, dl = (RAIZ.leste - RAIZ.oeste) / n, db = (RAIZ.norte - RAIZ.sul) / n;
  return { oeste: RAIZ.oeste + x * dl, leste: RAIZ.oeste + (x + 1) * dl, sul: RAIZ.sul + y * db, norte: RAIZ.sul + (y + 1) * db };
}
const centroCache = new Map();
function centroDoNo(id) {
  let c = centroCache.get(id);
  if (!c) {
    const [nivel, x, y] = id.split("_").map(Number);
    const l = limitesDoNo(nivel, x, y);
    c = ecef((l.oeste + l.leste) / 2, (l.sul + l.norte) / 2, 750);
    centroCache.set(id, c);
  }
  return c;
}
// Cor por classe ASPRS, para pontos sem ortofoto.
const COR_CLASSE = { 2: [150, 120, 90], 3: [120, 170, 90], 4: [70, 140, 60], 5: [40, 110, 40], 6: [170, 170, 170], 9: [60, 110, 200] };

// ---------------------------------------------------------------- recorte (opcional)
// CFG.recorte = {oeste, sul, leste, norte} em graus: só os pontos dentro dele, e só as
// folhas cujo cabeçalho (UTM 23S) toca o recorte. A conversão graus -> UTM é linear em
// volta da estação (308.368 / 7.433.637), com folga de 300 m: só serve para escolher
// folhas; o corte fino é feito ponto a ponto, em lon/lat.
const RECORTE = CFG.recorte ?? null;
function folhaTocaRecorte(arquivo) {
  if (!RECORTE) return true;
  const fd = fs.openSync(path.join(pastaLaz, arquivo), "r");
  const h = Buffer.alloc(227);
  fs.readSync(fd, h, 0, 227, 0);
  fs.closeSync(fd);
  const maxX = h.readDoubleLE(179), minX = h.readDoubleLE(187), maxY = h.readDoubleLE(195), minY = h.readDoubleLE(203);
  const utmX = (lon) => 308368 + (lon - ESTACAO.lon) * M_LON, utmY = (lat) => 7433637 + (lat - ESTACAO.lat) * M_LAT;
  const F = 300;
  return maxX >= utmX(RECORTE.oeste) - F && minX <= utmX(RECORTE.leste) + F &&
         maxY >= utmY(RECORTE.sul) - F && minY <= utmY(RECORTE.norte) + F;
}
// CFG.densidadeAlvo (pontos/m², 21/12): em vez de um "1 a cada N" fixo, cada folha ganha o
// próprio N, para todas chegarem perto da mesma densidade (as folhas variam de ~9 a ~17
// pontos/m²). Contagem e caixa vêm do cabeçalho do .laz (a parte não comprimida).
function decimacaoDaFolha(arquivo) {
  if (!CFG.densidadeAlvo) return DECIMACAO;
  const fd = fs.openSync(path.join(pastaLaz, arquivo), "r");
  const h = Buffer.alloc(375);
  fs.readSync(fd, h, 0, 375, 0);
  fs.closeSync(fd);
  const menor = h[25];
  let total = h.readUInt32LE(107);
  if (!total && menor >= 4) total = Number(h.readBigUInt64LE(247));
  const maxX = h.readDoubleLE(179), minX = h.readDoubleLE(187), maxY = h.readDoubleLE(195), minY = h.readDoubleLE(203);
  const area = Math.max(1, (maxX - minX) * (maxY - minY));
  return Math.max(1, Math.round(total / area / CFG.densidadeAlvo));
}
const dentroDoRecorte = (lon, lat) =>
  !RECORTE || (lon >= RECORTE.oeste && lon <= RECORTE.leste && lat >= RECORTE.sul && lat <= RECORTE.norte);

// ---------------------------------------------------------------- trabalhar
function trabalhar(k, N) {
  // Cópias de download "X (1).laz" com o original "X.laz" na pasta: puladas (as 4 que
  // existiam em 26/11 eram idênticas byte a byte e duplicavam os pontos).
  const todos = CFG.soArquivos ?? fs.readdirSync(pastaLaz).filter((f) => f.toLowerCase().endsWith(".laz"));
  const arquivos = todos
    .filter((f) => !(/ \(\d+\)\.laz$/i.test(f) && todos.includes(f.replace(/ \(\d+\)(\.laz)$/i, "$1"))))
    .filter(folhaTocaRecorte).sort();
  if (k === 0) console.log(`[0] folhas a processar: ${arquivos.length}`);
  const meus = arquivos.filter((_, i) => i % N === k);
  const pastaNos = path.join(pastaTrabalho, "nos", String(k));
  fs.mkdirSync(pastaNos, { recursive: true });
  const feitos = path.join(pastaTrabalho, `feitos_${k}.txt`);
  const jaFeitos = new Set(fs.existsSync(feitos) ? fs.readFileSync(feitos, "utf8").split("\n").filter(Boolean) : []);
  const statsArq = path.join(pastaTrabalho, `stats_${k}.json`);
  const stats = fs.existsSync(statsArq) ? JSON.parse(fs.readFileSync(statsArq, "utf8")) : {}; // id -> [n, hMin, hMax]

  for (const arquivo of meus) {
    if (jaFeitos.has(arquivo)) continue;
    const t0 = Date.now();
    const lasTemp = path.join(pastaTrabalho, `tmp_${k}.las`).replace(/\\/g, "/");
    const pipeline = [
      { type: "readers.las", filename: path.join(pastaLaz, arquivo).replace(/\\/g, "/"), override_srs: "EPSG:31983" },
      { type: "filters.range", limits: "Classification![7:7],Classification![18:18]" },
      { type: "filters.decimation", step: decimacaoDaFolha(arquivo) },
      { type: "filters.reprojection", out_srs: "EPSG:3857" },
      { type: "filters.colorization", raster: ortofoto.replace(/\\/g, "/"), dimensions: "Red:1:1.0, Green:2:1.0, Blue:3:1.0" },
      { type: "filters.reprojection", out_srs: "EPSG:4326" },
      { type: "writers.las", filename: lasTemp, scale_x: 1e-7, scale_y: 1e-7, scale_z: 0.01,
        offset_x: -47, offset_y: -23, offset_z: 0, minor_version: 2, dataformat_id: 2 }
    ];
    const pj = path.join(pastaTrabalho, `pipeline_${k}.json`);
    fs.writeFileSync(pj, JSON.stringify(pipeline));
    // GDAL_CACHEMAX (MB) limita o cache da ortofoto em cada PDAL; sem isso o GDAL reserva
    // ~5% da RAM por processo (21/12: teto de 10 GB no total).
    const env = { ...process.env, PROJ_DATA: projData };
    if (CFG.gdalCacheMb) env.GDAL_CACHEMAX = String(CFG.gdalCacheMb);
    const r = spawnSync(pdal, ["pipeline", "--stream", pj], { env, encoding: "utf8" });
    if (r.status !== 0) {
      fs.appendFileSync(path.join(pastaTrabalho, `erros_${k}.txt`), `${arquivo}: ${r.stderr}\n`);
      console.log(`[${k}] ERRO em ${arquivo}`);
      continue;
    }

    // Distribui os pontos nos nós da pirâmide (buffers por nó, gravados em blocos).
    const fd = fs.openSync(lasTemp, "r");
    const h = Buffer.alloc(375);
    fs.readSync(fd, h, 0, 375, 0);
    const offPts = h.readUInt32LE(96), tam = h.readUInt16LE(105), total = h.readUInt32LE(107);
    const sx = h.readDoubleLE(131), sy = h.readDoubleLE(139), sz = h.readDoubleLE(147);
    const ox = h.readDoubleLE(155), oy = h.readDoubleLE(163), oz = h.readDoubleLE(171);
    const buffers = new Map(); // id -> {buf, uso}
    const gravar = (id, b) => fs.appendFileSync(path.join(pastaNos, id + ".bin"), b);
    const BLOCO = 200000;
    const leitura = Buffer.alloc(tam * BLOCO);
    let mantidos = 0;
    for (let lido = 0; lido < total; lido += BLOCO) {
      const qtd = Math.min(BLOCO, total - lido);
      fs.readSync(fd, leitura, 0, qtd * tam, offPts + lido * tam);
      for (let i = 0; i < qtd; i++) {
        const p = i * tam;
        const classe = leitura[p + 15] & 0x1f;
        if (classe === 7 || classe === 18) continue;
        const lon = leitura.readInt32LE(p) * sx + ox, lat = leitura.readInt32LE(p + 4) * sy + oy, alt = leitura.readInt32LE(p + 8) * sz + oz;
        if (!dentroDoRecorte(lon, lat)) continue;
        if (!dentroDoRaio(lon, lat) && Math.random() >= FRACAO_FORA) continue;
        let r8 = leitura.readUInt16LE(p + 20), g8 = leitura.readUInt16LE(p + 22), b8 = leitura.readUInt16LE(p + 24);
        if (r8 > 255 || g8 > 255 || b8 > 255) { r8 >>= 8; g8 >>= 8; b8 >>= 8; }
        if (r8 + g8 + b8 === 0) [r8, g8, b8] = COR_CLASSE[classe] ?? [200, 200, 200];
        const nivel = sortearNivel();
        const [cx, cy] = celula(nivel, lon, lat);
        const id = `${nivel}_${cx}_${cy}`;
        const centro = centroDoNo(id);
        const [X, Y, Z] = ecef(lon, lat, alt);
        let e = buffers.get(id);
        if (!e) { e = { buf: Buffer.alloc(16 * 8192), uso: 0 }; buffers.set(id, e); }
        if (e.uso + 16 > e.buf.length) { gravar(id, e.buf.subarray(0, e.uso)); e.uso = 0; }
        e.buf.writeFloatLE(X - centro[0], e.uso);
        e.buf.writeFloatLE(Y - centro[1], e.uso + 4);
        e.buf.writeFloatLE(Z - centro[2], e.uso + 8);
        e.buf[e.uso + 12] = r8; e.buf[e.uso + 13] = g8; e.buf[e.uso + 14] = b8; e.buf[e.uso + 15] = classe;
        e.uso += 16;
        const s = stats[id] ?? (stats[id] = [0, Infinity, -Infinity]);
        s[0]++; if (alt < s[1]) s[1] = alt; if (alt > s[2]) s[2] = alt;
        mantidos++;
      }
    }
    fs.closeSync(fd);
    for (const [id, e] of buffers) if (e.uso) gravar(id, e.buf.subarray(0, e.uso));
    fs.unlinkSync(lasTemp);
    fs.writeFileSync(statsArq, JSON.stringify(stats));
    fs.appendFileSync(feitos, arquivo + "\n");
    console.log(`[${k}] ${arquivo}: ${total.toLocaleString("pt-BR")} lidos, ${mantidos.toLocaleString("pt-BR")} mantidos, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  console.log(`[${k}] terminou`);
}

// ---------------------------------------------------------------- finalizar
function finalizar() {
  const pastaNos = path.join(pastaTrabalho, "nos");
  const stats = {};
  for (const f of fs.readdirSync(pastaTrabalho).filter((n) => /^stats_\d+\.json$/.test(n))) {
    for (const [id, [n, a, b]] of Object.entries(JSON.parse(fs.readFileSync(path.join(pastaTrabalho, f), "utf8")))) {
      const s = stats[id] ?? (stats[id] = [0, Infinity, -Infinity]);
      s[0] += n; s[1] = Math.min(s[1], a); s[2] = Math.max(s[2], b);
    }
  }
  const workers = fs.readdirSync(pastaNos);
  fs.mkdirSync(saida, { recursive: true });
  let pontos = 0, bytes = 0;

  for (const id of Object.keys(stats)) {
    const partes = workers.map((w) => path.join(pastaNos, w, id + ".bin")).filter((f) => fs.existsSync(f));
    const dados = Buffer.concat(partes.map((f) => fs.readFileSync(f)));
    const n = dados.length / 16;
    const pos = Buffer.alloc(n * 12), rgb = Buffer.alloc(n * 3);
    for (let i = 0; i < n; i++) {
      dados.copy(pos, i * 12, i * 16, i * 16 + 12);
      dados.copy(rgb, i * 3, i * 16 + 12, i * 16 + 15);
    }
    const centro = centroDoNo(id);
    const json = { POINTS_LENGTH: n, RTC_CENTER: centro, POSITION: { byteOffset: 0 }, RGB: { byteOffset: n * 12 } };
    let jsonBuf = Buffer.from(JSON.stringify(json));
    const padJson = (8 - ((28 + jsonBuf.length) % 8)) % 8;
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(padJson, 0x20)]);
    let bin = Buffer.concat([pos, rgb]);
    bin = Buffer.concat([bin, Buffer.alloc((8 - (bin.length % 8)) % 8)]);
    const cab = Buffer.alloc(28);
    cab.write("pnts", 0, "ascii");
    cab.writeUInt32LE(1, 4);
    cab.writeUInt32LE(28 + jsonBuf.length + bin.length, 8);
    cab.writeUInt32LE(jsonBuf.length, 12);
    cab.writeUInt32LE(bin.length, 16);
    const [nivel] = id.split("_");
    fs.mkdirSync(path.join(saida, nivel), { recursive: true });
    const arq = Buffer.concat([cab, jsonBuf, bin]);
    fs.writeFileSync(path.join(saida, nivel, id + ".pnts"), arq);
    pontos += n; bytes += arq.length;
    for (const f of partes) fs.unlinkSync(f);
  }

  // Hierarquia: todo nó com pontos e todos os seus ancestrais. A faixa de altura de
  // cada nó cobre a dele e a de todos os descendentes (acumulada subindo a pirâmide).
  const faixa = new Map(); // id -> [hMin, hMax]
  for (const [id, s] of Object.entries(stats)) {
    let [nivel, x, y] = id.split("_").map(Number);
    while (nivel >= 0) {
      const chave = `${nivel}_${x}_${y}`;
      const f = faixa.get(chave);
      if (!f) faixa.set(chave, [s[1], s[2]]);
      else { f[0] = Math.min(f[0], s[1]); f[1] = Math.max(f[1], s[2]); }
      nivel--; x >>= 1; y >>= 1;
    }
  }
  const existe = new Set(faixa.keys());
  const alturaDoNo = (nivel, x, y) => faixa.get(`${nivel}_${x}_${y}`);
  const rad = (g) => (g * Math.PI) / 180;
  // Erro geométrico: ~espaçamento dos pontos que faltam abaixo do nível (metade a cada nível).
  // CFG.erroRaiz: 1024 para o município (raiz ~35 km); proporcionalmente menor num recorte.
  const ERRO_RAIZ = CFG.erroRaiz ?? 1024;
  const erroDoNivel = (nivel) => (nivel === NIVEIS - 1 ? 0 : ERRO_RAIZ / 2 ** nivel);
  function no(nivel, x, y) {
    const id = `${nivel}_${x}_${y}`;
    const l = limitesDoNo(nivel, x, y);
    const [hMin, hMax] = alturaDoNo(nivel, x, y);
    const t = {
      boundingVolume: { region: [rad(l.oeste), rad(l.sul), rad(l.leste), rad(l.norte), hMin - 5, hMax + 5] },
      geometricError: erroDoNivel(nivel),
      refine: "ADD"
    };
    if (stats[id]) t.content = { uri: `${nivel}/${id}.pnts` };
    const filhos = [];
    if (nivel < NIVEIS - 1)
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]])
        if (existe.has(`${nivel + 1}_${2 * x + dx}_${2 * y + dy}`)) filhos.push(no(nivel + 1, 2 * x + dx, 2 * y + dy));
    if (filhos.length) t.children = filhos;
    return t;
  }
  const tileset = { asset: { version: "1.0", generator: "construir_nuvem.mjs (IGC/IDESP)" }, geometricError: ERRO_RAIZ * 4, root: no(0, 0, 0) };
  fs.writeFileSync(path.join(saida, "tileset.json"), JSON.stringify(tileset));
  console.log(`tiles: ${Object.keys(stats).length} | pontos: ${pontos.toLocaleString("pt-BR")} | ${(bytes / 1073741824).toFixed(2)} GB em ${saida}`);
}

const [modo, a, b] = process.argv.slice(2);
if (modo === "trabalhar") trabalhar(Number(a), Number(b));
else if (modo === "finalizar") finalizar();
else console.log("uso: node construir_nuvem.mjs trabalhar <k> <N> | finalizar");
