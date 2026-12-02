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

import { pdfjs, Document, Page } from "react-pdf";
import { useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.js",
  import.meta.url
).toString();

function ViewerModal() {
  const [numPages, setNumPages] = useState<number>();
  function onDocumentLoadSuccess({ numPages: nextNumPages }: PDFDocumentProxy) {
    setNumPages(nextNumPages);
  }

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
        <Document file={reportUrl} onLoadSuccess={onDocumentLoadSuccess}>
          {Array.from(new Array(numPages), (_, index) => (
            <Page key={`page_${index + 1}`} pageNumber={index + 1} />
          ))}
        </Document>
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
