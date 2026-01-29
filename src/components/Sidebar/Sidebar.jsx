import { useState } from 'react'
import { 
  ChevronDown, 
  ChevronRight, 
  Folder, 
  Image, 
  Map,
  Database,
  Satellite,
  Mountain,
  Layers
} from 'lucide-react'
import { useStacStore, useMapStore } from '../../stores'
import { useStacItems } from '../../hooks'
import { stacToLayer } from '../../services/api'
import clsx from 'clsx'

// Collection icon mapper
const getCollectionIcon = (collection) => {
  const id = collection?.id?.toLowerCase() || ''
  const title = collection?.title?.toLowerCase() || ''
  
  if (id.includes('satellite') || title.includes('satellite') || title.includes('peyk')) {
    return Satellite
  }
  if (id.includes('dem') || id.includes('elevation') || title.includes('hündürlük')) {
    return Mountain
  }
  if (id.includes('aerial') || title.includes('aero')) {
    return Image
  }
  return Layers
}

export function Sidebar() {
  const { collections, selectedCollection, selectCollection } = useStacStore()
  const { addLayer } = useMapStore()
  
  return (
    <aside className="w-72 glass border-r border-white/10 flex flex-col overflow-hidden animate-slide-right">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Database size={16} className="text-mm-primary-400" />
          STAC Kataloq
        </h2>
        <p className="text-xs text-mm-surface-400 mt-1">
          {collections.length} kolleksiya mövcuddur
        </p>
      </div>

      {/* Collections list */}
      <div className="flex-1 overflow-y-auto">
        {collections.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="p-2">
            {collections.map((collection) => (
              <CollectionItem
                key={collection.id}
                collection={collection}
                isSelected={selectedCollection?.id === collection.id}
                onSelect={() => selectCollection(collection)}
                onAddLayer={addLayer}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer info */}
      <div className="p-4 border-t border-white/10 text-xs text-mm-surface-500">
        <div className="flex items-center justify-between">
          <span>TiTiler + pgSTAC</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Aktiv
          </span>
        </div>
      </div>
    </aside>
  )
}

function CollectionItem({ collection, isSelected, onSelect, onAddLayer }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const Icon = getCollectionIcon(collection)
  
  const { data: itemsData, isLoading } = useStacItems(
    isExpanded ? collection.id : null, 
    { limit: 20 }
  )

  const items = itemsData?.features || []

  const handleToggle = () => {
    if (!isExpanded) {
      onSelect()
    }
    setIsExpanded(!isExpanded)
  }

  const handleAddItem = (item) => {
    const layer = stacToLayer(item)
    if (layer) {
      onAddLayer(layer)
    }
  }

  return (
    <div className="mb-1">
      {/* Collection header */}
      <button
        onClick={handleToggle}
        className={clsx(
          'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all',
          isSelected 
            ? 'bg-mm-primary-500/20 text-white' 
            : 'hover:bg-white/5 text-mm-surface-300'
        )}
      >
        {isExpanded ? (
          <ChevronDown size={14} className="text-mm-surface-400 shrink-0" />
        ) : (
          <ChevronRight size={14} className="text-mm-surface-400 shrink-0" />
        )}
        <Icon size={16} className={clsx(
          'shrink-0',
          isSelected ? 'text-mm-primary-400' : 'text-mm-surface-400'
        )} />
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium truncate block">
            {collection.title || collection.id}
          </span>
          {collection.description && (
            <span className="text-xs text-mm-surface-500 truncate block">
              {collection.description.slice(0, 40)}...
            </span>
          )}
        </div>
      </button>

      {/* Items list */}
      {isExpanded && (
        <div className="ml-5 mt-1 border-l border-white/10 pl-2">
          {isLoading ? (
            <div className="py-2 px-3 text-xs text-mm-surface-500 animate-pulse">
              Yüklənir...
            </div>
          ) : items.length === 0 ? (
            <div className="py-2 px-3 text-xs text-mm-surface-500">
              Element tapılmadı
            </div>
          ) : (
            items.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                onAdd={() => handleAddItem(item)}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}

function ItemRow({ item, onAdd }) {
  return (
    <button
      onClick={onAdd}
      className="w-full flex items-center gap-2 px-3 py-1.5 rounded hover:bg-white/5 
                 text-mm-surface-300 hover:text-white text-left transition-colors group"
    >
      <Image size={12} className="text-mm-surface-500 shrink-0" />
      <span className="text-xs truncate flex-1">
        {item.properties?.title || item.id}
      </span>
      <span className="text-[10px] text-mm-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
        + Əlavə et
      </span>
    </button>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="w-16 h-16 rounded-full bg-mm-surface-800/50 flex items-center justify-center mb-4">
        <Database size={24} className="text-mm-surface-500" />
      </div>
      <h3 className="text-sm font-medium text-mm-surface-300 mb-2">
        Kolleksiya tapılmadı
      </h3>
      <p className="text-xs text-mm-surface-500 max-w-[200px]">
        STAC API-da heç bir kolleksiya yoxdur. Yeni kolleksiya əlavə edin.
      </p>
    </div>
  )
}
