import { Modal } from "antd";

import { MapPreview } from "./map-preview";
import { REPORT_URL_KEY, useReport } from "./use-report";
import { useForm, useFormContext } from "react-hook-form";
import { Form } from "../../ui/form";
import { Attributes } from "./attributes";
import { PrintBtn, DownloadBtn, HistoryBtn } from "./print-btn";
import { PropsWithChildren } from "react";
import { Button } from "../../ui/button";

export type Attribute = {
  name: string;
  type: string;
  clientInfo: {
    dpiSuggestions: number[];
    maxDPI: number;
  };
};

function MapfishModal({ children }: PropsWithChildren) {
  const { isOpen, closeReport } = useReport();
  return (
    <Modal
      open={isOpen}
      onCancel={closeReport}
      footer={null}
      title="Imprimir"
      width={800}
      zIndex={1}
    >
      {children}
    </Modal>
  );
}

function HistoryComponent() {
  const form = useFormContext();
  const { historyOpen, historyList, toggleHistory } = useReport();
  if (!historyOpen) return null;

  function handleFile(urlPdf: string){
    form.setValue(REPORT_URL_KEY, urlPdf);
  }

  return (
    <Modal
      open={historyOpen}
      onCancel={toggleHistory}
      footer={null}
      title="Histórico"
      width={800}
      zIndex={1}
    >
      <div className="flex flex-col gap-2 w-[400px] items-start">
        {historyList?.map?.((h) => (
          <>
            <Button
              variant="link"
              onClick={() => handleFile(h.urlPdf)}
            >
              {h.date.toLocaleDateString()} - {h.date.toLocaleTimeString()}:
            </Button>
            <p>
              Config: {h.config} - Layout: {h.layout}
            </p>
            <p>LatLng: {h.center.toString()}</p>
          </>
        ))}
      </div>
    </Modal>
  );
}

import { lazy, Suspense } from "react";
// Leitor de PDF (react-pdf/pdfjs ~340 KB) so baixa quando abre um relatorio
const PdfDocument = lazy(() => import("./pdf-document"));

function ViewerModal() {
  const { closeReport, reportUrl } = useReport();
  if (!reportUrl) return null;
  return (
    <Modal
      styles={{
        content: {
          width: "fit-content"
        }
      }}
      open={!!reportUrl}
      onCancel={closeReport}
      footer={null}
      title="Visualizador"
      zIndex={1}
    >
      <DownloadBtn />
      <div className="flex flex-col w-fit gap-2 items-start">
        <Suspense fallback={null}>
          <PdfDocument file={reportUrl} />
        </Suspense>
      </div>
    </Modal>
  );
}

export function MapfishPrint() {
  const parent = useFormContext();
  const form = useForm();

  return (
    <MapfishModal>
      <Form {...form}>
        <section className="flex w-full gap-4">
          <div className="w-fit flex flex-col gap-2">
            <Form {...parent}>
              <MapPreview form={form} />
            </Form>
          </div>
          <div className="flex flex-col w-[400px] gap-2 items-end">
            <Attributes />
            <div className="flex mt-2 gap-4">
              <PrintBtn />
              <HistoryBtn />
            </div>
          </div>
          <HistoryComponent />
          <ViewerModal />
        </section>
      </Form>
    </MapfishModal>
  );
}
