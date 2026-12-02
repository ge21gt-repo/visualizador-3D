// Compara o front publicado em homologação com o repositório local, arquivo por
// arquivo. Somente leitura (só GET). O Vite em modo dev entrega cada módulo com um
// sourcemap embutido que traz o fonte original, então a comparação é com o texto
// real, sem depender de acesso ao GitHub da GE.
//
// Uso: node conferir_homologacao.mjs [saida.json] [pasta do repositório]

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const SITE = "https://homologa.idesp.sp.gov.br/mapas3d";
// Terceiro argumento opcional: comparar com outra pasta (ex.: o zip do GitHub).
const REPO = process.argv[3] ?? "C:/Users/davi.couto/Documents/PROJETOS/3D/v11/idesp-visualizador-ui";
// O site roda em modo dev e sente a carga: com 4 pedidos simultâneos e uma aba
// aberta, arquivos chegaram a levar 56 s (05/11). Não rodar junto com outro teste.
const SIMULTANEOS = 2;
const COM_SOURCEMAP = /\.(tsx?|jsx?)$/;
const CONFIG = [
  "package.json",
  "yarn.lock",
  "index.html",
  "Dockerfile",
  "vite.config.ts",
  "tailwind.config.js",
  "tsconfig.json",
  "env.example"
];

const normalizar = (texto) => texto.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

function fonteDoSourcemap(modulo) {
  const marca = "sourceMappingURL=data:application/json;base64,";
  const inicio = modulo.lastIndexOf(marca);
  if (inicio < 0) return null;
  const base64 = modulo.slice(inicio + marca.length).trim();
  const mapa = JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
  return mapa.sourcesContent?.[0] ?? null;
}

function primeiraDiferenca(a, b) {
  const la = a.split("\n");
  const lb = b.split("\n");
  for (let i = 0; i < Math.max(la.length, lb.length); i++) {
    if (la[i] !== lb[i])
      return { linha: i + 1, local: la[i]?.slice(0, 160), site: lb[i]?.slice(0, 160) };
  }
  return null;
}

async function conferir(caminho) {
  // Os testes importam vitest, que não está no package.json: o site responde 500,
  // mas o app nunca os carrega.
  if (/\.test\.tsx?$/.test(caminho)) return { caminho, estado: "nao_comparavel" };
  const url = `${SITE}/${caminho}`;
  const resposta = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!resposta.ok) return { caminho, estado: "ausente", http: resposta.status };

  const local = readFileSync(join(REPO, caminho));
  if (!COM_SOURCEMAP.test(caminho) || caminho.endsWith("vite.config.ts")) {
    if (/\.(css|scss)$/.test(caminho) || caminho.endsWith(".ts"))
      return { caminho, estado: "nao_comparavel" };
    const site = Buffer.from(await resposta.arrayBuffer());
    if (local.equals(site)) return { caminho, estado: "igual" };
    const a = normalizar(local.toString("utf8"));
    const b = normalizar(site.toString("utf8"));
    if (a === b) return { caminho, estado: "igual" };
    return { caminho, estado: "diferente", ...primeiraDiferenca(a, b) };
  }

  const fonte = fonteDoSourcemap(await resposta.text());
  if (fonte === null) return { caminho, estado: "sem_fonte" };
  const a = normalizar(local.toString("utf8"));
  const b = normalizar(fonte);
  if (a === b) return { caminho, estado: "igual" };
  return { caminho, estado: "diferente", ...primeiraDiferenca(a, b) };
}

const comGit = existsSync(join(REPO, ".git"));
const versionados = comGit
  ? execFileSync("git", ["-C", REPO, "ls-files", "src"], {
      encoding: "utf8",
      maxBuffer: 1 << 24
    })
      .split("\n")
      .filter(Boolean)
  : readdirSync(join(REPO, "src"), { recursive: true, withFileTypes: true })
      .filter((d) => d.isFile())
      .map((d) => relative(REPO, join(d.parentPath, d.name)).replaceAll("\\", "/"));
const fila = [...CONFIG, ...versionados];
const resultados = [];

async function trabalhador() {
  while (fila.length) {
    const caminho = fila.shift();
    try {
      resultados.push(await conferir(caminho));
    } catch (erro) {
      resultados.push({ caminho, estado: "erro", erro: String(erro).slice(0, 120) });
    }
  }
}
await Promise.all(Array.from({ length: SIMULTANEOS }, trabalhador));

const contagem = {};
for (const r of resultados) contagem[r.estado] = (contagem[r.estado] ?? 0) + 1;
const head = comGit
  ? execFileSync("git", ["-C", REPO, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim()
  : REPO;

console.log(`Comparado com: ${head} | arquivos conferidos: ${resultados.length}`);
console.log(contagem);
for (const estado of ["diferente", "ausente", "sem_fonte", "erro"]) {
  const lista = resultados.filter((r) => r.estado === estado);
  if (lista.length) console.log(`\n--- ${estado} (${lista.length})`);
  lista.slice(0, 40).forEach((r) => console.log(JSON.stringify(r)));
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(resultados, null, 1));
