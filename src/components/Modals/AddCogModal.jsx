import { useState } from 'react'
import { X, Upload, Link, Loader2, CheckCircle, AlertCircle, Image } from 'lucide-react'
import { useAddCogLayer, useCogData } from '../../hooks'
import { minioService, titilerService } from '../../services/api'
import clsx from 'clsx'

export function AddCogModal({ onClose }) {
  const [mode, setMode] = useState('url') // 'url' or 'minio'
  const [cogUrl, setCogUrl] = useState('')
  const [minioBucket, setMinioBucket] = useState('cog-data')
  const [minioKey, setMinioKey] = useState('')
  const [layerName, setLayerName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [previewData, setPreviewData] = useState(null)

  const addCogLayer = useAddCogLayer()

  // Construct full URL based on mode
  // TiTiler üçün Docker internal URL lazımdır
  const getTiTilerUrl = () => {
    if (mode === 'url') {
      return cogUrl
    }
    // MinIO üçün Docker network URL istifadə et
    return minioService.getTiTilerCogUrl(minioBucket, minioKey)
  }

  // Validate and preview COG
  const handlePreview = async () => {
    setIsLoading(true)
    setError(null)
    setPreviewData(null)

    try {
      const url = getTiTilerUrl()
      if (!url) {
        throw new Error('URL daxil edin')
      }

      // Get COG info from TiTiler
      const info = await titilerService.getInfo(url)
      const bounds = await titilerService.getBounds(url)
      
      // 3+ band varsa RGB üçün ilk 3 bandı istifadə et
      const bidx = info.count >= 3 ? '1,2,3' : '1'
      
      setPreviewData({
        url,
        info,
        bounds,
        bidx,
        previewUrl: titilerService.getPreviewUrl(url, {
          width: 256,
          height: 256,
          bidx,
          rescale: '0,255'
        })
      })
    } catch (err) {
      setError(err.message || 'COG yüklənə bilmədi')
    } finally {
      setIsLoading(false)
    }
  }

  // Add layer to map
  const handleAddLayer = async () => {
    if (!previewData) return

    setIsLoading(true)
    try {
      await addCogLayer(previewData.url, {
        name: layerName || `COG Layer ${Date.now()}`,
        fitOnAdd: true
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Layer əlavə edilə bilmədi')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative glass rounded-2xl w-full max-w-lg overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white">COG Əlavə Et</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} className="text-mm-surface-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Mode tabs */}
          <div className="flex gap-2 p-1 bg-mm-surface-800/50 rounded-lg">
            <button
              onClick={() => setMode('url')}
              className={clsx(
                'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors',
                mode === 'url'
                  ? 'bg-mm-primary-500 text-white'
                  : 'text-mm-surface-400 hover:text-white'
              )}
            >
              <Link size={14} className="inline mr-2" />
              URL
            </button>
            <button
              onClick={() => setMode('minio')}
              className={clsx(
                'flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors',
                mode === 'minio'
                  ? 'bg-mm-primary-500 text-white'
                  : 'text-mm-surface-400 hover:text-white'
              )}
            >
              <Upload size={14} className="inline mr-2" />
              MinIO
            </button>
          </div>

          {/* URL input */}
          {mode === 'url' && (
            <div>
              <label className="block text-sm text-mm-surface-300 mb-1.5">
                COG URL
              </label>
              <input
                type="url"
                value={cogUrl}
                onChange={(e) => setCogUrl(e.target.value)}
                placeholder="https://... və ya s3://..."
                className="w-full px-3 py-2 bg-mm-surface-800/50 border border-white/10 rounded-lg
                           text-white placeholder-mm-surface-500 text-sm
                           focus:outline-none focus:border-mm-primary-500/50 focus:ring-1 focus:ring-mm-primary-500/30"
              />
              <p className="mt-1 text-xs text-mm-surface-500">
                HTTP(S) və ya S3 URL dəstəklənir
              </p>
            </div>
          )}

          {/* MinIO inputs */}
          {mode === 'minio' && (
            <>
              <div>
                <label className="block text-sm text-mm-surface-300 mb-1.5">
                  Bucket
                </label>
                <input
                  type="text"
                  value={minioBucket}
                  onChange={(e) => setMinioBucket(e.target.value)}
                  placeholder="cog-data"
                  className="w-full px-3 py-2 bg-mm-surface-800/50 border border-white/10 rounded-lg
                             text-white placeholder-mm-surface-500 text-sm
                             focus:outline-none focus:border-mm-primary-500/50 focus:ring-1 focus:ring-mm-primary-500/30"
                />
              </div>
              <div>
                <label className="block text-sm text-mm-surface-300 mb-1.5">
                  Object Key
                </label>
                <input
                  type="text"
                  value={minioKey}
                  onChange={(e) => setMinioKey(e.target.value)}
                  placeholder="path/to/file.tif"
                  className="w-full px-3 py-2 bg-mm-surface-800/50 border border-white/10 rounded-lg
                             text-white placeholder-mm-surface-500 text-sm
                             focus:outline-none focus:border-mm-primary-500/50 focus:ring-1 focus:ring-mm-primary-500/30"
                />
              </div>
            </>
          )}

          {/* Layer name */}
          <div>
            <label className="block text-sm text-mm-surface-300 mb-1.5">
              Layer Adı (ixtiyari)
            </label>
            <input
              type="text"
              value={layerName}
              onChange={(e) => setLayerName(e.target.value)}
              placeholder="Məsələn: Bakı Ortofoto 2024"
              className="w-full px-3 py-2 bg-mm-surface-800/50 border border-white/10 rounded-lg
                         text-white placeholder-mm-surface-500 text-sm
                         focus:outline-none focus:border-mm-primary-500/50 focus:ring-1 focus:ring-mm-primary-500/30"
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <span className="text-sm text-red-300">{error}</span>
            </div>
          )}

          {/* Preview */}
          {previewData && (
            <div className="bg-mm-surface-800/30 rounded-lg p-3 space-y-3">
              <div className="flex items-start gap-3">
                {/* Preview image */}
                <div className="w-20 h-20 rounded-lg bg-mm-surface-900 overflow-hidden shrink-0">
                  <img
                    src={previewData.previewUrl}
                    alt="COG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none'
                    }}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle size={14} className="text-green-400" />
                    <span className="text-sm text-green-400">COG təsdiqləndi</span>
                  </div>
                  <div className="text-xs text-mm-surface-400 space-y-0.5">
                    <p>Ölçü: {previewData.info?.width} x {previewData.info?.height}</p>
                    <p>Bandlar: {previewData.info?.count}</p>
                    <p>CRS: {previewData.info?.crs || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 flex gap-3">
          <button
            onClick={handlePreview}
            disabled={isLoading || (!cogUrl && mode === 'url') || (!minioKey && mode === 'minio')}
            className={clsx(
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
              'bg-mm-surface-700 text-white hover:bg-mm-surface-600',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isLoading && !previewData ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Image size={16} />
            )}
            Ön Baxış
          </button>

          <button
            onClick={handleAddLayer}
            disabled={isLoading || !previewData}
            className={clsx(
              'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2',
              'bg-mm-primary-500 text-white hover:bg-mm-primary-600',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isLoading && previewData ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Upload size={16} />
            )}
            Xəritəyə Əlavə Et
          </button>
        </div>
      </div>
    </div>
  )
}
