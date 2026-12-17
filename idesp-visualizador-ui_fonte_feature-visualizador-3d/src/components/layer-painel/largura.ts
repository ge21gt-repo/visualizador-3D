// Largura do painel lateral direito ("Camadas" e o painel de sub-abas).
// Antes era fixa em 384 px (w-96) e ficava apertada em TV, onde o sistema
// amplia texto e botões. Agora acompanha a tela (16/12, Renato): 22% da
// largura, nunca menos que os 384 px de antes (notebook fica igual) e nunca
// mais que 560 px.
// Quem posiciona caixas ao lado do painel (legenda das construções, resultado
// da seleção de área) usa a mesma expressão, para não ficar por baixo dele.
export const LARGURA_PAINEL = "clamp(384px, 22vw, 560px)";

// Distância da borda direita até a esquerda dos painéis abertos, mais a margem.
export const afastamentoDosPaineis = (margem: number, abertos: number) =>
  abertos ? `calc(${margem}px + ${abertos} * ${LARGURA_PAINEL})` : `${margem}px`;
