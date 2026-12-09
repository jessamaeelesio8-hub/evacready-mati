import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Map, Building2, Store, AlertTriangle,
  Package, FileText, Megaphone, Users, BarChart3,
  ChevronLeft, ChevronRight, LogOut, Settings, Menu, MapPin
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Map', icon: Map, path: '/admin/map' },
  { label: 'Evacuation Centers', icon: Building2, path: '/admin/centers' },
  { label: 'Stores & Water', icon: Store, path: '/admin/stores' },
  { label: 'Disaster Events', icon: AlertTriangle, path: '/admin/events' },
  { label: 'Affected Areas', icon: MapPin, path: '/admin/affected-areas' },
  { label: 'Relief Inventory', icon: Package, path: '/admin/inventory' },
  { label: 'Community Reports', icon: FileText, path: '/admin/reports' },
  { label: 'Announcements', icon: Megaphone, path: '/admin/announcements' },
  { label: 'Barangays', icon: MapPin, path: '/admin/barangays' },
  { label: 'Supply Items', icon: Package, path: '/admin/supplies' },
  { label: 'Users', icon: Users, path: '/admin/users' },
  { label: 'Activity Logs', icon: BarChart3, path: '/admin/logs' },
]

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div>
              <p className="text-white font-bold text-sm leading-tight">EvacReady</p>
              <p className="text-white/60 text-xs">Mati City Admin</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 p-3 overflow-y-auto">
        {navItems.map(item => {
          const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 transition-colors text-sm ${active ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <Link to="/admin/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-white/10 hover:text-white text-sm mb-1">
          <Settings className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
        <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-white/70 hover:bg-white/10 hover:text-white text-sm">
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
        {!collapsed && (
          <div className="mt-3 px-3 py-2 bg-white/10 rounded-lg">
            <p className="text-white text-xs font-medium truncate">{profile?.full_name || 'Admin'}</p>
            <p className="text-white/60 text-xs truncate">{profile?.email}</p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-[#F5F8FA] overflow-hidden">
      <aside className={`hidden lg:flex flex-col bg-[#123047] transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'} flex-shrink-0 relative`}>
        <SidebarContent />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 bg-[#123047] text-white/70 hover:text-white p-1 rounded-full border border-white/20 z-10"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-[#123047]">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-4">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">Admin Panel</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
