import L from 'leaflet'

// Extends L.TileLayer.WMS to use fetch + AbortController per tile.
// When Leaflet removes a tile (pan/zoom), the in-flight request is aborted
// on the client side. If the proxy forwards the abort (req.on('close')),
// the GeoServer request is also cancelled server-side.
export const AbortableWMSTileLayer = L.TileLayer.WMS.extend({
  _tileControllers: null as unknown as Record<string, AbortController>,

  initialize(url: string, options: L.WMSOptions) {
    this._tileControllers = {}
    ;(L.TileLayer.WMS.prototype as any).initialize.call(this, url, options)
  },

  createTile(coords: L.Coords, done: L.DoneCallback) {
    const tile = document.createElement('img')
    tile.setAttribute('role', 'presentation')

    const controller = new AbortController()
    const key: string = (this as any)._tileCoordsToKey(coords)
    this._tileControllers[key] = controller

    const url: string = (this as any).getTileUrl(coords)

    fetch(url, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.blob()
      })
      .then(blob => {
        const objectUrl = URL.createObjectURL(blob)
        tile.onload = () => {
          URL.revokeObjectURL(objectUrl)
          done(null, tile)
        }
        tile.onerror = () => {
          URL.revokeObjectURL(objectUrl)
          done(new Error('tile image load error'), tile)
        }
        tile.src = objectUrl
        delete this._tileControllers[key]
      })
      .catch(err => {
        if (err.name === 'AbortError') return
        done(err, tile)
      })

    return tile
  },

  _removeTile(key: string) {
    if (this._tileControllers[key]) {
      this._tileControllers[key].abort()
      delete this._tileControllers[key]
    }
    ;(L.TileLayer.WMS.prototype as any)._removeTile.call(this, key)
  },
})
