import { useCallback, useId, useRef, useState } from "react";
import { PiPlus } from "react-icons/pi";
import { useAddBaseLayerModal } from "../../../ui/dialog/triggers/add-base-layer";
import { baseType, findBaseName } from "../../../../service/mock/context-map";
import { useFormContext } from "react-hook-form";
import { cn } from "../../../../utils/cn";
import { TabsBoard } from "../tabs";

import emptyLayerPng from "./empty-base-layer.png";
// Miniaturas do relevo: sombreamento do MDS e do MDT num recorte de ~1,2 km em
// volta da Estação Jundiaí (gerados com gdaldem hillshade a partir dos COGs).
// No MDS aparecem prédios e árvores; no MDT, só o terreno. As duas foram
// equalizadas para o mesmo brilho e contraste (média ~150, desvio ~35, sem
// pixels estourados): o sombreamento puro deixava o MDS bem mais escuro.
import relevoMdsPng from "./relevo-mds.png";
import relevoMdtPng from "./relevo-mdt.png";
// Miniaturas dos cards "sombreado": o próprio hillshade do TiTiler (mesmos
// parâmetros da camada no mapa), no mesmo recorte das miniaturas acima.
import relevoMdsSombreadoPng from "./relevo-mds-sombreado.png";
import relevoMdtSombreadoPng from "./relevo-mdt-sombreado.png";
// Miniatura da nuvem de pontos: a própria nuvem renderizada no Cesium em volta da
// estação (vista oblíqua, sem o globo), recortada em 260 × 260.
import relevoNuvemPng from "./relevo-nuvem.png";
import { Tooltip } from "antd";
import { PencilIcon } from "lucide-react";
import {
  Relevo,
  sombreadoDisponivel,
  trocarRelevo,
  useMapType,
  useRelevo,
  useViewer3D
} from "../../../Map/leaflet";

// Escolha do relevo no 3D (PI2-515), agora como a aba "Relevo" do painel, com
// cards iguais aos do Mapa Base. Separada da imagem: o mapa base continua sendo a
// foto/mapa colado por cima; isto troca só a superfície em que ele se apoia.
// Os cards "sombreado" ligam o mesmo relevo e, por cima do mapa, o hillshade do
// modelo na área do relevo (o mapa some ali). O card "Nuvem de pontos" liga a nuvem
// LiDAR junto com o MDS; o relevo pode depois ser trocado ou desligado pelo card
// dele sem tirar a nuvem (01/12). Fora isso, só um card de relevo fica ativo.
const OPCOES_RELEVO: {
  valor: Relevo | null;
  sombreado: boolean;
  nuvem?: boolean;
  nome: string;
  descricao: string;
  miniatura: string;
}[] = [
  {
    valor: "mdt",
    sombreado: false,
    nome: "MDT",
    descricao: "MDT: só o terreno, onde aparecem as construções atuais.",
    miniatura: relevoMdtPng
  },
  {
    valor: "mds",
    sombreado: false,
    nome: "MDS",
    descricao: "MDS: superfície com prédios e árvores.",
    miniatura: relevoMdsPng
  },
  {
    valor: "mdt",
    sombreado: true,
    nome: "MDT sombreado",
    descricao: "Relevo MDT com sombreamento (hillshade) no lugar do mapa, na área do MDT.",
    miniatura: relevoMdtSombreadoPng
  },
  {
    valor: "mds",
    sombreado: true,
    nome: "MDS sombreado",
    descricao: "Relevo MDS com sombreamento (hillshade) no lugar do mapa, na área do MDS.",
    miniatura: relevoMdsSombreadoPng
  },
  {
    valor: null,
    sombreado: false,
    nuvem: true,
    nome: "Nuvem de pontos",
    descricao:
      "Nuvem de pontos LiDAR de Jundiaí, colorida pela ortofoto: mais densa num raio de 2 km da estação.",
    miniatura: relevoNuvemPng
  }
];

function CardRelevo({
  valor,
  sombreado: deSombreado,
  nuvem: deNuvem = false,
  nome,
  descricao,
  miniatura
}: (typeof OPCOES_RELEVO)[number]) {
  const { isCesium } = useMapType();
  const viewer = useViewer3D((estado) => estado.viewer);
  const { relevo, sombreado, nuvem, trocando } = useRelevo();
  // Nuvem e relevo têm cards independentes (01/12, Renato): os dois podem ficar
  // marcados ao mesmo tempo.
  const ativo = deNuvem ? nuvem : relevo === valor && sombreado === deSombreado;
  // O sombreado depende do TiTiler (VITE_TITILER_SOMBREADO_URL): sem ele, o card fica travado.
  const semTitiler = deSombreado && !sombreadoDisponivel;
  const habilitado = isCesium && !!viewer && !trocando && !semTitiler;
  const aoClicar = () => {
    if (!habilitado || !viewer) return;
    if (deNuvem) {
      // Liga a nuvem junto com o MDS; desligar a nuvem mantém o relevo que estiver.
      if (ativo) void trocarRelevo(viewer, relevo, sombreado, false);
      else void trocarRelevo(viewer, "mds", false, true);
      return;
    }
    // Relevo: clicar no já ativo desliga (globo liso), em outro troca. A nuvem fica como está.
    if (ativo) void trocarRelevo(viewer, null, false, nuvem);
    else void trocarRelevo(viewer, valor, deSombreado, nuvem);
  };

  return (
    <Tooltip
      title={
        !isCesium
          ? "O relevo só existe no modo 3D."
          : semTitiler
            ? "O relevo sombreado precisa do TiTiler (VITE_TITILER_SOMBREADO_URL), que só existe no ambiente local."
            : ativo
              ? `${descricao} Clique de novo para desligar o relevo.`
              : descricao
      }
      placement="top"
    >
      <div className="relative w-[130px] h-fit shrink-0">
        {/* Selecionado: etiqueta na mesma cor do ícone do globo (3D ligado). */}
        <p
          className={cn(
            // text-xs: no tamanho padrão "Nuvem de pontos" e "MDS sombreado" passavam
            // da largura do card (130 px). max-w + truncate: garantia para nomes novos.
            "absolute top-2 left-2 px-1.5 py-0.5 rounded-md pointer-events-none whitespace-nowrap text-xs max-w-[114px] truncate",
            ativo && isCesium ? "text-white" : "bg-slate-200"
          )}
          style={ativo && isCesium ? { backgroundColor: "blue" } : undefined}
        >
          {nome}
        </p>
        <img
          src={miniatura}
          alt={nome}
          onClick={aoClicar}
          className={cn(
            "w-[130px] h-[130px] object-cover rounded-lg transition-all duration-200",
            habilitado ? "cursor-pointer hover:shadow-lg" : "cursor-not-allowed opacity-50",
            ativo && isCesium ? "border-2 border-Primary-600" : ""
          )}
        />
      </div>
    </Tooltip>
  );
}

// "+" da aba Relevo: só visual por enquanto. Adicionar um relevo novo exige
// gerar a pirâmide quantized-mesh e publicá-la no backend.
function AddRelevo() {
  return (
    <Tooltip title="Adicionar relevo — em breve" placement="top">
      <div className="cursor-not-allowed h-[130px] min-w-[130px] flex items-center justify-center rounded-md border-2 border-dashed opacity-60">
        <div className="w-10 h-10 rounded-full flex items-center justify-center">
          <PiPlus className="text-Primary-600" />
        </div>
      </div>
    </Tooltip>
  );
}

type Aba = "mapa" | "relevo";

function AbasDoPainel({ aba, onChange }: { aba: Aba; onChange: (aba: Aba) => void }) {
  const { isCesium } = useMapType();
  const { trocando, erro } = useRelevo();
  const botao = (valor: Aba, texto: string) => (
    <button
      type="button"
      onClick={() => onChange(valor)}
      className={cn(
        "px-2 pb-1 border-b-2 transition-colors",
        aba === valor
          ? "border-Primary-600 text-Primary-600 font-semibold"
          : "border-transparent text-gray-500 hover:text-gray-700"
      )}
    >
      {texto}
    </button>
  );

  return (
    <div className="flex items-center justify-between pe-2">
      <div className="flex gap-2 ps-1">
        {botao("mapa", "Mapa Base")}
        {botao("relevo", "Base 3D")}
      </div>
      {aba === "relevo" && isCesium && (
        <>
          {trocando && <span className="text-xs text-gray-500">carregando…</span>}
          {erro && !trocando && <span className="text-xs text-red-600">{erro}</span>}
        </>
      )}
      {aba === "relevo" && !isCesium && (
        <span className="text-xs text-gray-500">disponível no modo 3D</span>
      )}
    </div>
  );
}

const preview = {
  z: 9,
  x: 189,
  y: 290,
  s: "a"
};

function getTileUrl({
  url,
  type,
  ...rest
}: { url: string; type: string } & Record<string, any>) {
  if (type === "wmts") {
    return (
      url +
      "&zIndex=2&width=864&height=679&bbox=-5977985.1850656215%2C-2974278.7741267974%2C-4921319.706051345%2C-2143866.8988366434&styles="
    );
  }

  return url.replace(/\{(\w+)\}/g, (_, key) => {
    return rest[key];
  });
}

export type BaseLayerProps = baseType;

export function BaseLayer({
  url,
  type,
  active,
  index
}: BaseLayerProps & { index?: number }) {
  const form = useFormContext();

  const activeLayer = useCallback(() => {
    const base = form
      .getValues("bases")
      .map((b: any, i: any) => ({ ...b, active: index == i }));
    form.setValue("bases", base);
  }, [form, index]);

  return (
    <img
      src={url && getTileUrl({ url, type, ...preview })}
      alt={url}
      onClick={activeLayer}
      onError={(e) => {
        e.currentTarget.src = emptyLayerPng;
      }}
      className={cn(
        "rounded-lg cursor-pointer hover:shadow-lg transition-all duration-200 min-w-[130px]",
        active ? "border-2 border-Primary-600" : ""
      )}
    />
  );
}

export function AddBaseLayer() {
  const { toggle } = useAddBaseLayerModal();
  return (
    <div
      className="cursor-pointer group h-[130px] min-w-[130px] flex items-center justify-center rounded-md border-2 border-dashed hover:border-Primary-100"
      role="button"
      onClick={() => toggle(TabsBoard.displayName)}
    >
      <div className="bg-[Primary-50] w-10 h-10 rounded-full flex items-center justify-center group-hover:bg-Primary-100 transition-all duration-200">
        <PiPlus className="text-Primary-600 group-hover:text-Primary-700" />
      </div>
    </div>
  );
}

export function BaseLayerBoard() {
  const form = useFormContext();

  const bases = form.watch("bases");

  const [aba, setAba] = useState<Aba>("mapa");
  const [isWheel, setIsWheel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(ref?.current?.scrollLeft || 0);

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.shiftKey && isWheel) setIsWheel(false);
    else if (!e.shiftKey && !isWheel) {
      setIsWheel(true);
      setTimeout(() => setIsWheel(false), 2000);
    }
  };

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (left !== e.currentTarget.scrollLeft) {
      setLeft(e.currentTarget.scrollLeft);
    }
  };

  const id = useId();

  function LayerNameLabel({ base }) {
    const baseName = base?.baseName ?? findBaseName(base.url)?.baseName;

    if ([undefined, null].includes(baseName)) return null;

    return (
      <Tooltip title={baseName} placement="top">
        <p className="absolute top-2 left-2 bg-slate-200 p-1 rounded-md max-w-28 overflow-hidden text-nowrap">
          {baseName}
        </p>
      </Tooltip>
    );
  }

  const { toggle } = useAddBaseLayerModal();

  return (
    <div className="w-full h-[30%] border-t mt-2 pt-2">
      <AbasDoPainel aba={aba} onChange={setAba} />
      <div
        ref={ref}
        className="w-96 h-full flex gap-2 overflow-auto overflow-y-scroll relative"
        onWheel={onWheel}
        onScroll={onScroll}
      >
        {aba === "mapa" && (
          <>
            <AddBaseLayer />
            {bases?.map((base: any, index: any) => (
              <div className="relative group w-[130px] h-fit" key={id + base.url + "card"} >
                <LayerNameLabel base={base} />
                <BaseLayer key={id + base.url} {...base} index={index} />
                <PencilIcon className="absolute bottom-2 right-2 text-Primary-50 hover:text-Primary-100 cursor-pointer hidden group-hover:block bg-slate-600 p-2 rounded-md text-lg" onClick={() => toggle(index)} />
              </div>
            ))}
          </>
        )}
        {aba === "relevo" && (
          <>
            <AddRelevo />
            {OPCOES_RELEVO.map((opcao) => (
              <CardRelevo key={opcao.nome} {...opcao} />
            ))}
          </>
        )}
        {isWheel && (
          <div
            className="w-full h-full bg-black text-Secondary-50 bg-opacity-50 flex items-center justify-center absolute top-0 left-0"
            style={{
              left: left + "px"
            }}
          >
            Utilize (shift + scroll do mouse) para rolar
          </div>
        )}
      </div>
    </div>
  );
}
