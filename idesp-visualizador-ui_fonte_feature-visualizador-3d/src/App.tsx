"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import "./App.css";
import { useMapContextActions } from "./store/mapContextStore";
import { LayerPainel } from "./components/layer-painel";
import { Form } from "./components/ui/form";
import { GetContextMap } from "./service/context-map";
import { MapContainer } from "./components/Map/leaflet";
import { Search } from "./components/search";
import { SideBar } from "./components/ui/side-bar";
import { DataGrid } from "./components/data-grid";
import { TimelinePlugin } from "./components/timeline";
import { ModalProvider } from "./components/layer-painel/components/modal/modal-context";
import { ModalRenderer } from "./components/layer-painel/components/modal/modal-renderer";
import { DocumentTitle } from "./components/DocumentTitle";
import { EXTENSAO_ESTADO_SP } from "./service/mock/context-map";

function App() {
  const form = useForm({
    defaultValues: {
      // Extensão do estado de SP. O valor antigo tinha a mesma latitude nos
      // dois cantos (altura zero) e oeste/leste invertidos, o que gerava um
      // retângulo degenerado quase dando a volta no globo —
      // Cesium.Rectangle.fromDegrees produzia uma câmera inicial quebrada
      // (foguetada pro espaço, só o fundo de estrelas aparecia, antes mesmo de
      // qualquer busca do usuário).
      "map-extent": EXTENSAO_ESTADO_SP
    }
  });

  GetContextMap({
    form
  });

  // Registra o formulário do visualizador na store global para que a
  // aplicação hospedeira consiga capturar o estado de trabalho do contexto
  // (camadas etc.) antes de navegar para fora do mapa.
  const { setViewerForm } = useMapContextActions();
  useEffect(() => {
    setViewerForm(form);
    return () => setViewerForm(null);
  }, [form, setViewerForm]);

  return (
    <ModalProvider>
      <DocumentTitle />
      <div className="flex w-screen h-full relative overflow-hidden">
        <Form {...form}>
          <DataGrid />
          <SideBar />
          <MapContainer />
          <Search />
          <TimelinePlugin />
          <LayerPainel />
        </Form>
        <ModalRenderer />
      </div>
    </ModalProvider>
  );
}

export default App;
