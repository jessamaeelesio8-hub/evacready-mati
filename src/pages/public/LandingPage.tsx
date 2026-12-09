import { Link } from 'react-router-dom'
import { AlertTriangle, Map, Building2, Store, FileText, Bell, Shield, ChevronRight } from 'lucide-react'

const features = [
  { icon: Map, title: 'Interactive Disaster Map', desc: 'View evacuation centers, affected areas, food stores, and water stations on one map.' },
  { icon: Building2, title: 'Evacuation Centers', desc: 'Find available centers with real-time capacity and occupancy information.' },
  { icon: AlertTriangle, title: 'Affected Areas', desc: 'See verified hazard locations including flooding, landslides, and road damage.' },
  { icon: Store, title: 'Food & Water Locator', desc: 'Locate nearby grocery stores, markets, and water-refilling stations.' },
  { icon: FileText, title: 'Community Reports', desc: 'Submit and track disaster reports to help your community stay informed.' },
  { icon: Bell, title: 'Emergency Announcements', desc: 'Receive urgent evacuation notices and official emergency updates.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-[#123047] text-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-base leading-tight">EvacReady Mati</p>
              <p className="text-white/60 text-xs">Mati City, Davao Oriental</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-white/80 hover:text-white text-sm">Sign In</Link>
            <Link to="/register" className="bg-[#DC2626] hover:bg-red-700 text-white text-sm px-4 py-2 rounded-lg font-medium">Register</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#123047] to-[#164E63] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm mb-6">
            <Shield className="w-4 h-4 text-[#F59E0B]" />
            <span>Disaster Preparedness Platform for Mati City</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
            Stay Safe During<br />Disasters in Mati City
          </h1>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            EvacReady Mati helps residents of Mati City, Davao Oriental locate evacuation centers, track affected areas, find essential supplies, and stay informed during emergencies.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/map" className="bg-[#DC2626] hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
              <Map className="w-5 h-5" /> View Disaster Map
            </Link>
            <Link to="/register" className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
              Create Account <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-amber-800 text-xs">
            <strong>Important:</strong> EvacReady Mati is a community information platform. In case of immediate danger, always follow official emergency instructions and contact verified emergency services. Information shown may not reflect real-time conditions.
          </p>
        </div>
      </div>

      {/* Features */}
      <section className="py-16 px-4 bg-[#F5F8FA]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#172B3A] mb-3">Everything You Need During a Disaster</h2>
            <p className="text-[#64748B]">One platform for all disaster preparedness information in Mati City</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-[#123047]/10 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-[#123047]" />
                </div>
                <h3 className="font-semibold text-[#172B3A] mb-2">{f.title}</h3>
                <p className="text-[#64748B] text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-[#123047] text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Be Prepared. Stay Informed.</h2>
          <p className="text-white/70 mb-8">Register now to access the full disaster preparedness platform for Mati City residents.</p>
          <Link to="/register" className="bg-[#DC2626] hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold inline-flex items-center gap-2">
            Get Started <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#172B3A] text-white/60 py-8 px-4 text-center text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg bg-[#DC2626] flex items-center justify-center">
            <AlertTriangle className="w-3 h-3 text-white" />
          </div>
          <span className="text-white font-medium">EvacReady Mati</span>
        </div>
        <p>Disaster Response & Evacuation Mapping System — Mati City, Davao Oriental, Philippines</p>
        <p className="mt-1 text-xs">Academic Project — Web Development & Database Management</p>
      </footer>
    </div>
  )
}
