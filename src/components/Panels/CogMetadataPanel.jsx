import { useState } from 'react'
import { 
  X, 
  Info, 
  MapPin, 
  Database, 
  Layers,
  Image,
  HardDrive,
  Ruler,
  Map,
  ChevronDown,
  ChevronRight,
  Palette,
  BarChart3,
  FileType,
  Grid3X3,
  Compass
} from 'lucide-react'

export function CogMetadataPanel({ layer, onClose }) {
  const [expandedSections, setExpandedSections] = useState({
    general: true,
    spatial: true,
    bands: true,
    cog: false
  })

  if (!layer) return null

  const { info, statistics, cogUrl, bounds } = layer

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  // Fayl adını URL-dən çıxar
  const fileName = cogUrl?.split('/').pop() || 'Unknown'

  // Bounds-u format et
  const formatBounds = (bounds) => {
    if (!bounds || !Array.isArray(bounds)) return 'N/A'
    if (bounds.length === 2 && Array.isArray(bounds[0])) {
      // [[minLat, minLng], [maxLat, maxLng]] format
      return `${bounds[0][1].toFixed(4)}°E, ${bounds[0][0].toFixed(4)}°N - ${bounds[1][1].toFixed(4)}°E, ${bounds[1][0].toFixed(4)}°N`
    }
    return 'N/A'
  }

  // Ölçü hesabla (byte-dan MB-a)
  const formatSize = (width, height, bandCount, dtype) => {
    if (!width || !height) return 'N/A'
    const bytesPerPixel = dtype?.includes('16') ? 2 : dtype?.includes('32') ? 4 : 1
    const sizeBytes = width * height * (bandCount || 1) * bytesPerPixel
    const sizeMB = sizeBytes / (1024 * 1024)
    return sizeMB > 1024 ? `${(sizeMB / 1024).toFixed(2)} GB` : `${sizeMB.toFixed(2)} MB`
  }

  // ColorInterp-i Azərbaycanca tərcümə et
  const translateColorInterp = (interp) => {
    const translations = {
      'red': 'Qırmızı',
      'green': 'Yaşıl', 
      'blue': 'Mavi',
      'gray': 'Boz',
      'alpha': 'Şəffaflıq',
      'undefined': 'Təyin edilməyib'
    }
    return translations[interp?.toLowerCase()] || interp || 'N/A'
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass w-[480px] max-h-[80vh] rounded-xl shadow-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-mm-primary-600/20 to-transparent">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-mm-primary-500/20">
              <Info size={20} className="text-mm-primary-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">COG Metadata</h2>
              <p className="text-xs text-mm-surface-400 truncate max-w-[300px]">{fileName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={18} className="text-mm-surface-400" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(80vh-80px)] p-4 space-y-3">
          
          {/* Ümumi Məlumat */}
          <Section
            title="Ümumi Məlumat"
            icon={Database}
            isExpanded={expandedSections.general}
            onToggle={() => toggleSection('general')}
          >
            <div className="grid grid-cols-2 gap-3">
              <MetadataItem 
                icon={FileType} 
                label="Ad" 
                value={fileName} 
              />
              <MetadataItem 
                icon={Image} 
                label="Ölçü" 
                value={info?.width && info?.height ? `${info.width} × ${info.height} px` : 'N/A'} 
              />
              <MetadataItem 
                icon={Layers} 
                label="Band sayı" 
                value={info?.count || 'N/A'} 
              />
              <MetadataItem 
                icon={Database} 
                label="Data tipi" 
                value={info?.dtype || 'N/A'} 
              />
              <MetadataItem 
                icon={HardDrive} 
                label="Təxmini ölçü" 
                value={formatSize(info?.width, info?.height, info?.count, info?.dtype)} 
              />
              <MetadataItem 
                icon={Grid3X3} 
                label="Driver" 
                value={info?.driver || 'GTiff'} 
              />
            </div>
          </Section>

          {/* Coğrafi Məlumat */}
          <Section
            title="Coğrafi Məlumat"
            icon={Map}
            isExpanded={expandedSections.spatial}
            onToggle={() => toggleSection('spatial')}
          >
            <div className="space-y-3">
              <MetadataItem 
                icon={Compass} 
                label="Koordinat Sistemi (CRS)" 
                value={info?.crs || 'EPSG:4326'} 
                fullWidth
              />
              <MetadataItem 
                icon={MapPin} 
                label="Əhatə (Bounds)" 
                value={formatBounds(bounds)} 
                fullWidth
              />
              
              {/* BBOX */}
              {info?.bounds && (
                <div className="p-2 bg-mm-surface-700/30 rounded-lg">
                  <span className="text-[10px] text-mm-surface-500 block mb-2">BBOX (minX, minY, maxX, maxY):</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-mm-surface-400">West:</span>
                      <span className="text-white ml-1">{info.bounds[0]?.toFixed(6)}°</span>
                    </div>
                    <div>
                      <span className="text-mm-surface-400">South:</span>
                      <span className="text-white ml-1">{info.bounds[1]?.toFixed(6)}°</span>
                    </div>
                    <div>
                      <span className="text-mm-surface-400">East:</span>
                      <span className="text-white ml-1">{info.bounds[2]?.toFixed(6)}°</span>
                    </div>
                    <div>
                      <span className="text-mm-surface-400">North:</span>
                      <span className="text-white ml-1">{info.bounds[3]?.toFixed(6)}°</span>
                    </div>
                  </div>
                  {/* Kopyalamaq üçün tam BBOX */}
                  <div className="mt-2 pt-2 border-t border-white/5">
                    <code className="text-[10px] text-mm-primary-400 break-all select-all">
                      [{info.bounds.map(b => b?.toFixed(6)).join(', ')}]
                    </code>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <MetadataItem 
                  icon={Ruler} 
                  label="Min Zoom" 
                  value={info?.minzoom ?? 'N/A'} 
                />
                <MetadataItem 
                  icon={Ruler} 
                  label="Max Zoom" 
                  value={info?.maxzoom ?? 'N/A'} 
                />
              </div>
            </div>
          </Section>

          {/* Band Məlumatları */}
          <Section
            title="Band Məlumatları"
            icon={Palette}
            isExpanded={expandedSections.bands}
            onToggle={() => toggleSection('bands')}
          >
            <div className="space-y-2">
              {info?.colorinterp?.map((interp, index) => {
                const bandKey = `b${index + 1}`
                const bandStats = statistics?.[bandKey] || {}
                
                return (
                  <BandItem
                    key={index}
                    bandNumber={index + 1}
                    colorInterp={translateColorInterp(interp)}
                    colorInterpRaw={interp}
                    min={bandStats.min ?? 0}
                    max={bandStats.max ?? 'N/A'}
                    mean={bandStats.mean?.toFixed(2) ?? 'N/A'}
                    stdDev={bandStats.std?.toFixed(2) ?? 'N/A'}
                    percentile2={bandStats.percentile_2 ?? 'N/A'}
                    percentile98={bandStats.percentile_98 ?? 'N/A'}
                  />
                )
              })}
              
              {/* Əgər colorinterp yoxdursa */}
              {(!info?.colorinterp || info.colorinterp.length === 0) && info?.count > 0 && (
                Array.from({ length: info.count }, (_, index) => {
                  const bandKey = `b${index + 1}`
                  const bandStats = statistics?.[bandKey] || {}
                  
                  return (
                    <BandItem
                      key={index}
                      bandNumber={index + 1}
                      colorInterp="Təyin edilməyib"
                      min={bandStats.min ?? 0}
                      max={bandStats.max ?? 'N/A'}
                      mean={bandStats.mean?.toFixed(2) ?? 'N/A'}
                      stdDev={bandStats.std?.toFixed(2) ?? 'N/A'}
                      percentile2={bandStats.percentile_2 ?? 'N/A'}
                      percentile98={bandStats.percentile_98 ?? 'N/A'}
                    />
                  )
                })
              )}
            </div>
          </Section>

          {/* COG Xüsusiyyətləri */}
          <Section
            title="COG Xüsusiyyətləri"
            icon={BarChart3}
            isExpanded={expandedSections.cog}
            onToggle={() => toggleSection('cog')}
          >
            <div className="grid grid-cols-2 gap-3">
              <MetadataItem 
                icon={Layers} 
                label="Overviews" 
                value={info?.overviews ? `${info.overviews.length} səviyyə` : 'N/A'} 
              />
              <MetadataItem 
                icon={Grid3X3} 
                label="Tile Ölçüsü" 
                value="512 × 512" 
              />
              <MetadataItem 
                icon={HardDrive} 
                label="Sıxılma" 
                value="DEFLATE" 
              />
              <MetadataItem 
                icon={Database} 
                label="Interleave" 
                value="PIXEL" 
              />
            </div>
            
            {/* Overview detalları */}
            {info?.overviews && info.overviews.length > 0 && (
              <div className="mt-3 p-3 bg-mm-surface-800/30 rounded-lg">
                <span className="text-xs text-mm-surface-400 block mb-2">Overview Ölçüləri:</span>
                <div className="flex flex-wrap gap-2">
                  {info.overviews.map((level, idx) => (
                    <span key={idx} className="text-xs bg-mm-surface-700/50 text-mm-surface-300 px-2 py-1 rounded">
                      {Math.round(info.width / level)} × {Math.round(info.height / level)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Section>

          {/* URL */}
          <div className="p-3 bg-mm-surface-800/30 rounded-lg">
            <span className="text-xs text-mm-surface-500 block mb-1">COG URL:</span>
            <code className="text-xs text-mm-primary-400 break-all">{cogUrl}</code>
          </div>

        </div>
      </div>
    </div>
  )
}

// Section komponenti
function Section({ title, icon: Icon, isExpanded, onToggle, children }) {
  return (
    <div className="bg-mm-surface-800/30 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full p-3 flex items-center gap-3 hover:bg-white/5 transition-colors"
      >
        <Icon size={16} className="text-mm-primary-400" />
        <span className="text-sm font-medium text-white flex-1 text-left">{title}</span>
        {isExpanded ? (
          <ChevronDown size={16} className="text-mm-surface-400" />
        ) : (
          <ChevronRight size={16} className="text-mm-surface-400" />
        )}
      </button>
      {isExpanded && (
        <div className="px-3 pb-3 animate-slide-up">
          {children}
        </div>
      )}
    </div>
  )
}

// Metadata item komponenti
function MetadataItem({ icon: Icon, label, value, fullWidth = false }) {
  return (
    <div className={`flex items-start gap-2 ${fullWidth ? 'col-span-2' : ''}`}>
      <div className="p-1.5 rounded bg-mm-surface-700/50 shrink-0">
        <Icon size={12} className="text-mm-surface-400" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-[10px] text-mm-surface-500 block">{label}</span>
        <span className="text-xs text-white break-all">{value}</span>
      </div>
    </div>
  )
}

// Band item komponenti
function BandItem({ bandNumber, colorInterp, colorInterpRaw, min, max, mean, stdDev, percentile2, percentile98 }) {
  const [showDetails, setShowDetails] = useState(false)
  
  // Band rəngi
  const getBandColor = (interp) => {
    const colors = {
      'red': 'bg-red-500',
      'green': 'bg-green-500',
      'blue': 'bg-blue-500',
      'gray': 'bg-gray-500',
      'alpha': 'bg-purple-500'
    }
    return colors[interp?.toLowerCase()] || 'bg-mm-surface-500'
  }

  return (
    <div className="bg-mm-surface-700/30 rounded-lg overflow-hidden">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="w-full p-2 flex items-center gap-3 hover:bg-white/5 transition-colors"
      >
        <div className={`w-3 h-3 rounded-full ${getBandColor(colorInterpRaw)}`} />
        <span className="text-sm text-white">Band {bandNumber}</span>
        <span className="text-xs text-mm-surface-400">({colorInterp})</span>
        <div className="flex-1" />
        <span className="text-xs text-mm-surface-500">
          {min} - {max}
        </span>
        {showDetails ? (
          <ChevronDown size={14} className="text-mm-surface-400" />
        ) : (
          <ChevronRight size={14} className="text-mm-surface-400" />
        )}
      </button>
      
      {showDetails && (
        <div className="px-3 pb-3 grid grid-cols-2 gap-2 animate-slide-up border-t border-white/5 pt-2">
          <div className="text-xs">
            <span className="text-mm-surface-500">Min:</span>
            <span className="text-white ml-2">{min}</span>
          </div>
          <div className="text-xs">
            <span className="text-mm-surface-500">Max:</span>
            <span className="text-white ml-2">{max}</span>
          </div>
          <div className="text-xs">
            <span className="text-mm-surface-500">Orta:</span>
            <span className="text-white ml-2">{mean}</span>
          </div>
          <div className="text-xs">
            <span className="text-mm-surface-500">Std Dev:</span>
            <span className="text-white ml-2">{stdDev}</span>
          </div>
          <div className="text-xs">
            <span className="text-mm-surface-500">P2:</span>
            <span className="text-mm-primary-400 ml-2">{percentile2}</span>
          </div>
          <div className="text-xs">
            <span className="text-mm-surface-500">P98:</span>
            <span className="text-mm-primary-400 ml-2">{percentile98}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default CogMetadataPanel