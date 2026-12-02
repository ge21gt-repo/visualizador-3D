import { PropsWithChildren, memo, useEffect } from "react";
import { useMap } from "react-leaflet";
import ReactDOM from "react-dom/client";

import * as L from "leaflet";

type CustomProps = { onClick?: (...args: any) => void };

export const CustomControl = memo(({
  position,
  children,
  onClick
}: PropsWithChildren<L.ControlOptions & CustomProps>) => {
  const map = useMap();

  useEffect(() => {
    // Cria um novo controle
    const customControl = L.Control.extend({
      options: {
        position: position ?? "topright" // posição do controle no mapa
      },
      onAdd: () => {
        const container = L.DomUtil.create(
          "div",
          "leaflet-bar leaflet-control"
        );

        container.style.minWidth = "33px";
        container.style.backgroundColor = "white";

        container.onclick = () => {
          onClick?.();
        };

        ReactDOM.createRoot(container).render(children as any);

        return container;
      }
    });

    const control = new customControl();

    // Adiciona o controle ao mapa
    map.addControl(control);

    // Remove o controle ao desmontar o componente
    return () => {
      map.removeControl(control);
    };
  }, [map]);

  return null;
})
