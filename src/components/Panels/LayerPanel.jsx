import { useState } from 'react'
import { 
  Eye, 
  EyeOff, 
  Trash2, 
  GripVertical,
  ChevronUp,
  ChevronDown,
  Settings,
  ZoomIn,
  Palette,
  Sliders,
  Info
} from 'lucide-react'
import { useMapStore } from '../../stores'
import { CogMetadataPanel } from './CogMetadataPanel'
import clsx from 'clsx'

export function LayerPanel() {
  const { layers, activeLayerIds, toggleLayer, removeLayer, updateLayerOpacity, layerPanelOpen, toggleLayerPanel } = useMapStore()
  const activeLayers = layers.filter(l => activeLayerIds.includes(l.id))
  const [selectedLayerForInfo, setSelectedLayerForInfo] = useState(null)

  if (activeLayers.length === 0 && !layerPanelOpen) return null

  return (
    <>
      <div className="absolute top-4 right-16 z-[1000] w-72">
        {/* Panel header */}
        <button
          onClick={toggleLayerPanel}
          className="glass w-full rounded-t-lg px-4 py-2 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <span className="text-sm font-medium text-white flex items-center gap-2">
            <Sliders size={14} className="text-mm-primary-400" />
            Aktiv Layerlər
            <span className="text-mm-surface-500 text-xs">
              ({activeLayers.length})
            </span>
          </span>
          {layerPanelOpen ? (
            <ChevronUp size={16} className="text-mm-surface-400" />
          ) : (
            <ChevronDown size={16} className="text-mm-surface-400" />
          )}
        </button>

        {/* Layer list */}
        {layerPanelOpen && (
          <div className="glass rounded-b-lg border-t border-white/10 max-h-96 overflow-y-auto animate-slide-up">
            {activeLayers.length === 0 ? (
              <div className="p-4 text-center text-sm text-mm-surface-500">
                Layer əlavə olunmayıb
              </div>
            ) : (
              <div className="p-2">
                {activeLayers.map((layer, index) => (
                  <LayerItem
                    key={layer.id}
                    layer={layer}
                    isActive={activeLayerIds.includes(layer.id)}
                    onToggle={() => toggleLayer(layer.id)}
                    onRemove={() => removeLayer(layer.id)}
                    onOpacityChange={(opacity) => updateLayerOpacity(layer.id, opacity)}
                    onShowInfo={() => setSelectedLayerForInfo(layer)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Metadata Panel */}
      {selectedLayerForInfo && (
        <CogMetadataPanel
          layer={selectedLayerForInfo}
          onClose={() => setSelectedLayerForInfo(null)}
        />
      )}
    </>
  )
}

function LayerItem({ layer, isActive, onToggle, onRemove, onOpacityChange, onShowInfo }) {
  const [showSettings, setShowSettings] = useState(false)
  const { setView } = useMapStore()
  
  // Layerə zoom et
  const handleZoomToLayer = () => {
    if (layer.bounds) {
      // bounds: [[minLat, minLng], [maxLat, maxLng]]
      const [[minLat, minLng], [maxLat, maxLng]] = layer.bounds
      const centerLat = (minLat + maxLat) / 2
      const centerLng = (minLng + maxLng) / 2
      setView([centerLat, centerLng], layer.minZoom || 12)
    }
  }
  
  return (
    <div className="mb-1 last:mb-0">
      <div className={clsx(
        'rounded-lg p-2 transition-colors',
        isActive ? 'bg-white/5' : 'bg-transparent'
      )}>
        {/* Main row */}
        <div className="flex items-center gap-2">
          {/* Drag handle */}
          <GripVertical size={14} className="text-mm-surface-600 cursor-grab shrink-0" />
          
          {/* Visibility toggle */}
          <button
            onClick={onToggle}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          >
            {isActive ? (
              <Eye size={14} className="text-mm-primary-400" />
            ) : (
              <EyeOff size={14} className="text-mm-surface-500" />
            )}
          </button>

          {/* Layer info */}
          <div className="flex-1 min-w-0">
            <span className={clsx(
              'text-sm truncate block',
              isActive ? 'text-white' : 'text-mm-surface-500'
            )}>
              {layer.name}
            </span>
            {layer.type === 'cog' && (
              <span className="text-[10px] text-mm-surface-500">COG Layer</span>
            )}
          </div>

          {/* Actions */}
          {layer.type === 'cog' && (
            <button
              onClick={onShowInfo}
              className="p-1 hover:bg-white/10 rounded transition-colors text-mm-surface-400 hover:text-mm-primary-400"
              title="Metadata göstər"
            >
              <Info size={14} />
            </button>
          )}

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={clsx(
              'p-1 rounded transition-colors',
              showSettings ? 'bg-white/10 text-mm-primary-400' : 'hover:bg-white/10 text-mm-surface-400'
            )}
          >
            <Settings size={14} />
          </button>

          <button
            onClick={onRemove}
            className="p-1 hover:bg-red-500/20 rounded transition-colors text-mm-surface-400 hover:text-red-400"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* Settings panel */}
        {showSettings && (
          <div className="mt-2 pt-2 border-t border-white/10 space-y-3">
            {/* Opacity slider */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-mm-surface-400 w-16">Şəffaflıq</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={layer.opacity ?? 1}
                onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
                className="flex-1 h-1 bg-mm-surface-700 rounded-full appearance-none cursor-pointer
                           [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 
                           [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full 
                           [&::-webkit-slider-thumb]:bg-mm-primary-500"
              />
              <span className="text-xs text-mm-surface-300 w-8 text-right">
                {Math.round((layer.opacity ?? 1) * 100)}%
              </span>
            </div>

            {/* Zoom to layer button */}
            {layer.bounds && (
              <button
                onClick={handleZoomToLayer}
                className="w-full flex items-center justify-center gap-2 px-3 py-1.5 bg-mm-surface-700/50 hover:bg-mm-surface-700 rounded text-xs text-mm-surface-300 hover:text-white transition-colors"
              >
                <ZoomIn size={12} />
                Layerə zoom et
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
