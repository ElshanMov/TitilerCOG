import { useState, useEffect } from 'react'
import { MapContainer } from './components/Map/MapContainer'
import { Sidebar } from './components/Sidebar/Sidebar'
import { Header } from './components/Header/Header'
import { InfoPanel } from './components/Panels/InfoPanel'
import { AddCogModal } from './components/Modals/AddCogModal'
import { useMapStore } from './stores'
import { useStacCollections } from './hooks'

function App() {
  const [showAddCog, setShowAddCog] = useState(false)
  const { sidebarOpen, infoPanelOpen } = useMapStore()
  
  // Load STAC collections on startup
  const { isLoading: collectionsLoading } = useStacCollections()

  return (
    <div className="h-screen w-screen flex flex-col bg-mm-surface-950 overflow-hidden">
      {/* Header */}
      <Header onAddCog={() => setShowAddCog(true)} />
      
      {/* Main content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left sidebar */}
        {sidebarOpen && (
          <Sidebar />
        )}
        
        {/* Map container */}
        <div className="flex-1 relative">
          <MapContainer />
        </div>
        
        {/* Right info panel */}
        {infoPanelOpen && (
          <InfoPanel />
        )}
      </div>
      
      {/* Modals */}
      {showAddCog && (
        <AddCogModal onClose={() => setShowAddCog(false)} />
      )}
      
      {/* Loading overlay */}
      {collectionsLoading && (
        <div className="absolute inset-0 bg-mm-surface-950/80 flex items-center justify-center z-50">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-mm-primary-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-mm-surface-300">Yüklənir...</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
