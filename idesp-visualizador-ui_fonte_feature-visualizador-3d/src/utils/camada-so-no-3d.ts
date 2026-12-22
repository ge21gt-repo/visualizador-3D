// Camadas que só valem no globo (22/12, Renato): as construções e os potenciais de Jundiaí, a
// Taxa de Ocupação, a estação de trem e os sombreados vinculados a um relevo (MDS/MDT). No mapa 2D o olho delas
// fica travado (folder-item.tsx) e elas não são desenhadas (feature-group/index.tsx).
type Camada = { tileLayer?: unknown; service?: any };

export function camadaSoNo3D(camada: Camada) {
  return (
    camada?.tileLayer === "EdificacoesJundiaiLayer" ||
    camada?.tileLayer === "TaxaOcupacaoJundiaiLayer" ||
    camada?.tileLayer === "ModeloJundiaiLayer" ||
    !!camada?.service?.relevo
  );
}
