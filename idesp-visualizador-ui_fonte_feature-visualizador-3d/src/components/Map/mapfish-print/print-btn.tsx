import { useFormContext } from "react-hook-form";
import { Button } from "../../ui/button";
import { useReport } from "./use-report";
import { Popconfirm, Spin } from "antd";
import { MdHistory } from "react-icons/md";
import { Input } from "../../ui/input";

export function PrintBtn() {
  const { getReportUrl } = useReport();
  const form = useFormContext();

  const layout = form.watch("mapfish.app-layout");
  const canPrint = !!layout;

  const isLoading = form.watch("mapfish.is-printing");

  return (
    <>
      {canPrint && (
        <Spin spinning={!!isLoading}>
          <Popconfirm
            title="Nome do arquivo"
            description={
              <Input
                {...form.register("mapfish.app-file-name", {
                  required: true,
                  maxLength: 100
                })}
              />
            }
            okText="Imprimir"
            cancelText="Cancelar"
            onConfirm={getReportUrl}
          >
            <Button className="w-fit flex gap-4" disabled={isLoading}>
              Imprimir
            </Button>
          </Popconfirm>
        </Spin>
      )}
    </>
  );
}

export function DownloadBtn() {
  const { reportUrl } = useReport();
  if (!reportUrl) return null;
  return (
    <Button onClick={() => window.open(reportUrl, "_blank")}>Download</Button>
  );
}

export function HistoryBtn() {
  const { toggleHistory, historyList } = useReport();

  if (!historyList?.length) return null;
  return (
    <Button onClick={toggleHistory}>
      <MdHistory className="text-xl" />
    </Button>
  );
}
