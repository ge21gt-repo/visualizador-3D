import { useState } from "react";
import { useBase64PdfViewer } from "../mapfish-print/use-report";
import { httpClient } from "../../../service/api";
import { AuthService } from "../../../service/auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "../../ui/ui/dialog"; 
import { Button } from "antd";
import { X } from "lucide-react";
import { toast } from "../../ui/toast/use-toast";
import { useMap } from "react-leaflet";

export function ReportPdfModal({
  target,
  open,
  onOpenChange,
}: {
  target: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { openPdfFromBase64 } = useBase64PdfViewer();
  const [loading, setLoading] = useState(false);
  
  let typeCoordinate = false;
  if (target.addresstype) {
    typeCoordinate = target.addresstype === 'coordinate';
  }

  async function handleGerarRelatorio() {
    setLoading(true);
    const { boundingbox } = target;

    const bounds = [
      parseFloat(boundingbox[2]), 
      parseFloat(boundingbox[0]),
      parseFloat(boundingbox[3]), 
      parseFloat(boundingbox[1]),
    ];

    const body = {
      endereco: !typeCoordinate ? target.display_name : "Busca por Coordenada",
      coordenadas: target.geojson.coordinates[0] + ", " + target.geojson.coordinates[1],
      bbox: !typeCoordinate ? bounds : null
    };

    try {
      const { data } = await httpClient.post(
        `${import.meta.env.VITE_CONTEXT_URL}/api/condephaat/gerar-relatorio`,
        body
      );
      openPdfFromBase64(data, "Restrições - CONDEPHAAT");
    } catch (err) {
      console.error("Erro ao gerar relatório", err);
      toast({
          title: "Error",
          description: "Houve um erro ao gerar o relatório.",
          variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal={false}>
      <DialogContent className="max-w-[400px] w-full">
        <div className="flex items-center justify-between mb-4">
          <DialogHeader>
            <DialogTitle className="text-[#2D6986]">Endereço Selecionado</DialogTitle>
          </DialogHeader>
          
            <button
              onClick={() => onOpenChange(false)}
              className="text-black hover:text-gray-800 transition cursor-pointer"
              aria-label="Fechar"
            >
              <span className="text-xs">X</span>
            </button>

          
        </div>
        <div className="space-y-2">
          {!typeCoordinate && (<p><strong>Endereço:</strong> {target.display_name}</p>)}
          <p><strong>Coordenadas:</strong> {target.geojson.coordinates.join(", ")}</p>
        </div>
        <Button onClick={handleGerarRelatorio} loading={loading}>
          Gerar Relatório
        </Button>
      </DialogContent>
    </Dialog>
  );
}

