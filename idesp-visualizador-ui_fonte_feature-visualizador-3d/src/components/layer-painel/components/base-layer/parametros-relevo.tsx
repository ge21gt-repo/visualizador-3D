import { ConfigProvider, Select } from "antd";
import { MdTerrain } from "react-icons/md";
import { trocarRelevo, useMapType, useRelevo, useViewer3D } from "../../../Map/leaflet";

// "Parâmetros de Relevo" (09/12, Renato): substitui a aba "Base 3D". Fica no painel
// Camadas, entre as pastas e o Mapa Base, e só aparece com o 3D ligado. Uma escolha
// por vez; o 3D abre em "Plano" (globo liso), sem nenhum modelo carregado.
// Fechado, o menu mostra a opção em uso (desde 15/12), exceto em "2D (Sem Relevo)",
// que mantém o título "Parâmetros de Relevo"; aberto, a opção em uso aparece marcada no mesmo azul do
// ícone do globo (3d-cesium.tsx, color="blue").
// Os sombreados (MDT/MDS) saíram da tela até definirem onde ficam; o código deles
// continua em leaflet.tsx (aplicarSombreado).
// 17/12 (Renato): "nuvem_densa" = a nuvem com todos os pontos (mais pesada), logo
// abaixo da nuvem de sempre.
type Opcao = "plano" | "mdt" | "mds" | "nuvem" | "nuvem_densa";

const TITULO = "Parâmetros de Relevo";
const AZUL_DO_GLOBO = "blue";

const OPCOES: { value: Opcao; label: string }[] = [
  { value: "plano", label: "2D (Sem Relevo)" },
  { value: "mdt", label: "MDT - Modelo Digital de Terreno" },
  { value: "mds", label: "MDS - Modelo Digital de Superfície" },
  { value: "nuvem", label: "Nuvem de Pontos + MDT" },
  { value: "nuvem_densa", label: "Nuvem de Pontos (Densa) + MDT" }
];

export function ParametrosRelevo() {
  const { isCesium } = useMapType();
  const viewer = useViewer3D((estado) => estado.viewer);
  const { relevo, nuvem, trocando, erro } = useRelevo();
  if (!isCesium) return null;

  const atual: Opcao =
    nuvem === "densa" ? "nuvem_densa" : nuvem ? "nuvem" : relevo ?? "plano";

  const escolher = (opcao: Opcao) => {
    if (!viewer || opcao === atual) return;
    if (opcao === "plano") void trocarRelevo(viewer, null);
    else if (opcao === "nuvem") void trocarRelevo(viewer, "mdt", false, "normal");
    else if (opcao === "nuvem_densa") void trocarRelevo(viewer, "mdt", false, "densa");
    else void trocarRelevo(viewer, opcao);
  };

  return (
    <div className="flex flex-col gap-1 px-2">
      {/* Título "Relevo" com ícone, no padrão do cabeçalho "Camadas" (SlLayers 24 px,
          cor herdada do painel). Ícone escolhido pelo Renato em 09/12: MdTerrain. */}
      {/* Ícone à esquerda e "Relevo" centralizado na linha, como o "Camadas" do cabeçalho
          (a 3ª coluna, vazia, tem a largura do ícone para o texto ficar no meio). */}
      <div className="grid grid-cols-[24px_1fr_24px] items-center">
        <MdTerrain size={24} />
        <p className="text-center">Relevo</p>
        <span />
      </div>
      {trocando && <span className="text-xs text-gray-500">carregando…</span>}
      {erro && !trocando && <span className="text-xs text-red-600">{erro}</span>}
      <ConfigProvider
        theme={{
          components: {
            Select: { optionSelectedBg: AZUL_DO_GLOBO, optionSelectedColor: "#ffffff" }
          }
        }}
      >
        <Select
          value={atual}
          options={OPCOES}
          onChange={escolher}
          // Fechado, mostra a opção em uso (15/12, Renato), e o nome completo no
          // balão do mouse quando não cabe na largura do painel. Em "2D (Sem Relevo)"
          // não há relevo a mostrar: fica o título "Parâmetros de Relevo", como antes.
          labelRender={({ value, label }) =>
            value === "plano" ? TITULO : <span title={String(label)}>{label}</span>
          }
          disabled={!viewer || trocando}
          className="w-full"
          // Mesma fonte do título "Mapa Base" (herda do painel); o antd forçaria 14 px.
          style={{ fontSize: "inherit", fontFamily: "inherit" }}
          popupClassName="z-[10000]"
        />
      </ConfigProvider>
    </div>
  );
}
