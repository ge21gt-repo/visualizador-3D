import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import * as Cesium from "cesium";
import { create } from "zustand";
import { esperarRelevo, useCesiumContext, useRelevo } from "../leaflet";
import { usePainel } from "../../layer-painel/hook";
import { afastamentoDosPaineis } from "../../layer-painel/largura";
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

// Legenda única para as duas camadas: cada uma se registra enquanto está desenhada.
const useLegenda = create<{ modos: ModoEdificacoes[] }>(() => ({ modos: [] }));

function registrarNaLegenda(modo: ModoEdificacoes) {
  useLegenda.setState(({ modos }) => ({ modos: [...modos, modo] }));
  return () =>
    useLegenda.setState(({ modos }) => {
      const i = modos.indexOf(modo);
      return { modos: i < 0 ? modos : [...modos.slice(0, i), ...modos.slice(i + 1)] };
    });
}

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

export function EdificacoesJundiaiLayer({ layer }: Props) {
  const viewer = useCesiumContext();
  const relevo = useRelevo((estado) => estado.relevo);
  const url = layer?.service?.url;
  const modo: ModoEdificacoes = layer?.service?.modo ?? "potencial";
  const corEscolhida = layer?.options?.customColor;
  const bloqueado = modo === "atual" && relevo !== "mdt";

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
      try {
        alturas = await alturasDoRelevo(viewer.terrainProvider, edificacoes);
      } catch (err) {
        console.error("[EdificacoesJundiaiLayer] Falha ao amostrar o relevo:", err);
      }
      if (cancelado || viewer.isDestroyed()) return;

      const sobreMdt = relevo === "mdt";
      const corDoModo = { atual: COR_ATUAL, basico: COR_BASICO, potencial: COR_POTENCIAL }[modo];
      const principal = material(corEscolhida ?? corDoModo);
      const cortado = material(COR_CORTADO);
      const relativoAoChao = new Cesium.ConstantProperty(Cesium.HeightReference.RELATIVE_TO_GROUND);

      fonte = new Cesium.CustomDataSource(`edificacoes-${modo}`);
      edificacoes.forEach((edificacao, indice) => {
        // Altura extrudada e ponto de partida, contados a partir da amostra do relevo.
        const extrusao =
          modo === "atual"
            ? edificacao.altAtual
            : modo === "basico"
              ? edificacao.estoqueBasico
              : edificacao.estoque;
        if (!(extrusao > 0)) return;
        // Os dois potenciais (básico e máximo) empilham sobre o cinza no MDT.
        const desnivel = modo !== "atual" && sobreMdt ? edificacao.altAtual : 0;

        // Fora da área com relevo, a amostra vem ~0 (ou falta): acompanhar o que estiver
        // desenhado, em vez de afundar o prédio num buraco.
        const amostra = alturas[indice];
        const semRelevo = amostra === undefined || Math.abs(amostra) < 5;
        const base = (semRelevo ? 0 : amostra) + desnivel;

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

  useEffect(() => {
    if (!desenhada) return;
    return registrarNaLegenda(modo);
  }, [desenhada, modo]);

  // Só uma das camadas desenha a legenda (a primeira registrada).
  const primeira = useLegenda((estado) => estado.modos[0]);
  return desenhada && primeira === modo ? <LegendaEdificacoes /> : null;
}

const MARGEM = 16;

function LegendaEdificacoes() {
  const modos = useLegenda((estado) => estado.modos);
  const { isOpen, isSubOpen } = usePainel();
  const direita = afastamentoDosPaineis(MARGEM, (isOpen ? 1 : 0) + (isSubOpen ? 1 : 0));

  const itens = [
    modos.includes("atual") && { cor: COR_ATUAL, texto: "Altura praticada (atual)" },
    modos.includes("basico") && { cor: COR_BASICO, texto: "Potencial até o CA básico" },
    modos.includes("potencial") && { cor: COR_POTENCIAL, texto: "Potencial até o CA máximo" },
    DESTACAR_CORTADO && modos.includes("potencial") && {
      cor: COR_CORTADO,
      texto: "Potencial cortado no gabarito (Limite_H)"
    }
  ].filter(Boolean) as { cor: string; texto: string }[];

  return createPortal(
    <div
      className="fixed bottom-12 z-[1000] rounded-md bg-[#303336]/90 px-3 py-2 text-[12px] leading-5 text-white shadow-lg transition-all"
      style={{ right: direita }}
    >
      {itens.map(({ cor, texto }) => (
        <div key={texto} className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: cor }} />
          {texto}
        </div>
      ))}
    </div>,
    document.body
  );
}
