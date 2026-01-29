import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { titilerService, stacService, cogUtils } from '../services/api'
import { useMapStore, useCogStore, useStacStore } from '../stores'

// =============================================================================
// COG Hooks
// =============================================================================

// Get COG info
export function useCogInfo(cogUrl, enabled = true) {
  return useQuery({
    queryKey: ['cog-info', cogUrl],
    queryFn: () => titilerService.getInfo(cogUrl),
    enabled: !!cogUrl && enabled,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Get COG statistics
export function useCogStatistics(cogUrl, enabled = true) {
  return useQuery({
    queryKey: ['cog-stats', cogUrl],
    queryFn: () => titilerService.getStatistics(cogUrl),
    enabled: !!cogUrl && enabled,
    staleTime: 10 * 60 * 1000,
  })
}

// Get COG bounds
export function useCogBounds(cogUrl, enabled = true) {
  return useQuery({
    queryKey: ['cog-bounds', cogUrl],
    queryFn: () => titilerService.getBounds(cogUrl),
    enabled: !!cogUrl && enabled,
    staleTime: 10 * 60 * 1000,
  })
}

// Combined COG data hook
export function useCogData(cogUrl) {
  const info = useCogInfo(cogUrl)
  const stats = useCogStatistics(cogUrl)
  const bounds = useCogBounds(cogUrl)

  const isLoading = info.isLoading || stats.isLoading || bounds.isLoading
  const error = info.error || stats.error || bounds.error

  // Calculate optimal rendering params
  const renderParams = useCallback(() => {
    if (!stats.data) return {}
    
    const rescale = cogUtils.calculateRescale(stats.data)
    const colormap = cogUtils.suggestColormap(info.data)
    
    return { rescale, colormap }
  }, [stats.data, info.data])

  return {
    info: info.data,
    statistics: stats.data,
    bounds: bounds.data,
    renderParams: renderParams(),
    isLoading,
    error,
    refetch: () => {
      info.refetch()
      stats.refetch()
      bounds.refetch()
    }
  }
}

// Get available colormaps
export function useColormaps() {
  return useQuery({
    queryKey: ['colormaps'],
    queryFn: () => titilerService.getColormaps(),
    staleTime: Infinity,
  })
}

// Point value query
export function usePointValue(cogUrl, coordinates) {
  const [lng, lat] = coordinates || [null, null]
  
  return useQuery({
    queryKey: ['point-value', cogUrl, lng, lat],
    queryFn: () => titilerService.getPointValue(cogUrl, lng, lat),
    enabled: !!cogUrl && lng !== null && lat !== null,
    staleTime: 0, // Always fresh
  })
}

// =============================================================================
// STAC Hooks
// =============================================================================

// Get all collections
export function useStacCollections() {
  const setCollections = useStacStore(state => state.setCollections)
  
  const query = useQuery({
    queryKey: ['stac-collections'],
    queryFn: () => stacService.getCollections(),
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (query.data?.collections) {
      setCollections(query.data.collections)
    }
  }, [query.data, setCollections])

  return query
}

// Get single collection
export function useStacCollection(collectionId) {
  return useQuery({
    queryKey: ['stac-collection', collectionId],
    queryFn: () => stacService.getCollection(collectionId),
    enabled: !!collectionId,
    staleTime: 5 * 60 * 1000,
  })
}

// Get items in collection
export function useStacItems(collectionId, params = {}) {
  const setItems = useStacStore(state => state.setItems)
  
  const query = useQuery({
    queryKey: ['stac-items', collectionId, params],
    queryFn: () => stacService.getItems(collectionId, params),
    enabled: !!collectionId,
    staleTime: 2 * 60 * 1000,
  })

  useEffect(() => {
    if (query.data?.features) {
      setItems(query.data.features)
    }
  }, [query.data, setItems])

  return query
}

// Search STAC items
export function useStacSearch() {
  const queryClient = useQueryClient()
  const { searchBbox, searchDateRange, searchQuery } = useStacStore()
  const setItems = useStacStore(state => state.setItems)
  const setLoading = useStacStore(state => state.setLoading)
  const setError = useStacStore(state => state.setError)

  const mutation = useMutation({
    mutationFn: (params) => stacService.search(params),
    onMutate: () => setLoading(true),
    onSuccess: (data) => {
      setItems(data.features || [])
      setLoading(false)
    },
    onError: (error) => {
      setError(error.message)
      setLoading(false)
    }
  })

  const search = useCallback((additionalParams = {}) => {
    const params = {
      limit: 100,
      ...additionalParams
    }

    if (searchBbox) params.bbox = searchBbox
    if (searchDateRange) params.datetime = searchDateRange
    if (searchQuery) params.query = searchQuery

    mutation.mutate(params)
  }, [searchBbox, searchDateRange, searchQuery, mutation])

  return {
    search,
    isLoading: mutation.isPending,
    error: mutation.error,
    data: mutation.data
  }
}

// =============================================================================
// Layer Management Hooks
// =============================================================================

// Add COG layer to map
export function useAddCogLayer() {
  const addLayer = useMapStore(state => state.addLayer)
  const addLoadingLayer = useMapStore(state => state.addLoadingLayer)
  const removeLoadingLayer = useMapStore(state => state.removeLoadingLayer)
  const queryClient = useQueryClient()

  return useCallback(async (cogUrl, options = {}) => {
    const layerId = options.id || `cog-${Date.now()}`
    
    addLoadingLayer(layerId)
    
    try {
      // Fetch COG metadata
      const [info, bounds] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: ['cog-info', cogUrl],
          queryFn: () => titilerService.getInfo(cogUrl)
        }),
        queryClient.fetchQuery({
          queryKey: ['cog-bounds', cogUrl],
          queryFn: () => titilerService.getBounds(cogUrl)
        })
      ])

      // Get statistics for rescale (optional, may fail for some COGs)
      let stats = null
      let rescale = null
      try {
        stats = await queryClient.fetchQuery({
          queryKey: ['cog-stats', cogUrl],
          queryFn: () => titilerService.getStatistics(cogUrl)
        })
        const bandCount = info.count >= 3 ? 3 : info.count
        rescale = cogUtils.calculateRescale(stats, bandCount)
      } catch (e) {
        console.warn('Could not get statistics, using default rescale')
        rescale = ['0,255']  // Array formatında default
      }

      // RGB images üçün colormap istifadə etmə
      const colormap = info.count >= 3 ? null : (options.colormap || cogUtils.suggestColormap(info))
      
      // RGB üçün band indexes
      const bidx = cogUtils.getBandIndexes(info)

      const layer = {
        id: layerId,
        type: 'cog',
        name: options.name || `COG Layer`,
        cogUrl,
        tileUrl: titilerService.getTileUrl(cogUrl, {
          rescale,
          colormap,
          bidx,
          ...options.tileOptions
        }),
        bounds: cogUtils.parseBounds(bounds),
        info,
        statistics: stats,
        opacity: options.opacity ?? 1,
        visible: true,
        rescale,
        colormap,
        bidx,
        minZoom: 0,
        maxZoom: info.maxzoom
      }

      addLayer(layer)
      removeLoadingLayer(layerId)
      
      return layer
    } catch (error) {
      removeLoadingLayer(layerId)
      throw error
    }
  }, [addLayer, addLoadingLayer, removeLoadingLayer, queryClient])
}

// =============================================================================
// Map Interaction Hooks
// =============================================================================

// Track map view changes
export function useMapView() {
  const { center, zoom, setView } = useMapStore()
  
  const onViewChange = useCallback((newCenter, newZoom) => {
    setView(newCenter, newZoom)
  }, [setView])

  return {
    center,
    zoom,
    onViewChange
  }
}

// Track mouse position and get pixel values
export function usePixelInspector(cogUrl) {
  const [position, setPosition] = useState(null)
  const { data: pointValue, isLoading } = usePointValue(cogUrl, position)

  const onMouseMove = useCallback((latlng) => {
    setPosition([latlng.lng, latlng.lat])
  }, [])

  const onMouseLeave = useCallback(() => {
    setPosition(null)
  }, [])

  return {
    position,
    value: pointValue,
    isLoading,
    onMouseMove,
    onMouseLeave
  }
}

// Bbox selection for STAC search
export function useBboxSelection() {
  const setSearchBbox = useStacStore(state => state.setSearchBbox)
  const searchBbox = useStacStore(state => state.searchBbox)
  const [isSelecting, setIsSelecting] = useState(false)

  const startSelection = useCallback(() => {
    setIsSelecting(true)
  }, [])

  const endSelection = useCallback((bounds) => {
    if (bounds) {
      const bbox = [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth()
      ]
      setSearchBbox(bbox)
    }
    setIsSelecting(false)
  }, [setSearchBbox])

  const clearSelection = useCallback(() => {
    setSearchBbox(null)
    setIsSelecting(false)
  }, [setSearchBbox])

  return {
    bbox: searchBbox,
    isSelecting,
    startSelection,
    endSelection,
    clearSelection
  }
}
