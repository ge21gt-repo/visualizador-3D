import { createContext, PropsWithChildren, useContext, useEffect, useState } from "react";
import { Drawer } from "antd";
import { embed } from "pdfobject";

interface PdfViewerContextProps {
  open: boolean;
  document: (document: string, options?: { title?: string }) => void;
}

export const PdfWebViewerContext = createContext<PdfViewerContextProps>({
  open: false,
  document: () => null
});

export const PdfWebViewerProvider = ({ children }: PropsWithChildren) => {
  const [open, setOpen] = useState(false);
  const [document, setDocument] = useState("");
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (document) embed(document, "#webviewer");
  }, [document, open]);

  const close = () => {
    setDocument("");
    setTitle("");
    setOpen(false);
  };

  const handleSetDocument = (element: string, options?: { title?: string }) => {
    if (!element) return close();

    setTitle(options?.title ?? "");
    setDocument(element);
    setOpen(true);
  };

  return (
    <PdfWebViewerContext.Provider
      value={{
        open,
        document: handleSetDocument
      }}
    >
      <Drawer
        closable
        destroyOnClose
        placement="bottom"
        height="100%"
        open={open}
        title={title}
        zIndex={1011}
        onClose={close}
        styles={{
          body: {
            overflow: "hidden",
            padding: 0
          }
        }}
      >
        <div id="webviewer" style={{ height: "100%", width: "100vw" }}></div>
      </Drawer>
      {children}
    </PdfWebViewerContext.Provider>
  );
};

export const usePdfViewer = () => useContext(PdfWebViewerContext);

