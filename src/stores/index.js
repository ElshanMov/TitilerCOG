import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Map Store - xəritə vəziyyəti
export const useMapStore = create(
  persist(
    (set, get) => ({
      // Map view state
      center: [40.4093, 49.8671], // Bakı
      zoom: 12,
      bounds: null,
      
      // Active layers
      layers: [],
      activeLayerIds: [],
      
      // Base layer
      baseLayer: 'dark',
      
      // UI state
      sidebarOpen: true,
      layerPanelOpen: true,
      infoPanelOpen: false,
      selectedFeature: null,
      
      // Loading states
      isLoading: false,
      loadingLayers: [],
      
      // Actions
      setCenter: (center) => set({ center }),
      setZoom: (zoom) => set({ zoom }),
      setBounds: (bounds) => set({ bounds }),
      setView: (center, zoom) => set({ center, zoom }),
      
      // Layer management
      addLayer: (layer) => set((state) => ({
        layers: [...state.layers.filter(l => l.id !== layer.id), layer],
        activeLayerIds: [...new Set([...state.activeLayerIds, layer.id])]
      })),
      
      removeLayer: (layerId) => set((state) => ({
        layers: state.layers.filter(l => l.id !== layerId),
        activeLayerIds: state.activeLayerIds.filter(id => id !== layerId)
      })),
      
      toggleLayer: (layerId) => set((state) => ({
        activeLayerIds: state.activeLayerIds.includes(layerId)
          ? state.activeLayerIds.filter(id => id !== layerId)
          : [...state.activeLayerIds, layerId]
      })),
      
      updateLayerOpacity: (layerId, opacity) => set((state) => ({
        layers: state.layers.map(l => 
          l.id === layerId ? { ...l, opacity } : l
        )
      })),
      
      reorderLayers: (newOrder) => set({ activeLayerIds: newOrder }),
      
      setBaseLayer: (baseLayer) => set({ baseLayer }),
      
      // UI actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      toggleLayerPanel: () => set((state) => ({ layerPanelOpen: !state.layerPanelOpen })),
      toggleInfoPanel: () => set((state) => ({ infoPanelOpen: !state.infoPanelOpen })),
      setSelectedFeature: (feature) => set({ selectedFeature: feature, infoPanelOpen: !!feature }),
      
      // Loading
      setLoading: (isLoading) => set({ isLoading }),
      addLoadingLayer: (layerId) => set((state) => ({
        loadingLayers: [...state.loadingLayers, layerId]
      })),
      removeLoadingLayer: (layerId) => set((state) => ({
        loadingLayers: state.loadingLayers.filter(id => id !== layerId)
      })),
      
      // Get active layers
      getActiveLayers: () => {
        const state = get()
        return state.layers.filter(l => state.activeLayerIds.includes(l.id))
      }
    }),
    {
      name: 'milli-mekan-map',
      partialize: (state) => ({
        center: state.center,
        zoom: state.zoom,
        baseLayer: state.baseLayer,
        activeLayerIds: state.activeLayerIds
      })
    }
  )
)

// STAC Store - STAC catalog state
export const useStacStore = create((set, get) => ({
  // Collections
  collections: [],
  selectedCollection: null,
  
  // Items
  items: [],
  selectedItem: null,
  
  // Search
  searchBbox: null,
  searchDateRange: null,
  searchQuery: '',
  
  // Loading
  isLoading: false,
  error: null,
  
  // Actions
  setCollections: (collections) => set({ collections }),
  selectCollection: (collection) => set({ selectedCollection: collection }),
  
  setItems: (items) => set({ items }),
  selectItem: (item) => set({ selectedItem: item }),
  
  setSearchBbox: (bbox) => set({ searchBbox: bbox }),
  setSearchDateRange: (range) => set({ searchDateRange: range }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  clearSearch: () => set({
    searchBbox: null,
    searchDateRange: null,
    searchQuery: '',
    items: []
  })
}))

// COG Store - COG asset management
export const useCogStore = create((set, get) => ({
  // Assets
  assets: [],
  selectedAsset: null,
  
  // Tile info
  tileInfo: {},
  statistics: {},
  
  // Actions
  setAssets: (assets) => set({ assets }),
  addAsset: (asset) => set((state) => ({
    assets: [...state.assets.filter(a => a.id !== asset.id), asset]
  })),
  selectAsset: (asset) => set({ selectedAsset: asset }),
  
  setTileInfo: (assetId, info) => set((state) => ({
    tileInfo: { ...state.tileInfo, [assetId]: info }
  })),
  
  setStatistics: (assetId, stats) => set((state) => ({
    statistics: { ...state.statistics, [assetId]: stats }
  })),
  
  // Get COG URL for TiTiler
  getCogUrl: (asset) => {
    if (!asset) return null
    // MinIO URL format for TiTiler
    return `s3://${asset.bucket}/${asset.key}`
  }
}))
