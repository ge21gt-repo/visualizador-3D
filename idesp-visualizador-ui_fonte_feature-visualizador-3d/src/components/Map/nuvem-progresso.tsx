import { useEffect, useState } from "react";
import { create } from "zustand";
import * as Cesium from "cesium";
import { useRelevo } from "./leaflet";

// Barra de carregamento da nuvem de pontos (16/12/2026, pedido do Sandro).
// O progresso é real: vem dos eventos do Cesium3DTileset da nuvem.
// - loadProgress(pedidosPendentes, tilesProcessando): quantos pedaços faltam para a vista atual;
// - tileLoad / tileFailed: um pedaço terminou (carregado ou com erro);
// - allTilesLoaded: a vista atual está completa.
// Aparece quando a nuvem é ligada e sempre que a vista muda (girar, aproximar) e há
// pedaços pendentes; some quando a vista fica completa ou quando a nuvem é desligada.
type Estado = {
  visivel: boolean;
  carregados: number; // pedaços terminados nesta rodada de carregamento
  pendentes: number; // pedidos + tiles em processamento informados pelo Cesium
};
export const useProgressoNuvem = create<Estado>(() => ({
  visivel: false,
  carregados: 0,
  pendentes: 0
}));

const tilesetsObservados = new WeakSet<Cesium.Cesium3DTileset>();
let timerSumir: ReturnType<typeof setTimeout> | undefined;

function nuvemLigada() {
  return useRelevo.getState().nuvem;
}

export function observarNuvem(tileset: Cesium.Cesium3DTileset) {
  if (tilesetsObservados.has(tileset)) return;
  tilesetsObservados.add(tileset);

  // Chamada quando a nuvem é ligada: mostra a barra já, antes do primeiro evento.
  (tileset as any).__mostrarProgressoNuvem = () => {
    if (timerSumir) clearTimeout(timerSumir);
    if (!tileset.tilesLoaded) {
      useProgressoNuvem.setState({ visivel: true, carregados: 0, pendentes: 0 });
    }
  };
  (tileset as any).__esconderProgressoNuvem = () => {
    if (timerSumir) clearTimeout(timerSumir);
    useProgressoNuvem.setState({ visivel: false });
  };

  const terminouUm = () => {
    const e = useProgressoNuvem.getState();
    if (e.visivel) useProgressoNuvem.setState({ carregados: e.carregados + 1 });
  };
  tileset.tileLoad.addEventListener(terminouUm);
  tileset.tileFailed.addEventListener(terminouUm);

  tileset.loadProgress.addEventListener((pedidos: number, processando: number) => {
    const pendentes = pedidos + processando;
    const e = useProgressoNuvem.getState();
    if (!nuvemLigada() || !tileset.show) return;
    if (pendentes > 0) {
      if (timerSumir) clearTimeout(timerSumir);
      // Nova rodada (ex.: girou ou aproximou depois de completo): recomeça a contagem.
      useProgressoNuvem.setState({
        visivel: true,
        pendentes,
        carregados: e.visivel ? e.carregados : 0
      });
    } else if (e.visivel) {
      useProgressoNuvem.setState({ pendentes: 0 });
    }
  });

  tileset.allTilesLoaded.addEventListener(() => {
    if (!useProgressoNuvem.getState().visivel) return;
    if (timerSumir) clearTimeout(timerSumir);
    // Mostra 100% por um instante e some.
    useProgressoNuvem.setState({ pendentes: 0 });
    timerSumir = setTimeout(() => {
      useProgressoNuvem.setState({ visivel: false, carregados: 0, pendentes: 0 });
    }, 400);
  });
}

export function BarraCarregamentoNuvem() {
  const { visivel, carregados, pendentes } = useProgressoNuvem();
  const nuvem = useRelevo((s) => s.nuvem);
  const [montada, setMontada] = useState(false);
  useEffect(() => setMontada(true), []);
  if (!montada || !visivel || !nuvem) return null;

  const total = carregados + pendentes;
  // Enquanto o tileset.json ainda não chegou, não há contagem: barra vazia.
  const pct = total > 0 ? Math.min(100, Math.round((100 * carregados) / total)) : 0;
  const texto =
    pendentes === 0 && carregados > 0
      ? "Nuvem de pontos carregada"
      : total > 0
        ? `Carregando nuvem de pontos… ${carregados} de ${total}`
        : "Carregando nuvem de pontos…";

  return (
    <div
      id="barra-carregamento-nuvem"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label="Carregamento da nuvem de pontos"
      className="pointer-events-none absolute left-[4.75rem] top-[4.25rem] z-30 w-72 rounded-md border border-black/20 bg-white/90 px-3 py-2 text-black shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 whitespace-nowrap text-xs font-medium text-black">
        <span>{texto}</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/15">
        <div
          className="h-full rounded-full bg-black transition-[width] duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
