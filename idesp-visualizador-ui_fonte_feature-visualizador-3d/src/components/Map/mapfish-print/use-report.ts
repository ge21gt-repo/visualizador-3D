/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { useFormContext } from "react-hook-form";
import { httpClient } from "../../../service/api";
import { Attribute } from ".";
import components, { defaultGetter } from "./attributes/components";
import { toast } from "../../ui/toast/use-toast";
import { useKc } from "../../../service/auth/useKc";
import { useEffect } from "react";
import { usePdfViewer } from "./pdfWebviewerContext";

const url = import.meta.env.VITE_MAPFISH_PRINT_SERVER;

const REPORT_KEY = "report";
const IS_OPEN_KEY = REPORT_KEY + ".isOpen";
const REPORT_URL_HISTORY_KEY = REPORT_KEY + ".history.list";
const IS_OPEN_HISTORY_KEY = REPORT_KEY + ".history.isOpen";
export const REPORT_URL_KEY = REPORT_KEY + ".reportUrl";

export function useReport() {
  const form = useFormContext();
  const isOpen = form.watch(IS_OPEN_KEY);
  const historyList = form.watch(REPORT_URL_HISTORY_KEY);
  const historyOpen = form.watch(IS_OPEN_HISTORY_KEY);

  const reportUrl = form.watch(REPORT_URL_KEY);
  const { attributes } = useMapfishCapabilities(
    form.watch("mapfish.app-print")
  );
  const kc = useKc();

  async function getAttrs(
    attrs: { name: string; type: string }[]
  ): Promise<Record<string, string>> {
    const attr: any = {};

    for (const _attr of attrs) {
      const getter =
        components[_attr.type as keyof typeof components]?.getValue ??
        defaultGetter;

      const value = await getter(_attr, form.getValues, kc);

      if (value === undefined) continue;
      attr[_attr.name] = value;
    }

    return attr;
  }

  async function getReportUrl() {
    const valid = await form.trigger();

    if (!valid)
      return toast({
        title: "Preencha os campos obrigatórios",
        description:
          "Por favor, preencha todos os campos obrigatórios para gerar o relatório"
      });

    form.setValue(REPORT_URL_KEY, "");
    const body = createBody({
      outputFilename: form.getValues("mapfish.app-file-name") ?? Date.now().toString(),
      layout: form.getValues("mapfish.app-layout"),
      ...(await components.MapAttributeValues.getValue({ name: "map" }, form.getValues, kc)),
      ...(await getAttrs(attributes)),
    });
    const app = form.getValues("mapfish.app-print");

    form.setValue("mapfish.is-printing", true);

    try {
      const { data, status } = await httpClient.post(
        `${url}/print/${app}/report.pdf`,
        body
      );
      if (status !== 200) throw "Failed to get report url";
      await verifyReportUrl(data.statusURL);
    } catch (e: any) {
      throw e.message;
    } finally {
      form.setValue("mapfish.is-printing", false);
    }
  }
  const { document } = usePdfViewer();
  async function verifyReportUrl(statusUrl: string) {
    try {
      const { data, status } = await httpClient.get(`${url}${statusUrl}`);
      if (status !== 200) throw "Failed to verify report url";
      if (data.done) {
        const urlPdf = `${url}${data.downloadURL}`;
        // const histories = form.getValues(REPORT_URL_HISTORY_KEY) ?? [];
        // form.setValue(REPORT_URL_HISTORY_KEY, [
        //   ...histories,
        //   {
        //     urlPdf: urlPdf, date: new Date(),
        //     config: form.getValues("mapfish.app-print"),
        //     layout: form.getValues("mapfish.app-layout"),
        //     center: form.getValues("mapfish.map-center"),
        //   }
        // ]);
        // form.setValue(REPORT_URL_KEY, urlPdf);

        const report = await httpClient.get(urlPdf, { responseType: "blob" });

        // create url view
        const file = new Blob([report.data], { type: "application/pdf" });
        const fileURL = URL.createObjectURL(file);

        document(fileURL, {
          title: "Impressão do Mapa",
        });

        return;
      }
      return await new Promise((resolve) =>
        setTimeout(() => {
          verifyReportUrl(statusUrl).then(resolve);
        }, 1000)
      );
    } catch (e: any) {
      throw e.message;
    }
  }

  function openReport() {
    form.setValue(IS_OPEN_KEY, true);
  }

  function closeReport() {
    form.setValue(REPORT_URL_KEY, "");
    form.setValue(IS_OPEN_KEY, false);
  }

  function toggleHistory() {
    form.setValue(IS_OPEN_HISTORY_KEY, !historyOpen);
  }

  return {
    isOpen,
    openReport,
    closeReport,
    historyOpen,
    historyList,
    toggleHistory,
    getReportUrl,
    reportUrl,
    verifyReportUrl
  };
}

export function useMapfishPrintApps() {
  const form = useFormContext();
  const query = useQuery({
    queryKey: ["mapfish-print-apps"],
    queryFn: async () => (await httpClient.get(`${url}/print/apps.json`)).data,
    refetchOnMount: false,
    refetchIntervalInBackground: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const appPrint = form.getValues("mapfish.app-print");
    if (appPrint) return;
    if (!query.data) return;
    form.setValue("mapfish.app-print", query.data[0]);
  }, [form, query.data]);

  return {
    apps: query.data ?? [],
    ...query
  };
}

export function useMapfishCapabilities(app: string) {
  const form = useFormContext();
  const query = useQuery({
    queryKey: ["mapfish-print-capabilities", app],
    queryFn: async () =>
      (await httpClient.get(`${url}/print/${app}/capabilities.json`)).data,
    enabled: !!app,
  });

  const layouts = query.data?.layouts ?? [];

  useEffect(() => {
    if (!query.data) return;
    if (!layouts?.[0]?.name) return;
    const empty = !form.getValues("mapfish.app-layout");
    if (empty)
      form.setValue("mapfish.app-layout", layouts[0]?.name);
  }, [form, layouts, query.data]);

  const filterAttrs = ["MapAttributeValues"];

  function fields(attrs: Attribute[]): Attribute[] {
    return attrs.filter((attr) => !filterAttrs.includes(attr.type));
  }

  const attributes = fields(
    layouts.find(
      (layout: { name: string }) =>
        layout.name === form.watch("mapfish.app-layout")
    )?.attributes ?? []
  );

  return {
    config: query.data,
    attributes,
    layouts,
    ...query
  };
}

export function createBody({
  layout,
  outputFilename,
  ...attributes
}: {
  layout: string;
  outputFilename: string;
}) {
  return {
    layout,
    outputFilename,
    attributes: {
      ...attributes
    }
  };
}

export function useBase64PdfViewer() {
  const { document } = usePdfViewer();

  function openPdfFromBase64(base64: string, title = "Documento PDF") {
    const byteCharacters = atob(base64);
    const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    const fileURL = URL.createObjectURL(blob);
    document(fileURL, { title });
  }

  return { openPdfFromBase64 };
}
