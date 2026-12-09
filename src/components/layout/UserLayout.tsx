import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Map, Home, FileText, Bell, User, Menu, X, AlertTriangle, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const navItems = [
  { label: 'Home', icon: Home, path: '/dashboard' },
  { label: 'Map', icon: Map, path: '/map' },
  { label: 'My Reports', icon: FileText, path: '/my-reports' },
  { label: 'Announcements', icon: Bell, path: '/announcements' },
  { label: 'Profile', icon: User, path: '/profile' },
]

export function UserLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { profile, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#F5F8FA]">
      <header className="bg-[#123047] text-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm">EvacReady Mati</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-6">
            {navItems.map(item => {
              const active = location.pathname === item.path
              return (
                <Link key={item.path} to={item.path} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${active ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex-1" />
          <span className="hidden md:block text-white/70 text-sm">{profile?.full_name}</span>
          <button onClick={handleSignOut} className="hidden md:flex items-center gap-2 text-white/70 hover:text-white text-sm">
            <LogOut className="w-4 h-4" />
          </button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-white/10">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-3">
            {navItems.map(item => (
              <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 py-2.5 text-white/80 hover:text-white text-sm">
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
            <button onClick={handleSignOut} className="flex items-center gap-3 py-2.5 text-white/80 hover:text-white text-sm w-full">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  )
}
