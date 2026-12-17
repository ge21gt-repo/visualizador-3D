/* eslint-disable @typescript-eslint/no-explicit-any */
import { Tooltip } from "antd";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BsPencilFill } from "react-icons/bs";
import * as Cesium from "cesium";
import { useMapType, useViewer3D } from "../../../Map/leaflet";
import { EDIFICACOES_JUNDIAI_URL } from "../../../../service/mock/context-map";
import {
  carregarEdificacoes,
  somarArea,
  SomaDaArea
} from "../../../../service/edificacoes";
import { usePainel } from "../../../layer-painel/hook";
import { afastamentoDosPaineis } from "../../../layer-painel/largura";

// Ferramenta de seleção de área e soma do potencial construtivo, adaptada do
// "Manual — Ferramenta de Seleção e Cálculo de Potencial Construtivo"
// (IGC/XRLab, 18/09), que foi escrito para a demonstração isolada em CesiumJS.
// Diferenças desta versão:
// - vira um botão da barra lateral do IDESP, e não um botão flutuante;
// - lê as edificações do mesmo GeoJSON das camadas, pela leitura única de
//   service/edificacoes.ts (o arquivo é baixado uma vez para tudo);
// - mostra os três números pedidos pela Ana em 09/11: nº de edificações,
//   m² total praticado (área × pavimentos) e estoque em m² (área × estoque ÷ 3,
//   com o estoque cortado no gabarito Limite_H e "null não mexe"). As regras
//   ficam em service/edificacoes.ts, as mesmas da tela.
//
// Do manual, foram mantidas as duas decisões que importam:
// - scene.pickPosition (e não camera.pickEllipsoid) para converter o clique:
//   pickEllipsoid assume um elipsoide liso e erra em terreno acidentado;
// - cor vermelho-tijolo com contorno escuro, que contrasta com a ortofoto e
//   com os prédios.
//
// Limitação herdada do manual: o teste "dentro da área" usa só o centro de
// cada edificação, então prédio cortado pela borda entra inteiro ou fica
// inteiro de fora.

const COR_AREA = Cesium.Color.fromCssColorString("#CC3300").withAlpha(0.5);
const COR_CONTORNO = Cesium.Color.fromCssColorString("#7A1F00");

// O painel de resultado fica à direita, mas não pode cobrir o painel "Camadas"
// (e o painel de sub-abas), que abrem do lado direito com a largura de
// LARGURA_PAINEL cada (proporcional à tela) — daí a margem contar quantos estão abertos.
const MARGEM = 16;

const numero = (valor: number, casas = 0) =>
  valor.toLocaleString("pt-BR", { maximumFractionDigits: casas });

export const SelecaoPotencialBtn = () => {
  const type = useMapType();
  const viewer = useViewer3D((estado) => estado.viewer);
  const [desenhando, setDesenhando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<SomaDaArea | null>(null);

  const { isOpen, isSubOpen } = usePainel();
  const afastamentoDireita = afastamentoDosPaineis(
    MARGEM,
    (isOpen ? 1 : 0) + (isSubOpen ? 1 : 0)
  );

  const handlerRef = useRef<Cesium.ScreenSpaceEventHandler | null>(null);
  const pontosRef = useRef<Cesium.Cartesian3[]>([]);
  const marcadoresRef = useRef<Cesium.Entity[]>([]);
  const linhaRef = useRef<Cesium.Entity | null>(null);
  const areaRef = useRef<Cesium.Entity | null>(null);

  const limparDesenho = useCallback(() => {
    if (!viewer || viewer.isDestroyed()) return;
    handlerRef.current?.destroy();
    handlerRef.current = null;
    marcadoresRef.current.forEach((marcador) => viewer.entities.remove(marcador));
    marcadoresRef.current = [];
    if (linhaRef.current) {
      viewer.entities.remove(linhaRef.current);
      linhaRef.current = null;
    }
    pontosRef.current = [];
    viewer.canvas.style.cursor = "default";
  }, [viewer]);

  const calcular = useCallback(async (pontos: Cesium.Cartesian3[]) => {
    const poligono = pontos.map((ponto) => {
      const carto = Cesium.Cartographic.fromCartesian(ponto);
      return [Cesium.Math.toDegrees(carto.longitude), Cesium.Math.toDegrees(carto.latitude)];
    });

    setCarregando(true);
    setErro(null);
    try {
      const edificacoes = await carregarEdificacoes(EDIFICACOES_JUNDIAI_URL);
      setResultado(somarArea(edificacoes, poligono));
    } catch (e: any) {
      setErro(e?.message ?? "Não foi possível calcular.");
    } finally {
      setCarregando(false);
    }
  }, []);

  const finalizar = useCallback(() => {
    if (!viewer || viewer.isDestroyed()) return;
    const pontos = [...pontosRef.current];
    limparDesenho();
    setDesenhando(false);
    if (pontos.length < 3) return;

    areaRef.current = viewer.entities.add({
      polygon: {
        hierarchy: new Cesium.PolygonHierarchy(pontos),
        material: COR_AREA as any,
        outline: true,
        outlineColor: COR_CONTORNO,
        outlineWidth: 5,
        classificationType: Cesium.ClassificationType.TERRAIN
      }
    });

    void calcular(pontos);
  }, [viewer, limparDesenho, calcular]);

  const iniciar = useCallback(() => {
    if (!viewer || viewer.isDestroyed()) return;
    setResultado(null);
    setErro(null);
    if (areaRef.current) {
      viewer.entities.remove(areaRef.current);
      areaRef.current = null;
    }
    pontosRef.current = [];
    setDesenhando(true);
    viewer.canvas.style.cursor = "crosshair";

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas);
    handler.setInputAction((clique: any) => {
      // pickPosition lê a posição 3D real do que está desenhado (relevo e
      // prédios), pelo buffer de profundidade — exige
      // scene.globe.depthTestAgainstTerrain = true, que o initCesium já liga.
      const posicao = viewer.scene.pickPosition(clique.position);
      if (!posicao) return;
      pontosRef.current.push(posicao);

      marcadoresRef.current.push(
        viewer.entities.add({
          position: posicao,
          point: {
            pixelSize: 10,
            color: Cesium.Color.YELLOW,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 2,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          }
        })
      );

      if (linhaRef.current) viewer.entities.remove(linhaRef.current);
      linhaRef.current = null;
      if (pontosRef.current.length >= 2) {
        linhaRef.current = viewer.entities.add({
          polyline: {
            positions: [...pontosRef.current, pontosRef.current[0]],
            width: 3,
            material: Cesium.Color.YELLOW as any,
            clampToGround: true
          }
        });
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    handler.setInputAction(() => finalizar(), Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
    handlerRef.current = handler;
  }, [viewer, finalizar]);

  // Sair do 3D, trocar de viewer ou desmontar o botão não pode deixar o
  // handler de clique nem o polígono para trás.
  useEffect(() => {
    return () => {
      limparDesenho();
      if (viewer && !viewer.isDestroyed() && areaRef.current) {
        viewer.entities.remove(areaRef.current);
        areaRef.current = null;
      }
    };
  }, [viewer, limparDesenho]);

  if (!type.isCesium) return null;

  const mostrarPainel = desenhando || carregando || !!resultado || !!erro;

  return (
    <>
      <Tooltip
        title="Selecionar área e somar o potencial construtivo"
        placement="right"
      >
        <button
          className="mb-2 flex justify-center rounded-md border-none bg-[#E9E6DD] p-1 outline-none hover:bg-[#DCD8CB]"
          onClick={() => (desenhando ? (limparDesenho(), setDesenhando(false)) : iniciar())}
        >
          <BsPencilFill size={18} color={desenhando ? "blue" : "gray"} />
        </button>
      </Tooltip>

      {mostrarPainel &&
        createPortal(
          <div
            className="fixed top-24 z-[1000] max-w-[320px] rounded-md bg-[#303336]/90 px-3 py-2 font-mono text-[13px] leading-6 text-white shadow-lg transition-all"
            style={{ right: afastamentoDireita }}
          >
            {desenhando && (
              <div>Clique ponto a ponto; duplo-clique fecha a área.</div>
            )}
            {carregando && <div>Somando o potencial construtivo…</div>}
            {erro && <div className="text-red-300">{erro}</div>}
            {resultado && !carregando && (
              <>
                <div>Nº de edificações: {numero(resultado.quantidade)}</div>
                <div>M² total praticado: {numero(resultado.m2Praticado)} m²</div>
                <div>Estoque em m²: {numero(resultado.estoqueM2)} m²</div>
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
};

SelecaoPotencialBtn.pluginName = "Selecionar área e somar potencial construtivo";
