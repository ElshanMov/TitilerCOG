import { 
  Menu, 
  Plus, 
  Search, 
  Layers, 
  Settings,
  MapPin,
  Globe
} from 'lucide-react'
import { useMapStore } from '../../stores'

export function Header({ onAddCog }) {
  const { toggleSidebar, sidebarOpen } = useMapStore()

  return (
    <header className="h-14 glass border-b border-white/10 flex items-center justify-between px-4 z-50">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title={sidebarOpen ? 'Yan paneli bağla' : 'Yan paneli aç'}
        >
          <Menu size={20} className="text-mm-surface-300" />
        </button>
        
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-mm-primary-500 to-mm-accent-500 flex items-center justify-center">
            <Globe size={18} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-white text-sm leading-tight">
              Milli Məkan
            </span>
            <span className="text-[10px] text-mm-surface-400 leading-tight">
              COG Viewer
            </span>
          </div>
        </div>
      </div>

      {/* Center - Search */}
      <div className="flex-1 max-w-xl mx-8">
        <div className="relative">
          <Search 
            size={18} 
            className="absolute left-3 top-1/2 -translate-y-1/2 text-mm-surface-400" 
          />
          <input
            type="text"
            placeholder="Layer axtar, koordinat daxil et..."
            className="w-full h-9 pl-10 pr-4 rounded-lg bg-mm-surface-800/50 border border-white/10 
                       text-sm text-white placeholder-mm-surface-500
                       focus:outline-none focus:border-mm-primary-500/50 focus:ring-1 focus:ring-mm-primary-500/30
                       transition-all"
          />
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2">
        <button
          onClick={onAddCog}
          className="flex items-center gap-2 px-3 py-2 bg-mm-primary-500 hover:bg-mm-primary-600 
                     rounded-lg text-white text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">COG Əlavə Et</span>
        </button>

        <button
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title="Ayarlar"
        >
          <Settings size={20} className="text-mm-surface-300" />
        </button>
      </div>
    </header>
  )
}
