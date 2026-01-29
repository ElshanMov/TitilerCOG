import { useEffect, useMemo } from 'react'
import { TileLayer, useMap } from 'react-leaflet'
import { useMapStore } from '../../stores'
import { titilerService } from '../../services/api'

export function CogTileLayer({ layer }) {
  const map = useMap()
  const { updateLayerOpacity } = useMapStore()

  // Build tile URL
  const tileUrl = useMemo(() => {
    if (!layer.cogUrl) return null

    // TiTiler-dan tile URL al
    return titilerService.getTileUrl(layer.cogUrl, {
      rescale: layer.rescale,
      colormap: layer.colormap,
      bidx: layer.bidx,
      returnMask: true
    })
  }, [layer.cogUrl, layer.rescale, layer.colormap, layer.bidx])

  // Fit to bounds when layer is added
  useEffect(() => {
    if (layer.bounds) {
      // Layer bounds-una zoom et
      map.fitBounds(layer.bounds, { 
        padding: [50, 50],
        maxZoom: Math.min(14, layer.maxZoom || 18)
      })
    }
  }, [layer.bounds, layer.maxZoom, map])

  if (!tileUrl) return null

  return (
    <TileLayer
      url={tileUrl}
      opacity={layer.opacity ?? 1}
      minZoom={0}
      maxZoom={layer.maxZoom || 22}
      tileSize={256}
      crossOrigin="anonymous"
      errorTileUrl="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
      eventHandlers={{
        loading: () => {
          console.log(`Loading tiles for layer: ${layer.name}`)
        },
        load: () => {
          console.log(`Tiles loaded for layer: ${layer.name}`)
        },
        tileerror: (e) => {
          console.warn(`Tile error for layer ${layer.name}:`, e)
        }
      }}
    />
  )
}

// Utility component for zooming to layer bounds
export function ZoomToLayer({ layer }) {
  const map = useMap()
  
  useEffect(() => {
    if (layer.bounds) {
      map.fitBounds(layer.bounds, {
        padding: [50, 50],
        maxZoom: 16
      })
    }
  }, [layer.bounds, map])

  return null
}