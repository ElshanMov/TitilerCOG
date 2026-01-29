import axios from 'axios'

// Base URLs - production-da environment variables olacaq
const API_BASE = import.meta.env.VITE_API_BASE || ''
const TITILER_URL = `${API_BASE}/titiler`
const STAC_URL = `${API_BASE}/stac`

// MinIO URLs - browser üçün localhost, TiTiler üçün docker network adı
const MINIO_PUBLIC_URL = import.meta.env.VITE_MINIO_URL || 'http://localhost:9000'
const MINIO_INTERNAL_URL = 'http://minio:9000' // Docker network üçün

// Axios instance
const api = axios.create({
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// =============================================================================
// TiTiler Service
// =============================================================================
export const titilerService = {
  // Get COG info
  async getInfo(cogUrl) {
    const encodedUrl = encodeURIComponent(cogUrl)
    const response = await api.get(`${TITILER_URL}/cog/info?url=${encodedUrl}`)
    return response.data
  },

  // Get COG statistics
  async getStatistics(cogUrl) {
    const encodedUrl = encodeURIComponent(cogUrl)
    const response = await api.get(`${TITILER_URL}/cog/statistics?url=${encodedUrl}`)
    return response.data
  },

  // Get COG bounds
  async getBounds(cogUrl) {
    const encodedUrl = encodeURIComponent(cogUrl)
    const response = await api.get(`${TITILER_URL}/cog/bounds?url=${encodedUrl}`)
    return response.data
  },

  // Get tile URL template
  getTileUrl(cogUrl, options = {}) {
    const {
      tileMatrixSetId = 'WebMercatorQuad',
      scale = 1,
      format = 'png',
      rescale,
      colormap,
      bidx,
      nodata,
      expression,
      returnMask = false
    } = options

    const encodedUrl = encodeURIComponent(cogUrl)
    let url = `${TITILER_URL}/cog/tiles/${tileMatrixSetId}/{z}/{x}/{y}@${scale}x.${format}?url=${encodedUrl}`

    // rescale - array və ya string ola bilər
    if (rescale) {
      if (Array.isArray(rescale)) {
        // Hər band üçün ayrı rescale: rescale=0,520&rescale=0,592&rescale=0,619
        rescale.forEach(r => {
          url += `&rescale=${r}`
        })
      } else {
        url += `&rescale=${rescale}`
      }
    }
    if (colormap) url += `&colormap_name=${colormap}`
    // bidx parametri hər band üçün ayrı olmalıdır: bidx=1&bidx=2&bidx=3
    if (bidx) {
      const bands = bidx.split(',')
      bands.forEach(b => {
        url += `&bidx=${b.trim()}`
      })
    }
    if (nodata !== undefined) url += `&nodata=${nodata}`
    if (expression) url += `&expression=${encodeURIComponent(expression)}`
    if (returnMask) url += `&return_mask=true`

    return url
  },

  // Get preview image
  getPreviewUrl(cogUrl, options = {}) {
    const {
      width = 512,
      height = 512,
      format = 'png',
      rescale,
      colormap,
      bidx
    } = options

    const encodedUrl = encodeURIComponent(cogUrl)
    let url = `${TITILER_URL}/cog/preview.${format}?url=${encodedUrl}&width=${width}&height=${height}`

    if (rescale) url += `&rescale=${rescale}`
    if (colormap) url += `&colormap_name=${colormap}`
    // bidx parametri hər band üçün ayrı olmalıdır
    if (bidx) {
      const bands = bidx.split(',')
      bands.forEach(b => {
        url += `&bidx=${b.trim()}`
      })
    }

    return url
  },

  // Get available colormaps
  async getColormaps() {
    const response = await api.get(`${TITILER_URL}/cog/colorMaps`)
    return response.data
  },

  // Get point value
  async getPointValue(cogUrl, lng, lat) {
    const encodedUrl = encodeURIComponent(cogUrl)
    const response = await api.get(`${TITILER_URL}/cog/point/${lng},${lat}?url=${encodedUrl}`)
    return response.data
  }
}

// =============================================================================
// STAC Service
// =============================================================================
export const stacService = {
  // Get root catalog
  async getCatalog() {
    const response = await api.get(`${STAC_URL}/`)
    return response.data
  },

  // List collections
  async getCollections() {
    const response = await api.get(`${STAC_URL}/collections`)
    return response.data
  },

  // Get single collection
  async getCollection(collectionId) {
    const response = await api.get(`${STAC_URL}/collections/${collectionId}`)
    return response.data
  },

  // Get items in collection
  async getItems(collectionId, params = {}) {
    const { limit = 100, bbox, datetime, ...rest } = params
    const queryParams = new URLSearchParams({ limit, ...rest })
    
    if (bbox) queryParams.set('bbox', bbox.join(','))
    if (datetime) queryParams.set('datetime', datetime)

    const response = await api.get(
      `${STAC_URL}/collections/${collectionId}/items?${queryParams}`
    )
    return response.data
  },

  // Get single item
  async getItem(collectionId, itemId) {
    const response = await api.get(
      `${STAC_URL}/collections/${collectionId}/items/${itemId}`
    )
    return response.data
  },

  // Search items
  async search(params = {}) {
    const response = await api.post(`${STAC_URL}/search`, params)
    return response.data
  },

  // Create collection
  async createCollection(collection) {
    const response = await api.post(`${STAC_URL}/collections`, collection)
    return response.data
  },

  // Add item to collection
  async addItem(collectionId, item) {
    const response = await api.post(
      `${STAC_URL}/collections/${collectionId}/items`,
      item
    )
    return response.data
  }
}

// =============================================================================
// MinIO Service (COG asset management)
// =============================================================================
export const minioService = {
  // Get public URL for COG (browser-dən birbaşa giriş üçün)
  getCogUrl(bucket, key) {
    return `${MINIO_PUBLIC_URL}/${bucket}/${key}`
  },

  // Get internal URL for TiTiler (Docker network üçün)
  getTiTilerCogUrl(bucket, key) {
    return `${MINIO_INTERNAL_URL}/${bucket}/${key}`
  },

  // Get S3-style URL for TiTiler
  getS3Url(bucket, key) {
    return `s3://${bucket}/${key}`
  },

  // List objects in bucket (server-side proxy lazımdır)
  async listObjects(bucket, prefix = '') {
    // Bu endpoint backend-də implement olunmalıdır
    const response = await api.get(`/api/minio/list`, {
      params: { bucket, prefix }
    })
    return response.data
  }
}

// =============================================================================
// COG Utilities
// =============================================================================
export const cogUtils = {
  // Build Leaflet TileLayer URL
  buildTileLayerUrl(cogUrl, options = {}) {
    return titilerService.getTileUrl(cogUrl, options)
  },

  // Parse COG bounds to Leaflet bounds
  parseBounds(bounds) {
    if (!bounds || !bounds.bounds) return null
    const [minX, minY, maxX, maxY] = bounds.bounds
    return [[minY, minX], [maxY, maxX]]
  },

  // Calculate optimal rescale from statistics
  // Hər band üçün ayrı rescale hesablayır
  calculateRescale(stats, bandCount = 3) {
    if (!stats) return null
    
    // TiTiler statistics formatı: { "b1": {...}, "b2": {...} } və ya { "1": {...} }
    const keys = Object.keys(stats)
    if (keys.length === 0) return null

    // RGB üçün ilk 3 bandın rescale-ini hesabla
    const rescaleValues = []
    
    for (let i = 0; i < Math.min(bandCount, keys.length); i++) {
      const bandKey = keys[i]
      const bandStats = stats[bandKey]
      
      if (!bandStats) {
        rescaleValues.push('0,255')
        continue
      }

      const { min, max, percentile_2, percentile_98 } = bandStats
      
      // 2%-98% percentile istifadə et (daha yaxşı contrast)
      const low = percentile_2 ?? min ?? 0
      const high = percentile_98 ?? max ?? 255
      
      // Əgər eyni dəyərdirsə, default istifadə et
      if (low === high) {
        rescaleValues.push('0,255')
      } else {
        rescaleValues.push(`${Math.floor(low)},${Math.ceil(high)}`)
      }
    }
    
    return rescaleValues
  },

  // Determine best colormap for data type
  suggestColormap(info) {
    if (!info) return null

    const { dtype, band_descriptions, count } = info
    
    // RGB və ya RGBA (3-4 band) - colormap lazım deyil
    if (count >= 3) return null

    // DEM/elevation data
    if (band_descriptions?.some(b => 
      b?.[1]?.toLowerCase().includes('elevation') || 
      b?.[1]?.toLowerCase().includes('dem')
    )) {
      return 'terrain'
    }

    // Single band
    if (count === 1) {
      if (dtype?.includes('float')) return 'viridis'
      return 'gray' // grayscale
    }

    return null
  },

  // Get band indexes for RGB display
  getBandIndexes(info) {
    if (!info) return null
    
    const { count, colorinterp } = info
    
    // 3+ band varsa, RGB üçün ilk 3 bandı istifadə et
    if (count >= 3) {
      // Colorinterp-ə görə düzgün bandları tap
      if (colorinterp) {
        const redIdx = colorinterp.findIndex(c => c === 'red') + 1
        const greenIdx = colorinterp.findIndex(c => c === 'green') + 1
        const blueIdx = colorinterp.findIndex(c => c === 'blue') + 1
        
        if (redIdx && greenIdx && blueIdx) {
          return `${redIdx},${greenIdx},${blueIdx}`
        }
      }
      // Default: ilk 3 band
      return '1,2,3'
    }
    
    return null
  }
}

// =============================================================================
// STAC Item to Layer converter
// =============================================================================
export const stacToLayer = (item) => {
  if (!item) return null

  // Find COG asset
  const cogAsset = Object.entries(item.assets || {}).find(([key, asset]) => 
    asset.type?.includes('geotiff') || 
    asset.type?.includes('cog') ||
    key === 'visual' ||
    key === 'data'
  )

  if (!cogAsset) return null

  const [assetKey, asset] = cogAsset
  const cogUrl = asset.href

  return {
    id: item.id,
    name: item.properties?.title || item.id,
    type: 'cog',
    cogUrl,
    bounds: item.bbox ? [
      [item.bbox[1], item.bbox[0]],
      [item.bbox[3], item.bbox[2]]
    ] : null,
    stacItem: item,
    assetKey,
    opacity: 1,
    visible: true
  }
}
