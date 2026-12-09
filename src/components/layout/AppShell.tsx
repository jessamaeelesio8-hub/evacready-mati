import { useMemo, useRef, useState, useEffect, type ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, LogOut, Menu, X, Building2, ShoppingCart, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useMapData } from '../../hooks/useMapData';
import { BrandLogo, SetupNotice } from '../common/Common';
import { ADMIN_NAV, USER_NAV, getBottomNav } from '../navigation/navConfig';
import type { Role } from '../../types/models';
import { cn } from '../../utils/format';

export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLFormElement>(null);
  const { centers, stores, areas } = useMapData(false);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: { id: string; label: string; sub: string; kind: 'center' | 'store' | 'area' }[] = [];
    for (const c of centers) {
      if (`${c.name} ${c.address} ${c.barangay?.name ?? ''}`.toLowerCase().includes(q)) {
        matches.push({ id: `c-${c.id}`, label: c.name, sub: `Evacuation Center · ${c.barangay?.name ?? 'Mati City'}`, kind: 'center' });
      }
    }
    for (const s of stores) {
      if (`${s.name} ${s.address} ${s.barangay?.name ?? ''}`.toLowerCase().includes(q)) {
        matches.push({ id: `s-${s.id}`, label: s.name, sub: `Food & Water · ${s.barangay?.name ?? 'Mati City'}`, kind: 'store' });
      }
    }
    for (const a of areas) {
      if (`${a.name} ${a.hazard_type} ${a.barangay?.name ?? ''}`.toLowerCase().includes(q)) {
        matches.push({ id: `a-${a.id}`, label: a.name, sub: `Affected Area · ${a.barangay?.name ?? 'Mati City'}`, kind: 'area' });
      }
    }
    return matches.slice(0, 8);
  }, [globalQuery, centers, stores, areas]);

  const items = role === 'admin' ? ADMIN_NAV : USER_NAV;
  const bottomItems = getBottomNav(role);
  const roleLabel = role === 'admin' ? 'ADMIN' : 'STANDARD USER';
  const mapPath = role === 'admin' ? '/admin/map' : '/app/map';
  const announcementsPath = role === 'admin' ? '/admin/announcements' : '/app/announcements';
  const profilePath = role === 'admin' ? '/admin/profile' : '/app/profile';

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    navigate(`${mapPath}?q=${encodeURIComponent(q)}`);
  };

  const selectSearchResult = (label: string) => {
    setGlobalQuery(label);
    setSearchOpen(false);
    navigate(`${mapPath}?q=${encodeURIComponent(label)}`);
  };

  return (
    <div className="flex min-h-[100dvh] w-full bg-bg text-ink">
      {/* Tablet & Desktop full sidebar with labels (768px+) */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:w-[224px] lg:w-[236px] shrink-0 flex-col bg-navy text-nav-text sticky top-0 h-[100dvh] overflow-y-auto"
      >
        <div className="flex flex-col gap-2 p-4 flex-1">
          {/* Brand */}
          <Link to={role === 'admin' ? '/admin' : '/app'} className="flex items-center justify-start">
            <BrandLogo dark />
          </Link>

          {/* Role indicator */}
          <div className="flex pt-0.5 pb-1">
            <span className="rounded-full bg-nav-badge px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#d7edf3]">
              {roleLabel}
            </span>
          </div>

          {/* Links */}
          <nav className="mt-1 flex flex-col gap-1">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={item.label}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-start gap-2.5 rounded-[8px] px-2.5 py-2.5 text-[12px] leading-4 transition-colors',
                    isActive
                      ? 'bg-nav-active font-semibold text-white'
                      : 'text-nav-text hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="mt-1 flex items-center justify-start gap-2.5 rounded-[8px] px-2.5 py-2.5 text-[12px] leading-4 text-nav-text hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <LogOut className="h-[17px] w-[17px] shrink-0" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </aside>

      {/* Mobile slide-over drawer (< 768px) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[1150] flex bg-navy/50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="flex h-full w-[268px] max-w-[85vw] flex-col bg-navy p-4 text-nav-text shadow-xl overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <BrandLogo dark />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-[8px] p-1.5 text-nav-text hover:bg-white/10"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 mb-2">
              <span className="rounded-full bg-nav-badge px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#d7edf3]">
                {roleLabel}
              </span>
            </div>
            <nav className="flex flex-col gap-1 flex-1">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] transition-colors',
                      isActive
                        ? 'bg-nav-active font-semibold text-white'
                        : 'text-nav-text hover:bg-white/10 hover:text-white',
                    )
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 text-[13px] text-nav-text hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <LogOut className="h-[17px] w-[17px]" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Main application column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar: Mobile shows logo + hamburger; Tablet/Desktop shows global search + notifications + identity */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 md:px-6">
          {/* Mobile brand */}
          <div className="flex items-center gap-2.5 md:hidden">
            <Link to={role === 'admin' ? '/admin' : '/app'}>
              <BrandLogo />
            </Link>
          </div>

          {/* Tablet & Desktop global search */}
          <form ref={searchBoxRef} onSubmit={handleGlobalSearch} className="hidden md:flex items-center w-full max-w-[360px] relative">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted" />
            <input
              type="search"
              value={globalQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setGlobalQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search centers, resources or areas…"
              className="w-full rounded-[8px] border border-line bg-surface py-2 pl-9 pr-3 text-[12px] text-ink placeholder:text-muted focus:border-deep-blue focus:outline-none"
            />
            {searchOpen && globalQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-[10px] border border-line bg-surface shadow-[var(--shadow-pop)]">
                {searchResults.length === 0 ? (
                  <p className="px-3.5 py-3 text-[12px] text-muted">No matching centers, stores, or affected areas.</p>
                ) : (
                  <ul className="max-h-72 divide-y divide-line overflow-y-auto">
                    {searchResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => selectSearchResult(item.label)}
                          className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-bg cursor-pointer"
                        >
                          {item.kind === 'center' ? (
                            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          ) : item.kind === 'store' ? (
                            <ShoppingCart className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                          ) : (
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-emergency" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-ink">{item.label}</p>
                            <p className="truncate text-[11px] text-muted">{item.sub}</p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </form>

          {/* Right tools */}
          <div className="flex items-center gap-2.5">
            <Link
              to={announcementsPath}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink hover:bg-bg"
              aria-label="Announcements and notifications"
            >
              <Bell className="h-4 w-4" />
            </Link>

            <div className="hidden md:flex flex-col text-right leading-tight">
              <span className="text-[12px] font-semibold text-ink">
                {profile?.full_name || (role === 'admin' ? 'Response desk' : 'Resident account')}
              </span>
              <span className="text-[10px] font-semibold text-muted">{roleLabel}</span>
            </div>

            <Link
              to={profilePath}
              className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink hover:bg-bg"
              aria-label="My Profile"
            >
              <User className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink hover:bg-bg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Scrollable main content */}
        <main className="flex-1 min-w-0 px-4 py-5 pb-24 md:px-5 md:pb-8 lg:px-6 lg:py-6">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4">
            <SetupNotice />
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom navigation (< 768px) */}
      <nav
        aria-label="Mobile quick navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface md:hidden"
      >
        {bottomItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors',
                isActive ? 'font-semibold text-info' : 'text-muted',
              )
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
