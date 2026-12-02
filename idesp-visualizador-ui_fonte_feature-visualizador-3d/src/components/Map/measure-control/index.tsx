import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import "leaflet-measure";
import "leaflet-measure/dist/leaflet-measure.css";

export function MeasureControl() {
  const map = useMap();

  const measureControlRef = useRef<L.Control.Measure | null>(null);

  useEffect(() => {
    if (!measureControlRef.current) {
      L.Control.Measure.include({
        _setCaptureMarkerIcon: function () {
          this._captureMarker.options.autoPanOnFocus = false;
          this._captureMarker.setIcon(
            L.divIcon({
              iconSize: this._map.getSize().multiplyBy(2),
            }),
          );
        },
      });

      const measureControl = new L.Control.Measure({
        primaryLengthUnit: "meters",
        secondaryLengthUnit: "kilometers",
        primaryAreaUnit: "sqmeters",
        secondaryAreaUnit: "hectares",
        position: "topleft",
        units: {
          meters: {
            factor: 1,
            display: "Metros",
            decimals: 2,
          },
          kilometers: {
            factor: 0.001,
            display: "Quilômetros",
            decimals: 2,
          },
          sqmeters: {
            factor: 1,
            display: "Metros quadrados",
            decimals: 2,
          },
          hectares: {
            factor: 0.0001,
            display: "Hectares",
            decimals: 2,
          },
        },
      });

      map.addControl(measureControl);
      measureControlRef.current = measureControl;

      const measureControlContainer = measureControl._container;

      if (measureControlContainer) {
        const sartPromptElement =
          measureControlContainer.querySelector(".js-startprompt");

        const measuringPromptElement = measureControlContainer.querySelector(
          ".js-measuringprompt",
        );
        const startHelpElement =
          measureControlContainer.querySelector(".js-starthelp");

        const start = measureControlContainer.querySelector(".js-start");
        const cancel = measureControlContainer.querySelector(".js-cancel");
        const finish = measureControlContainer.querySelector(".js-finish");
        if (start) {
          start.innerHTML = "Começe uma nova mensuração";
        }
        if (cancel) {
          cancel.innerHTML = "Cancelar";
        }
        if (finish) {
          finish.innerHTML = "Terminar mensuração";
        }

        if (sartPromptElement) {
          const h3Element = sartPromptElement.querySelector("h3");
          if (h3Element) {
            h3Element.innerHTML = "Meça distâncias e áreas";
          }
        }

        if (measuringPromptElement) {
          const h3Element = measuringPromptElement.querySelector("h3");
          if (h3Element) {
            h3Element.innerHTML = "Clique no mapa para começar a medir";
          }
        }
        if (startHelpElement) {
          startHelpElement.innerHTML =
            "Começe criando uma mensuração adicionando pontos no mapa";
        }
      } else {
        console.error("Measure control container not found");
      }

      const handleMapClick = (e: L.LeafletMouseEvent) => {
        if (measureControl._active) {
          e.originalEvent.preventDefault();
        }
      };

      map.on("click", handleMapClick);

      map.on("popupopen", (e) => {
        const popupContent = e.popup
          .getElement()
          .querySelector(".leaflet-popup-content");
        if (popupContent) {
          const zoomTo = popupContent.querySelector(".js-zoomto");
          const deleteButton = popupContent.querySelector(".js-deletemarkup");

          const h3 = popupContent.querySelector("h3");

          if (h3) {
            h3.textContent = h3.textContent?.replace(
              "Area measurement",
              "Área mensurada",
            );
          }
          if (zoomTo) {
            zoomTo.textContent = zoomTo.textContent.replace(
              "Center on this area",
              "Centralizar nesta área",
            );
          }
          if (deleteButton) {
            deleteButton.textContent = deleteButton.textContent?.replace(
              "Delete",
              "Excluir",
            );
          }
        } else {
          console.error("Popup content element not found");
        }
      });
      return () => {
        map.off("click", handleMapClick);
        map.removeControl(measureControl);
      };
    }
  }, [map]);

  return null;
}
