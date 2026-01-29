import { useState } from 'react'
import { 
  MapContainer as LeafletMapContainer, 
  TileLayer, 
  ZoomControl,
  useMap,
  useMapEvents
} from 'react-leaflet'
import { 
  Layers, 
  Map as MapIcon, 
  Satellite, 
  Sun, 
  Moon,
  Locate,
  Maximize
} from 'lucide-react'
import { useMapStore } from '../../stores'
import { CogTileLayer } from './CogTileLayer'
import { LayerPanel } from '../Panels/LayerPanel'
import clsx from 'clsx'
import 'leaflet/dist/leaflet.css'

// Base layer definitions
const baseLayers = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  },
  light: {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri'
  },
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap'
  }
}

const baseLayerOptions = [
  { id: 'dark', name: 'Tünd', icon: Moon },
  { id: 'light', name: 'Açıq', icon: Sun },
  { id: 'satellite', name: 'Peyk', icon: Satellite },
  { id: 'osm', name: 'OSM', icon: MapIcon },
]

export function MapContainer() {
  const { center, zoom, baseLayer, layers, activeLayerIds } = useMapStore()
  const activeLayers = layers.filter(l => activeLayerIds.includes(l.id))
  const base = baseLayers[baseLayer] || baseLayers.dark

  return (
    <div className="w-full h-full relative">
      <LeafletMapContainer
        center={center}
        zoom={zoom}
        zoomControl={false}
        className="w-full h-full"
        maxZoom={22}
        minZoom={2}
      >
        {/* Base layer */}
        <TileLayer
          url={base.url}
          attribution={base.attribution}
          maxZoom={22}
        />

        {/* COG layers */}
        {activeLayers.map((layer) => (
          <CogTileLayer
            key={layer.id}
            layer={layer}
          />
        ))}

        {/* Map controls inside MapContainer */}
        <MapInnerControls />
        
        {/* Custom zoom control */}
        <ZoomControl position="bottomright" />
      </LeafletMapContainer>

      {/* LayerPanel - xəritədən kənarda, amma MapContainer div içində */}
      <LayerPanel />
    </div>
  )
}

// All controls that need map context
function MapInnerControls() {
  const { setView, setBounds } = useMapStore()
  
  // Map events
  useMapEvents({
    moveend: (e) => {
      const map = e.target
      const center = map.getCenter()
      const zoom = map.getZoom()
      setView([center.lat, center.lng], zoom)
    },
    zoomend: (e) => {
      const map = e.target
      const bounds = map.getBounds()
      setBounds([
        [bounds.getSouth(), bounds.getWest()],
        [bounds.getNorth(), bounds.getEast()]
      ])
    }
  })

  return (
    <>
      <BaseLayerSelector />
      <ToolButtons />
      <CoordinateDisplay />
    </>
  )
}

// Base layer selector
function BaseLayerSelector() {
  const [showBaseLayers, setShowBaseLayers] = useState(false)
  const { baseLayer, setBaseLayer } = useMapStore()

  return (
    <div className="leaflet-top leaflet-left" style={{ marginTop: '10px', marginLeft: '10px' }}>
      <div className="leaflet-control">
        <div className="relative">
          <button
            onClick={() => setShowBaseLayers(!showBaseLayers)}
            className="glass p-2.5 rounded-lg hover:bg-white/10 transition-colors group"
            title="Əsas layer"
          >
            <Layers size={18} className="text-mm-surface-300 group-hover:text-white" />
          </button>

          {showBaseLayers && (
            <div className="absolute top-full left-0 mt-2 glass rounded-lg p-2 min-w-[140px] animate-fade-in z-[1000]">
              {baseLayerOptions.map((option) => {
                const Icon = option.icon
                return (
                  <button
                    key={option.id}
                    onClick={() => {
                      setBaseLayer(option.id)
                      setShowBaseLayers(false)
                    }}
                    className={clsx(
                      'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                      baseLayer === option.id
                        ? 'bg-mm-primary-500/20 text-mm-primary-400'
                        : 'text-mm-surface-300 hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <Icon size={14} />
                    <span>{option.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Tool buttons (locate, fullscreen)
function ToolButtons() {
  const map = useMap()
  const [isLocating, setIsLocating] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const handleLocate = () => {
    setIsLocating(true)
    map.locate({ setView: true, maxZoom: 16 })
    
    map.once('locationfound', () => setIsLocating(false))
    map.once('locationerror', () => {
      setIsLocating(false)
      alert('Məkan tapılmadı')
    })
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: '10px', marginRight: '10px' }}>
      <div className="leaflet-control flex flex-col gap-2">
        <button
          onClick={handleLocate}
          disabled={isLocating}
          className={clsx(
            'glass p-2.5 rounded-lg transition-colors group',
            isLocating ? 'opacity-50' : 'hover:bg-white/10'
          )}
          title="Məkanımı tap"
        >
          <Locate 
            size={18} 
            className={clsx(
              'text-mm-surface-300 group-hover:text-white',
              isLocating && 'animate-pulse'
            )} 
          />
        </button>

        <button
          onClick={toggleFullscreen}
          className="glass p-2.5 rounded-lg hover:bg-white/10 transition-colors group"
          title={isFullscreen ? 'Tam ekrandan çıx' : 'Tam ekran'}
        >
          <Maximize size={18} className="text-mm-surface-300 group-hover:text-white" />
        </button>
      </div>
    </div>
  )
}

// Coordinate display
function CoordinateDisplay() {
  const [mouseCoords, setMouseCoords] = useState(null)
  const { zoom } = useMapStore()

  useMapEvents({
    mousemove: (e) => setMouseCoords({ lat: e.latlng.lat, lng: e.latlng.lng }),
    mouseout: () => setMouseCoords(null)
  })

  return (
    <div className="leaflet-bottom leaflet-left" style={{ marginBottom: '10px', marginLeft: '10px' }}>
      <div className="leaflet-control glass rounded-lg px-3 py-2 flex items-center gap-4 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-mm-surface-500">Kursor:</span>
          {mouseCoords ? (
            <span className="text-mm-surface-200">
              {mouseCoords.lat.toFixed(6)}, {mouseCoords.lng.toFixed(6)}
            </span>
          ) : (
            <span className="text-mm-surface-500">—</span>
          )}
        </div>
        <div className="w-px h-4 bg-white/10" />
        <div className="flex items-center gap-2">
          <span className="text-mm-surface-500">Zoom:</span>
          <span className="text-mm-surface-200">{zoom}</span>
        </div>
      </div>
    </div>
  )
}