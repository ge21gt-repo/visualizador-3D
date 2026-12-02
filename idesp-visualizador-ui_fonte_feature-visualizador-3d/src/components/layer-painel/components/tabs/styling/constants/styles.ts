
export const POINT = {
  Name: 'gold point',
  PointSymbolizer: {
    Graphic: {
      Mark: {
        WellKnownName: 'square',
        Fill: {
          CssParameter: [
            { $name: 'fill', '#text': '#ffcc00' }
          ]
        }
      },
      Size: 6
    }
  }
}

export const LINE = {
  Name: 'cyan line',
  LineSymbolizer: {
    Stroke: {
      CssParameter: [
        { $name: 'stroke', '#text': '#0099cc' }
      ]
    }
  }
}

export const POLYGON = {
  Name: 'dark orange polygon',
  PolygonSymbolizer: {
    Fill: {
      CssParameter: [
        { $name: 'fill', '#text': '#ff9900' }
      ]
    },
    Stroke: {
      CssParameter: [
        { $name: 'stroke', '#text': '#000000' },
        { $name: 'stroke-width', '#text': '0.5' }
      ]
    }
  }
}

export const TEXT = {
  Name: 'white text',
  TextSymbolizer: {
    Label: {
      PropertyName: ''
    },
    Font: {
      CssParameter: [
        { $name: 'font-size', '#text': '14' },
        { $name: 'font-style', '#text': 'normal' },
        { $name: 'font-weight', '#text': 'normal' },
        { $name: 'font-family', '#text': 'DejaVu Sans' }
      ]
    },
    LabelPlacement: {
      PointPlacement: {
        Displacement: {
          DisplacementX: 0,
          DisplacementY: 0
        }
      }
    },
    Fill: {
      CssParameter: [
        { $name: 'fill', '#text': '#ffffff' }
      ]
    },
    Halo: {
      Radius: 2,
      Fill: {
        CssParameter: [
          { $name: 'fill', '#text': '#ffffff' }
        ]
      }
    }
  }
}

export const OPTIONS = {
  POINT: { name: 'Pontos', rule: POINT },
  LINE: { name: 'Linha', rule: LINE },
  POLYGON: { name: 'Polígono', rule: POLYGON },
  TEXT: { name: 'Texto', rule: TEXT }
}

export const LIST_OPTIONS = Object.keys(OPTIONS)
  .map(key => ({ key, ...OPTIONS[key as keyof typeof OPTIONS] }));
