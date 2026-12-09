import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Building2,
  AlertTriangle,
  ShoppingCart,
  Droplets,
  FileText,
  Bell,
  Package,
  ArrowRight,
  Menu,
  X,
  Info,
  Map,
} from 'lucide-react';
import { BrandLogo, SetupNotice } from '../../components/common/Common';
import { Button } from '../../components/ui/Button';
import { DisasterMap } from '../../components/maps/DisasterMap';
import { useMapData } from '../../hooks/useMapData';
import { EMPTY_SUMMARY, getDashboardSummary } from '../../services/supabase/dataService';
import type { DashboardSummary } from '../../types/models';
import { useAuth } from '../../contexts/AuthContext';

export function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const { centers, stores, areas, supplies } = useMapData(false);

  useEffect(() => {
    getDashboardSummary()
      .then((res) => setSummary(res.data))
      .catch(() => {});
  }, []);

  const dashboardPath = isAdmin ? '/admin' : '/app';

  const navLinks = [
    { href: '#top', label: 'Home' },
    { href: '#about', label: 'About' },
    { href: '#features', label: 'Features' },
    { href: '#disaster-map', label: 'Disaster Map' },
    { href: '#resources', label: 'Emergency Resources' },
  ];

  const infoCards = [
    {
      title: 'Evacuation Centers',
      desc: 'Check shelter capacity, occupancy, and open slots across Mati City.',
      stat: `${summary.available_centers} available`,
      statColor: 'text-success',
      iconBg: 'bg-success',
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      title: 'Affected Areas',
      desc: 'Review reported flooding, landslides, road damage, and severity levels.',
      stat: `${summary.affected_areas} areas reported`,
      statColor: 'text-emergency',
      iconBg: 'bg-emergency',
      icon: <AlertTriangle className="h-4 w-4" />,
    },
    {
      title: 'Food Locations',
      desc: 'Find groceries, public markets, food suppliers, and sari-sari stores.',
      stat: `${summary.food_stores} locations`,
      statColor: 'text-[#b45309]',
      iconBg: 'bg-[#b45309]',
      icon: <ShoppingCart className="h-4 w-4" />,
    },
    {
      title: 'Water Stations',
      desc: 'Find drinking water suppliers and water-refilling stations.',
      stat: `${summary.water_stations} stations`,
      statColor: 'text-info',
      iconBg: 'bg-info',
      icon: <Droplets className="h-4 w-4" />,
    },
  ];

  const features = [
    {
      title: 'Find Evacuation Centers',
      desc: 'Discover evacuation centers and check their availability and capacity.',
      iconBg: 'bg-success',
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      title: 'Locate Food and Water',
      desc: 'Find groceries, public markets, food stores, and drinking water stations.',
      iconBg: 'bg-info',
      icon: <Droplets className="h-4 w-4" />,
    },
    {
      title: 'Monitor Affected Areas',
      desc: 'View reported flooding, landslides, road damage, and other hazards.',
      iconBg: 'bg-emergency',
      icon: <AlertTriangle className="h-4 w-4" />,
    },
    {
      title: 'Report an Incident',
      desc: 'Help the community by submitting reports with descriptions, photos, and locations.',
      iconBg: 'bg-navy',
      icon: <FileText className="h-4 w-4" />,
    },
    {
      title: 'Emergency Announcements',
      desc: 'Stay informed through important emergency alerts and public announcements.',
      iconBg: 'bg-[#b45309]',
      icon: <Bell className="h-4 w-4" />,
    },
    {
      title: 'Relief Resource Monitoring',
      desc: 'View available relief supplies and resource information.',
      iconBg: 'bg-relief',
      icon: <Package className="h-4 w-4" />,
    },
  ];

  const steps = [
    { num: '01', title: 'Explore', desc: 'Open the disaster map and discover important locations.', icon: <Building2 className="h-4 w-4" /> },
    { num: '02', title: 'Stay Informed', desc: 'Check evacuation availability, affected areas, and announcements.', icon: <Bell className="h-4 w-4" /> },
    { num: '03', title: 'Take Action', desc: 'Find resources or submit a community incident report.', icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div id="top" className="min-h-[100dvh] bg-bg text-ink">
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 md:px-6 lg:px-10">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-[13px] font-medium text-ink hover:text-deep-blue">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link to={dashboardPath}>
                <Button size="sm">Open Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="secondary" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {!isAuthenticated && (
              <Link to="/login">
                <Button variant="secondary" size="sm">
                  Login
                </Button>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-line bg-surface text-ink"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {menuOpen && (
          <div className="border-t border-line bg-surface px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-2">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-[8px] px-3 py-2 text-[14px] font-medium text-ink hover:bg-bg"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
                {isAuthenticated ? (
                  <Link to={dashboardPath} onClick={() => setMenuOpen(false)}>
                    <Button fullWidth>Open Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMenuOpen(false)}>
                      <Button variant="secondary" fullWidth>
                        Login
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMenuOpen(false)}>
                      <Button fullWidth>Get Started</Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1320px] px-4 py-8 md:px-6 md:py-12 lg:px-10">
        <SetupNotice />
        <div className="mt-4 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-6">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tint-blue px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-deep-blue">
              <MapPin className="h-3.5 w-3.5" />
              Mati City / Davao Oriental
            </span>
            <h1 className="text-[32px] font-bold leading-[1.15] tracking-tight text-navy sm:text-[40px] lg:text-[48px]">
              Be Prepared. Stay Safe. Stay Informed.
            </h1>
            <p className="max-w-xl text-[15px] leading-[1.6] text-muted">
              Your local disaster preparedness and emergency information platform for Mati City, Davao Oriental. Find
              evacuation centers, locate essential supplies, monitor affected areas, and stay updated during
              emergencies.
            </p>
            <div className="mt-1 flex flex-col gap-2.5 sm:flex-row">
              <Link to="/map" className="w-full sm:w-auto">
                <Button size="lg" fullWidth>
                  Explore Disaster Map
                </Button>
              </Link>
              <Link to={isAuthenticated ? dashboardPath : '/register'} className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" fullWidth>
                  {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="card overflow-hidden p-2.5 shadow-[var(--shadow-card)]">
              <div className="mb-2 flex items-center justify-between px-1.5">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                  <Map className="h-4 w-4 text-deep-blue" />
                  Mati City resource map
                </span>
                <span className="rounded-full bg-tint-blue px-2 py-0.5 text-[10px] font-semibold uppercase text-deep-blue">
                  Preview
                </span>
              </div>
              <DisasterMap
                centers={centers}
                stores={stores}
                areas={areas}
                supplies={supplies}
                showHeader={false}
                compactLegend
                heightClass="h-[290px] md:h-[340px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Illustrative disclaimer bar */}
      <div className="border-y border-line bg-tint-blue/65">
        <div className="mx-auto flex max-w-[1320px] items-center gap-2 px-4 py-2.5 text-[12px] text-deep-blue md:px-6 lg:px-10">
          <Info className="h-4 w-4 shrink-0" />
          <span>
            Illustrative sample data may be displayed during demonstration. For real emergency decisions, always follow
            official Mati City CDRRMO and government advisories.
          </span>
        </div>
      </div>

      {/* Emergency Information Preview */}
      <section id="resources" className="mx-auto max-w-[1320px] px-4 py-12 md:px-6 lg:px-10">
        <p className="text-eyebrow">Emergency Information</p>
        <h2 className="mt-1 text-[24px] font-semibold text-navy md:text-[28px]">Find the resources you need</h2>
        <p className="mt-1 text-[14px] text-muted">
          Quick access to evacuation shelters, reported hazards, and essential food and water points in Mati City.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {infoCards.map((c) => (
            <div key={c.title} className="card flex flex-col justify-between gap-3 p-5 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-2.5">
                <div className={`flex h-9 w-9 items-center justify-center rounded-[8px] text-white ${c.iconBg}`}>
                  {c.icon}
                </div>
                <h3 className="text-card-title text-ink">{c.title}</h3>
                <p className="text-[13px] leading-5 text-muted">{c.desc}</p>
              </div>
              <div className="flex flex-col gap-2.5 pt-1">
                <p className={`text-[12px] font-semibold ${c.statColor}`}>{c.stat}</p>
                <Link to="/map">
                  <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Explore
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Disaster Map Preview */}
      <section id="disaster-map" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1320px] px-4 py-12 md:px-6 lg:px-10">
          <p className="text-eyebrow">Disaster Map</p>
          <h2 className="mt-1 text-[24px] font-semibold text-navy md:text-[28px]">Explore Mati City</h2>
          <p className="mt-1 text-[14px] text-muted">
            Toggle layers, inspect evacuation centers, food and water stations, and reported hazard zones.
          </p>

          <div className="mt-5">
            <DisasterMap
              centers={centers}
              stores={stores}
              areas={areas}
              supplies={supplies}
              showHeader={false}
              heightClass="h-[340px] md:h-[420px]"
            />
          </div>

          <div className="mt-4">
            <Link to="/map">
              <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Explore Full Disaster Map</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section id="features" className="mx-auto max-w-[1320px] px-4 py-12 md:px-6 lg:px-10">
        <p className="text-eyebrow">Platform Features</p>
        <h2 className="mt-1 text-[24px] font-semibold text-navy md:text-[28px]">
          Preparedness tools for the community
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card flex flex-col gap-2.5 p-5 shadow-[var(--shadow-card)]">
              <div className={`flex h-9 w-9 items-center justify-center rounded-[8px] text-white ${f.iconBg}`}>
                {f.icon}
              </div>
              <h3 className="text-card-title text-ink">{f.title}</h3>
              <p className="text-[13px] leading-5 text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-[1320px] px-4 pb-12 md:px-6 lg:px-10">
        <p className="text-eyebrow">Getting Started</p>
        <h2 className="mt-1 text-[24px] font-semibold text-navy md:text-[28px]">How it works</h2>
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.num} className="card flex flex-col gap-2.5 p-5 shadow-[var(--shadow-card)]">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-navy text-white">
                {s.icon}
              </div>
              <h3 className="text-card-title text-ink">
                {s.num} · {s.title}
              </h3>
              <p className="text-[13px] leading-5 text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1320px] px-4 py-12 md:px-6 lg:px-10">
          <p className="text-eyebrow">About EvacReady Mati</p>
          <h2 className="mt-1 text-[24px] font-semibold text-navy md:text-[28px]">Built for Mati City</h2>
          <p className="mt-2 max-w-3xl text-[15px] leading-7 text-muted">
            EvacReady Mati aims to improve community awareness and access to disaster-related information by bringing
            evacuation locations, affected areas, essential resources, and emergency updates into one accessible
            platform specifically for Mati City, Davao Oriental.
          </p>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-[1320px] px-4 py-12 md:px-6 lg:px-10">
          <h2 className="text-[26px] font-semibold md:text-[32px]">Your Safety Starts With Being Prepared.</h2>
          <p className="mt-2 max-w-xl text-[14px] text-nav-text">
            Access important emergency information and help build a more prepared Mati City community.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link to="/map">
              <Button variant="white" size="lg" fullWidth>
                Explore Disaster Map
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="ghost"
                size="lg"
                fullWidth
                className="border-white/25 text-white hover:bg-white/10"
              >
                Create an Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-4 py-8 md:px-6 lg:px-10">
          <BrandLogo />
          <p className="text-[13px] text-muted">
            A local disaster preparedness and emergency resource platform for Mati City, Davao Oriental.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/map', label: 'Disaster Map' },
              { to: '/login', label: 'Login' },
              { to: '/register', label: 'Register' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-[8px] border border-line px-3 py-1.5 text-[12px] font-semibold text-ink hover:bg-bg"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <p className="text-[12px] text-muted">
            EvacReady Mati is an information platform and does not replace official emergency services or announcements
            from authorized government agencies.
          </p>
          <p className="text-[11px] text-muted">&copy; {new Date().getFullYear()} EvacReady Mati · Mati City, Davao Oriental</p>
        </div>
      </footer>
    </div>
  );
}
