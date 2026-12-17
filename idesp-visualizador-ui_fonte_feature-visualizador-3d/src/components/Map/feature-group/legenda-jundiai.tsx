import { useEffect } from "react";
import { createPortal } from "react-dom";
import { create } from "zustand";
import { usePainel } from "../../layer-painel/hook";
import { afastamentoDosPaineis } from "../../layer-painel/largura";
import { useMapType } from "../leaflet";

// Quadro de legenda ÚNICO das camadas da pasta "3D — Jundiaí" (construções, potenciais
// e Taxa de Ocupação). Cada camada desenhada registra seus itens; a primeira registrada
// mostra o quadro com os itens de todas, na ordem fixa de `ordem`. Assim nunca aparecem
// dois quadros um por cima do outro.

export type ItemLegenda = { cor: string; texto: string; borda?: string };
type Registro = { chave: string; ordem: number; itens: ItemLegenda[] };

const useLegenda = create<{ registros: Registro[] }>(() => ({ registros: [] }));

/** Registra os itens enquanto a camada estiver desenhada (use dentro de um effect). */
export function useItensNaLegenda(chave: string, ordem: number, itens: ItemLegenda[], ativo: boolean) {
  const assinatura = JSON.stringify(itens);
  useEffect(() => {
    if (!ativo) return;
    const registro = { chave, ordem, itens: JSON.parse(assinatura) as ItemLegenda[] };
    useLegenda.setState(({ registros }) => ({ registros: [...registros, registro] }));
    return () =>
      useLegenda.setState(({ registros }) => ({ registros: registros.filter((r) => r !== registro) }));
  }, [chave, ordem, assinatura, ativo]);
}

/** Desenha o quadro só se esta camada for a primeira registrada. */
export function LegendaJundiai({ chave }: { chave: string }) {
  const registros = useLegenda((estado) => estado.registros);
  if (registros[0]?.chave !== chave) return null;
  return <Quadro registros={registros} />;
}

const MARGEM = 16;
// No 2D os botões de zoom do Leaflet ficam no canto inferior direito: a legenda vai para o lado deles.
const BOTOES_ZOOM_2D = 48;

function Quadro({ registros }: { registros: Registro[] }) {
  const { isOpen, isSubOpen } = usePainel();
  const { isCesium } = useMapType();
  const margem = isCesium ? MARGEM : MARGEM + BOTOES_ZOOM_2D;
  const direita = afastamentoDosPaineis(margem, (isOpen ? 1 : 0) + (isSubOpen ? 1 : 0));
  const vistos = new Set<string>();
  const itens = [...registros]
    .sort((a, b) => a.ordem - b.ordem)
    .flatMap((r) => r.itens)
    .filter((i) => !vistos.has(i.texto) && vistos.add(i.texto));

  return createPortal(
    <div
      className="fixed bottom-12 z-[1000] rounded-md bg-[#303336]/90 px-3 py-2 text-[12px] leading-5 text-white shadow-lg transition-all"
      style={{ right: direita }}
    >
      {itens.map(({ cor, texto, borda }) => (
        <div key={texto} className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-sm"
            style={{ background: cor, ...(borda && { outline: `1px solid ${borda}` }) }}
          />
          {texto}
        </div>
      ))}
    </div>,
    document.body
  );
}
