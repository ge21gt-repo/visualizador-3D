import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "../../../Leaflet.PolylineMeasure.css";
import "../../../Leaflet.PolylineMeasure";

export function PolylineMeasureControl() {
  const map = useMap();

  useEffect(() => {
    const measureControl = L.control
      .polylineMeasure({
        position: "topleft",
        unit: "metres",
        clearMeasurementsOnStop: true,
        showBearings: true,
        bearingTextIn: "Entrada",
        bearingTextOut: "Saída",
        tooltipTextFinish: "Clique para <b>finalizar a linha</b><br>",
        tooltipTextDelete:
          "Pressione SHIFT e clique para <b>apagar o ponto</b>",
        tooltipTextMove: "Clique e segure para <b>mover o ponto</b><br>",
        tooltipTextResume:
          "<br>Pressione CTRL e clique para <b>resumir a linha</b>",
        tooltipTextAdd: "Press CTRL-key and click to <b>add point</b>",
        measureControlTitleOn: "Ligar a medição de linha",
        measureControlTitleOff: "Desligar a medição de linha",
        measureControlLabel: "&#8614;",
        measureControlClasses: [],
        showClearControl: false,
        clearControlTitle: "Limpar medições",
        clearControlLabel: "&times;",
        clearControlClasses: [],
        showUnitControl: false,
        unitControlTitle: {
          text: "Mudar unidades",
          metres: "metros",

          landmiles: "milhas terrestres",
          nauticalmiles: "milhas náuticas",
        },
        unitControlLabel: {
          // Unit symbols to show in the Unit Control button and measurement labels
          metres: "m",
          kilometres: "km",
          feet: "ft",
          landmiles: "mi",
          nauticalmiles: "nm",
        },
        tempLine: {
          color: "#00f", // blue
          weight: 2,
        },
        fixedLine: {
          color: "#006", // dark blue
          weight: 2,
        },
        startCircle: {
          color: "#000",
          weight: 1,
          fillColor: "#0f0",
          fillOpacity: 1,
          radius: 3,
        },
        intermedCircle: {
          color: "#000",
          weight: 1,
          fillColor: "#ff0",
          fillOpacity: 1,
          radius: 3,
        },
        currentCircle: {
          color: "#000",
          weight: 1,
          fillColor: "#f0f",
          fillOpacity: 1,
          radius: 3,
        },
        endCircle: {
          color: "#000",
          weight: 1,
          fillColor: "#f00",
          fillOpacity: 1,
          radius: 3,
        },
      })
      .addTo(map);

    return () => {
      map.removeControl(measureControl);
    };
  }, [map]);
  return null;
}
