import { useEffect, useState } from "react";
import * as Cesium from "cesium";
import { esperarRelevo, useCesiumContext, useMapType, useRelevo } from "../leaflet";
import { LegendaJundiai, useItensNaLegenda } from "./legenda-jundiai";
import {
  alturasDoRelevo,
  carregarEdificacoes,
  Edificacao
} from "../../../service/edificacoes";

// Construções de Jundiaí em dois modos, sobre o MESMO arquivo lido uma vez
// (service/edificacoes.ts). Regras da reunião de 09/11 com a Ana:
//
// | relevo | "atual" (cinza)                  | "potencial" (laranja; vermelho se cortado)           |
// |--------|----------------------------------|------------------------------------------------------|
// | MDS    | bloqueado: o MDS já tem o prédio | do telhado (amostra do MDS) até + estoque            |
// | MDT    | do chão até + Alt_Atual          | de chão + Alt_Atual até chão + min(CA máx, gabarito) |
//
// Desde 21/12 (Renato), os potenciais também ficam bloqueados no MDS (o painel trava o olho,
// ver folder-item.tsx); a linha "MDS" da tabela fica só como histórico.
// Sem relevo ("2D (Sem Relevo)" no menu, 22/12, Renato): mesma regra do MDT, com o chão liso
// na altura 0.
// Só existem no 3D: no mapa 2D o olho fica travado (22/12, Renato).
// "null não mexe": sem CA máximo não há bloco laranja. Prédio sem altura positiva não é criado.
// O Cesium3DBuildingsLayer continua existindo para as camadas 3D enviadas por upload.
//
// Desempenho: as entidades são montadas JÁ com altura e cor, num CustomDataSource fora da
// cena, e só então entram no viewer. Criar dentro da cena e mexer nas propriedades depois
// faz o Cesium refazer a geometria de cada prédio a cada mudança (com 16 mil prédios, a
// página trava). Trocar relevo ou cor monta um conjunto novo e troca de uma vez.

// "basico" (27/11, Renato): como o "potencial", mas até o CA básico (azul).
export type ModoEdificacoes = "atual" | "basico" | "potencial";

export const COR_ATUAL = "#9CA3AF";
export const COR_BASICO = "#2563EB";
export const COR_POTENCIAL = "#F97316";
export const COR_CORTADO = "#DC2626";

// Opaco (26/11, Renato): cinza, laranja e vermelho sem transparência.
const ALFA = 1;

// Destaque em vermelho do potencial cortado no gabarito (Limite_H) DESLIGADO
// (27/11, Renato): o bloco continua com a altura cortada, só fica laranja como os
// outros, e a legenda perde o item "Potencial cortado no gabarito". A conta de
// edificacao.cortado (service/edificacoes.ts) segue existindo.
// A REFATORAR: tirar de vez COR_CORTADO, o material `cortado` e o item da legenda,
// ou reativar o destaque, conforme a regra que a Ana definir.
const DESTACAR_CORTADO = false;

type Props = {
  layer: {
    service?: { url?: string; modo?: ModoEdificacoes };
    options?: { customColor?: string };
  };
};

function material(cor: string, alfa = ALFA) {
  return new Cesium.ColorMaterialProperty(Cesium.Color.fromCssColorString(cor).withAlpha(alfa));
}

// Contornos em coordenadas 3D, calculados uma vez por prédio e reaproveitados nas trocas.
const contornos = new WeakMap<Edificacao, Cesium.PolygonHierarchy[]>();

function contornosDe(edificacao: Edificacao) {
  let lista = contornos.get(edificacao);
  if (!lista) {
    lista = edificacao.aneis.map(
      (anel) => new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArray(anel.flat()))
    );
    contornos.set(edificacao, lista);
  }
  return lista;
}

// Metros que o modo desenha em cada prédio; 0 = o prédio não aparece naquela camada.
function alturaDoModo(edificacao: Edificacao, modo: ModoEdificacoes) {
  if (modo === "atual") return edificacao.altAtual;
  return modo === "basico" ? edificacao.estoqueBasico : edificacao.estoque;
}

const COR_DO_MODO = { atual: COR_ATUAL, basico: COR_BASICO, potencial: COR_POTENCIAL };

export function EdificacoesJundiaiLayer({ layer }: Props) {
  const { isCesium } = useMapType();
  const viewer = useCesiumContext();
  const relevo = useRelevo((estado) => estado.relevo);
  const url = layer?.service?.url;
  const modo: ModoEdificacoes = layer?.service?.modo ?? "potencial";
  const corEscolhida = layer?.options?.customColor;
  // Valem no 3D, sobre o MDT ou sem relevo; no MDS o prédio já está no relevo.
  const bloqueado = !isCesium || relevo === "mds";

  const [edificacoes, setEdificacoes] = useState<Edificacao[] | null>(null);
  const [desenhada, setDesenhada] = useState(false);

  // 1) Lê o arquivo (a promessa é a mesma para as duas camadas e para a seleção).
  useEffect(() => {
    if (!url || bloqueado) return;
    let cancelado = false;
    carregarEdificacoes(url)
      .then((lista) => !cancelado && setEdificacoes(lista))
      .catch((err) => console.error("[EdificacoesJundiaiLayer] Falha ao carregar:", err));
    return () => {
      cancelado = true;
      setEdificacoes(null);
    };
  }, [url, bloqueado]);

  // 2) Monta as entidades sobre o relevo atual e põe na cena de uma vez.
  useEffect(() => {
    if (!viewer || !edificacoes) return;
    let cancelado = false;
    let fonte: Cesium.CustomDataSource | null = null;

    (async () => {
      await esperarRelevo(viewer);
      if (cancelado || viewer.isDestroyed()) return;
      let alturas: (number | undefined)[] = [];
      // Sem relevo não há o que amostrar: o chão é 0 em todo lugar.
      if (relevo === null) alturas = edificacoes.map(() => 0);
      else try {
        alturas = await alturasDoRelevo(viewer.terrainProvider, edificacoes);
      } catch (err) {
        console.error("[EdificacoesJundiaiLayer] Falha ao amostrar o relevo:", err);
      }
      if (cancelado || viewer.isDestroyed()) return;

      const sobreOChao = relevo !== "mds";
      const principal = material(corEscolhida ?? COR_DO_MODO[modo]);
      const cortado = material(COR_CORTADO);
      const relativoAoChao = new Cesium.ConstantProperty(Cesium.HeightReference.RELATIVE_TO_GROUND);

      fonte = new Cesium.CustomDataSource(`edificacoes-${modo}`);
      edificacoes.forEach((edificacao, indice) => {
        // Altura extrudada e ponto de partida, contados a partir da amostra do relevo.
        const extrusao = alturaDoModo(edificacao, modo);
        if (!(extrusao > 0)) return;
        // Os dois potenciais (básico e máximo) empilham sobre o cinza.
        const desnivel = modo !== "atual" && sobreOChao ? edificacao.altAtual : 0;

        // Fora da área com relevo, a amostra vem ~0 (ou falta): acompanhar o que estiver
        // desenhado, em vez de afundar o prédio num buraco.
        const amostra = alturas[indice];
        // Com o globo liso a base é 0 mesmo, em altura absoluta (heightReference pesa, ver abaixo).
        const semRelevo = relevo !== null && (amostra === undefined || Math.abs(amostra) < 5);
        const base = (semRelevo ? 0 : (amostra ?? 0)) + desnivel;

        contornosDe(edificacao).forEach((hierarquia, parte) => {
          fonte!.entities.add({
            id: `${edificacao.id}:${modo}:${parte}`,
            polygon: {
              hierarchy: hierarquia,
              height: base,
              extrudedHeight: base + extrusao,
              // heightReference SÓ quando precisa acompanhar o chão. Basta declarar a
              // opção (mesmo com NONE) para o Cesium pôr em cada polígono um
              // TerrainOffsetProperty que consulta a malha do relevo: com 11 mil prédios
              // sobre o MDS, o primeiro quadro travava a página por 61 s (medido em
              // 09/11; sem a opção, 1,1 s). Com altura absoluta, não declarar nada.
              ...(semRelevo && {
                heightReference: relativoAoChao,
                extrudedHeightReference: relativoAoChao
              }),
              material:
                DESTACAR_CORTADO && modo === "potencial" && edificacao.cortado ? cortado : principal,
              outline: false
            }
          });
        });
      });

      viewer.dataSources.add(fonte);
      setDesenhada(true);
    })();

    return () => {
      cancelado = true;
      setDesenhada(false);
      if (fonte && !viewer.isDestroyed()) viewer.dataSources.remove(fonte, true);
    };
  }, [viewer, edificacoes, relevo, modo, corEscolhida]);

  // Quadro de legenda comum da pasta (legenda-jundiai.tsx): cada camada entra com o seu item.
  const chave = `edificacoes-${modo}`;
  const itens = {
    atual: [{ cor: COR_ATUAL, texto: "Altura praticada (atual)" }],
    basico: [{ cor: COR_BASICO, texto: "Potencial até o CA básico" }],
    potencial: [
      { cor: COR_POTENCIAL, texto: "Potencial até o CA máximo" },
      ...(DESTACAR_CORTADO
        ? [{ cor: COR_CORTADO, texto: "Potencial cortado no gabarito (Limite_H)" }]
        : [])
    ]
  }[modo];
  useItensNaLegenda(chave, { atual: 1, basico: 2, potencial: 3 }[modo], itens, desenhada);
  return desenhada ? <LegendaJundiai chave={chave} /> : null;
}
