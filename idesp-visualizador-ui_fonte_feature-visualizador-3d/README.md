## DEVELOPMENT
```sh
  $ yarn install
  $ yarn dev
```

## BUILD
```sh
  $ docker-compose down
  $ docker-compose up --build
```
```
├── src
    ├── App.css
    ├── App.tsx
    ├── Leaflet.PolylineMeasure.css
    ├── Leaflet.PolylineMeasure.js
    ├── assets
    │   ├── Line-segment-white.svg
    │   ├── _logo.png
    │   ├── agro.svg
    │   ├── alert.svg
    │   ├── altimetria.svg
    │   ├── arrow-right.svg
    │   ├── arrow.svg
    │   ├── arrowdown.svg
    │   ├── arrowright.svg
    │   ├── arrowrightbold.svg
    │   ├── arrowup.svg
    │   ├── bio.svg
    │   ├── blank.svg
    │   ├── calendar.svg
    │   ├── catalog.svg
    │   ├── cloud.svg
    │   ├── comment.svg
    │   ├── dots.svg
    │   ├── economia.svg
    │   ├── edit.svg
    │   ├── fab.svg
    │   ├── facebook.svg
    │   ├── file-uploader.svg
    │   ├── fileUpload.svg
    │   ├── flagsBR.svg
    │   ├── floppy-disk.svg
    │   ├── flowers.svg
    │   ├── folderSave.svg
    │   ├── gear.svg
    │   ├── globo.svg
    │   ├── grid.svg
    │   ├── home.svg
    │   ├── info copy.svg
    │   ├── info.svg
    │   ├── instagram.svg
    │   ├── layers.svg
    │   ├── like.svg
    │   ├── limite.svg
    │   ├── line-segment.svg
    │   ├── line.svg
    │   ├── line16.svg
    │   ├── linesegment.svg
    │   ├── linkedin.svg
    │   ├── logo-governo-do-estado-sp.png
    │   ├── logo.svg
    │   ├── logoIGC.svg
    │   ├── logout.svg
    │   ├── map.svg
    │   ├── marker-icon-green.png
    │   ├── marker-icon.png
    │   ├── marker-shadow.png
    │   ├── menu.svg
    │   ├── minus_button.svg
    │   ├── notification.svg
    │   ├── paper.svg
    │   ├── photo.svg
    │   ├── plus.svg
    │   ├── plus_button.svg
    │   ├── pointer.svg
    │   ├── printer copy.svg
    │   ├── printer.svg
    │   ├── question.svg
    │   ├── react copy.svg
    │   ├── react.svg
    │   ├── save.svg
    │   ├── search.svg
    │   ├── share copy.svg
    │   ├── share.svg
    │   ├── star-white.svg
    │   ├── star.svg
    │   ├── topics.svg
    │   ├── twitter.svg
    │   ├── user.svg
    │   └── x.svg
    ├── component.tsx
    ├── components
    │   ├── ContextComponents
    │   │   ├── ContextItem
    │   │   │   ├── index.tsx
    │   │   │   └── permission.tsx
    │   │   └── ContextList
    │   │   │   └── index.tsx
    │   ├── Map
    │   │   ├── base-map
    │   │   │   └── index.tsx
    │   │   ├── controls
    │   │   │   ├── contextMenu.tsx
    │   │   │   ├── customScaleControl.tsx
    │   │   │   ├── customZoomControl.tsx
    │   │   │   ├── pluginsBar.tsx
    │   │   │   └── utils.tsx
    │   │   ├── coordinates-dms-search
    │   │   │   └── index.tsx
    │   │   ├── coordinates-search
    │   │   │   └── index.tsx
    │   │   ├── define-map
    │   │   │   └── index.tsx
    │   │   ├── draw-control
    │   │   │   ├── index.tsx
    │   │   │   └── legend.ts
    │   │   ├── dropdown-menu
    │   │   │   └── index.tsx
    │   │   ├── edit-geom-simm
    │   │   │   ├── index.tsx
    │   │   │   ├── legand.ts
    │   │   │   └── useGeometries.ts
    │   │   ├── feature-group
    │   │   │   ├── annotations.tsx
    │   │   │   ├── dialogs.tsx
    │   │   │   ├── geojson.tsx
    │   │   │   ├── index.tsx
    │   │   │   ├── tms.tsx
    │   │   │   └── wms.tsx
    │   │   ├── hook.ts
    │   │   ├── leaflet.tsx
    │   │   ├── mapfish-print
    │   │   │   ├── attributes
    │   │   │   │   ├── components.tsx
    │   │   │   │   ├── components.type.ts
    │   │   │   │   └── index.tsx
    │   │   │   ├── index.tsx
    │   │   │   ├── map-preview.tsx
    │   │   │   ├── pdfWebviewerContext
    │   │   │   │   └── index.tsx
    │   │   │   ├── print-btn.tsx
    │   │   │   └── use-report.ts
    │   │   ├── measure-control
    │   │   │   └── index.tsx
    │   │   ├── polyline-measure-control
    │   │   │   └── index.tsx
    │   │   ├── popup
    │   │   │   ├── contextMenu
    │   │   │   │   ├── index.tsx
    │   │   │   │   └── style.css
    │   │   │   └── identify
    │   │   │   │   ├── content.tsx
    │   │   │   │   ├── dialog-fullscreen.tsx
    │   │   │   │   ├── footer.tsx
    │   │   │   │   ├── header.tsx
    │   │   │   │   ├── index.tsx
    │   │   │   │   ├── navigation.tsx
    │   │   │   │   └── service.ts
    │   │   ├── react-draw-control
    │   │   │   └── index.tsx
    │   │   ├── share
    │   │   │   └── index.tsx
    │   │   ├── street-search
    │   │   │   └── index.tsx
    │   │   ├── useCatalog.ts
    │   │   └── useElasticSearch.ts
    │   ├── data-grid
    │   │   ├── content.tsx
    │   │   ├── header.tsx
    │   │   ├── hook
    │   │   │   └── usePainelDataGrid.ts
    │   │   └── index.tsx
    │   ├── layer-painel
    │   │   ├── components
    │   │   │   ├── base-layer
    │   │   │   │   ├── board.tsx
    │   │   │   │   └── empty-base-layer.png
    │   │   │   ├── filter
    │   │   │   │   └── index.tsx
    │   │   │   ├── folder
    │   │   │   │   ├── board.tsx
    │   │   │   │   ├── folder-item.tsx
    │   │   │   │   ├── folder.tsx
    │   │   │   │   ├── hook
    │   │   │   │   │   └── index.tsx
    │   │   │   │   ├── item-actions.tsx
    │   │   │   │   ├── item-properties.tsx
    │   │   │   │   └── visible-icon.tsx
    │   │   │   └── tabs
    │   │   │   │   ├── annotations
    │   │   │   │       ├── card-annotation.tsx
    │   │   │   │       ├── create-edit
    │   │   │   │       │   ├── icons-selector
    │   │   │   │       │   │   ├── header.tsx
    │   │   │   │       │   │   ├── index.tsx
    │   │   │   │       │   │   └── map-point-selector.tsx
    │   │   │   │       │   └── index.tsx
    │   │   │   │       ├── header.tsx
    │   │   │   │       └── index.tsx
    │   │   │   │   ├── camadas
    │   │   │   │       ├── ativas.tsx
    │   │   │   │       ├── header.tsx
    │   │   │   │       └── index.tsx
    │   │   │   │   ├── dialog
    │   │   │   │       ├── card-dialog.tsx
    │   │   │   │       ├── comment
    │   │   │   │       │   └── index.tsx
    │   │   │   │       ├── create-edit-comment
    │   │   │   │       │   └── index.tsx
    │   │   │   │       ├── create-edit
    │   │   │   │       │   ├── color-picker
    │   │   │   │       │   │   └── index.tsx
    │   │   │   │       │   ├── icons-selector
    │   │   │   │       │   │   ├── header.tsx
    │   │   │   │       │   │   ├── index.tsx
    │   │   │   │       │   │   └── map-point-selector.tsx
    │   │   │   │       │   └── index.tsx
    │   │   │   │       ├── header.tsx
    │   │   │   │       ├── index.tsx
    │   │   │   │       └── utils.ts
    │   │   │   │   ├── index.ts
    │   │   │   │   └── styling
    │   │   │   │       ├── assets
    │   │   │   │           └── sld.tsx
    │   │   │   │       ├── components
    │   │   │   │           ├── Create.tsx
    │   │   │   │           ├── Editor
    │   │   │   │           │   ├── LineSymbolizer.tsx
    │   │   │   │           │   ├── PointSymbolizer.tsx
    │   │   │   │           │   ├── PolygonSymbolizer.tsx
    │   │   │   │           │   ├── SldComponentEditor.tsx
    │   │   │   │           │   ├── TextSymbolizer.tsx
    │   │   │   │           │   └── index.tsx
    │   │   │   │           ├── Selector.tsx
    │   │   │   │           └── index.ts
    │   │   │   │       ├── constants
    │   │   │   │           ├── steps.ts
    │   │   │   │           └── styles.ts
    │   │   │   │       ├── header.tsx
    │   │   │   │       ├── index.tsx
    │   │   │   │       └── service
    │   │   │   │           ├── StyleEditorUtils.ts
    │   │   │   │           ├── index.ts
    │   │   │   │           └── service.ts
    │   │   ├── hook.ts
    │   │   └── index.tsx
    │   ├── search
    │   │   ├── dmsInputs.tsx
    │   │   ├── hook
    │   │   │   ├── useSearch
    │   │   │   │   ├── dms-search.ts
    │   │   │   │   ├── index.tsx
    │   │   │   │   ├── latlng-search.ts
    │   │   │   │   ├── nominatim-search.ts
    │   │   │   │   ├── util.ts
    │   │   │   │   └── utm-search.ts
    │   │   │   ├── useSearchCoordinates.tsx
    │   │   │   └── useSearchCoordinatesDMS.ts
    │   │   ├── index.tsx
    │   │   ├── inlineInput.tsx
    │   │   ├── latLngInputs.tsx
    │   │   └── utmInputs.tsx
    │   ├── timeline
    │   │   ├── index.tsx
    │   │   ├── moment.util.ts
    │   │   └── slider.tsx
    │   └── ui
    │   │   ├── Box
    │   │       └── index.ts
    │   │   ├── Catalog
    │   │       ├── assets
    │   │       │   ├── filter.svg
    │   │       │   └── search.svg
    │   │       ├── components
    │   │       │   ├── Card
    │   │       │   │   └── index.tsx
    │   │       │   ├── CatalogAddMapBtn
    │   │       │   │   └── index.tsx
    │   │       │   ├── CatalogInfoBtn
    │   │       │   │   └── index.tsx
    │   │       │   ├── CatalogItems
    │   │       │   │   ├── index.tsx
    │   │       │   │   └── style.css
    │   │       │   ├── CatalogOpenNewMap
    │   │       │   │   └── index.tsx
    │   │       │   ├── Draggable
    │   │       │   │   └── index.tsx
    │   │       │   ├── Menu
    │   │       │   │   └── selectCatalog.tsx
    │   │       │   ├── OpenCatalog
    │   │       │   │   └── index.tsx
    │   │       │   ├── Search
    │   │       │   │   ├── index.tsx
    │   │       │   │   └── style.css
    │   │       │   └── TextBolder
    │   │       │   │   └── index.tsx
    │   │       ├── index.tsx
    │   │       ├── interface.ts
    │   │       └── style.css
    │   │   ├── Stack
    │   │       └── index.ts
    │   │   ├── accordion
    │   │       └── index.tsx
    │   │   ├── button
    │   │       └── index.tsx
    │   │   ├── checkbox
    │   │       └── index.tsx
    │   │   ├── dialog
    │   │       ├── draggable.tsx
    │   │       ├── index.tsx
    │   │       └── triggers
    │   │       │   ├── add-base-layer.tsx
    │   │       │   ├── add-layer.tsx
    │   │       │   └── edit-middle-bar.tsx
    │   │   ├── dnd
    │   │       └── index.tsx
    │   │   ├── form
    │   │       └── index.tsx
    │   │   ├── hovercard
    │   │       └── index.tsx
    │   │   ├── index.ts
    │   │   ├── input
    │   │       └── index.tsx
    │   │   ├── label
    │   │       └── index.tsx
    │   │   ├── providers
    │   │       ├── styles.ts
    │   │       └── theme-provider.tsx
    │   │   ├── select
    │   │       └── index.tsx
    │   │   ├── side-bar
    │   │       ├── actions
    │   │       │   ├── 3d-cesium.tsx
    │   │       │   ├── annotations.tsx
    │   │       │   ├── dialog.tsx
    │   │       │   ├── draw-shapes.tsx
    │   │       │   ├── index.ts
    │   │       │   ├── polyline-measure.tsx
    │   │       │   ├── print-context.tsx
    │   │       │   ├── save-context.tsx
    │   │       │   └── upload-file.tsx
    │   │       ├── index.tsx
    │   │       ├── item-actions.tsx
    │   │       ├── style.css
    │   │       └── userMenu.tsx
    │   │   ├── slider
    │   │       ├── index.css
    │   │       └── index.tsx
    │   │   ├── tabs
    │   │       └── index.tsx
    │   │   ├── toast
    │   │       ├── index.tsx
    │   │       ├── toaster.tsx
    │   │       └── use-toast.ts
    │   │   └── ui
    │   │       └── dialog.tsx
    ├── constants
    │   └── geo.xmlbody.ts
    ├── contracts
    │   └── index.ts
    ├── hooks
    │   └── useGeoservice.ts
    ├── index.css
    ├── main.tsx
    ├── pages
    │   └── manager
    │   │   ├── do-login
    │   │       └── index.tsx
    │   │   ├── header
    │   │       ├── header.css
    │   │       └── index.tsx
    │   │   ├── index.tsx
    │   │   └── map-icon.png
    ├── service
    │   ├── Dnd.ts
    │   ├── annotations
    │   │   └── index.service.ts
    │   ├── api.ts
    │   ├── array.ts
    │   ├── auth
    │   │   ├── index.d.ts
    │   │   ├── index.ts
    │   │   └── useKc.tsx
    │   ├── context-map
    │   │   ├── index.ts
    │   │   ├── mock.ts
    │   │   └── search.ts
    │   ├── dialogs
    │   │   └── index.service.ts
    │   ├── geo.service.ts
    │   └── mock
    │   │   └── context-map.ts
    ├── store
    │   ├── catalogStore.ts
    │   ├── coordinateStore.ts
    │   ├── filterCatalogStore.ts
    │   └── mapContextStore.ts
    ├── utils
    │   ├── CapabilitiesUtil.ts
    │   ├── Filter
    │   │   ├── CQL
    │   │   │   └── parser.ts
    │   │   ├── FilterBuilder.ts
    │   │   ├── convert
    │   │   │   ├── cql.ts
    │   │   │   └── index.ts
    │   │   ├── cql.ts
    │   │   ├── filter.ts
    │   │   ├── fromObject.ts
    │   │   └── ogc.ts
    │   ├── cn.ts
    │   ├── convertDMS.ts
    │   ├── forceUpdateKey.ts
    │   ├── jsonUtil.ts
    │   ├── marker
    │   │   ├── MarkerUtils.ts
    │   │   ├── markers_default.png
    │   │   ├── markers_default@2x.png
    │   │   ├── markers_shadow.png
    │   │   └── markers_shadow@2x.png
    │   ├── obj.ts
    │   └── render-components.tsx
    └── vite-env.d.ts
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── vs-test.html
└── yarn.lock
```
