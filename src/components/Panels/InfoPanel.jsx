import { X, Info, MapPin, Calendar, Database, Ruler } from 'lucide-react'
import { useMapStore, useStacStore } from '../../stores'
import { useCogData } from '../../hooks'
import { format } from 'date-fns'

export function InfoPanel() {
  const { selectedFeature, toggleInfoPanel } = useMapStore()
  const { selectedItem } = useStacStore()

  const item = selectedFeature || selectedItem

  if (!item) return null

  return (
    <aside className="w-80 glass border-l border-white/10 flex flex-col overflow-hidden animate-slide-right">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Info size={16} className="text-mm-primary-400" />
          Məlumat
        </h2>
        <button
          onClick={toggleInfoPanel}
          className="p-1 hover:bg-white/10 rounded transition-colors"
        >
          <X size={16} className="text-mm-surface-400" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Title */}
        <div>
          <h3 className="text-lg font-medium text-white">
            {item.properties?.title || item.id || 'Adsız'}
          </h3>
          {item.properties?.description && (
            <p className="text-sm text-mm-surface-400 mt-1">
              {item.properties.description}
            </p>
          )}
        </div>

        {/* Properties grid */}
        <div className="space-y-3">
          {/* Date */}
          {item.properties?.datetime && (
            <PropertyRow
              icon={Calendar}
              label="Tarix"
              value={format(new Date(item.properties.datetime), 'dd MMM yyyy, HH:mm')}
            />
          )}

          {/* Bbox */}
          {item.bbox && (
            <PropertyRow
              icon={MapPin}
              label="Əhatə"
              value={`${item.bbox[0].toFixed(4)}, ${item.bbox[1].toFixed(4)} - ${item.bbox[2].toFixed(4)}, ${item.bbox[3].toFixed(4)}`}
            />
          )}

          {/* Collection */}
          {item.collection && (
            <PropertyRow
              icon={Database}
              label="Kolleksiya"
              value={item.collection}
            />
          )}
        </div>

        {/* Assets */}
        {item.assets && Object.keys(item.assets).length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-white mb-2">Assets</h4>
            <div className="space-y-2">
              {Object.entries(item.assets).map(([key, asset]) => (
                <AssetItem key={key} name={key} asset={asset} />
              ))}
            </div>
          </div>
        )}

        {/* Raw properties */}
        {item.properties && (
          <div>
            <h4 className="text-sm font-medium text-white mb-2">Xüsusiyyətlər</h4>
            <div className="bg-mm-surface-900/50 rounded-lg p-3 max-h-60 overflow-y-auto">
              <pre className="text-xs text-mm-surface-300 font-mono whitespace-pre-wrap">
                {JSON.stringify(item.properties, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

function PropertyRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="p-1.5 rounded bg-mm-surface-800/50">
        <Icon size={14} className="text-mm-surface-400" />
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-mm-surface-500 block">{label}</span>
        <span className="text-sm text-white break-all">{value}</span>
      </div>
    </div>
  )
}

function AssetItem({ name, asset }) {
  return (
    <div className="bg-mm-surface-800/30 rounded-lg p-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-white font-medium">{name}</span>
        {asset.type && (
          <span className="text-[10px] text-mm-surface-500 bg-mm-surface-700/50 px-2 py-0.5 rounded">
            {asset.type.split('/').pop()}
          </span>
        )}
      </div>
      {asset.title && (
        <span className="text-xs text-mm-surface-400 block mt-1">{asset.title}</span>
      )}
    </div>
  )
}
