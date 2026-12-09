import { useState } from 'react'
import { Building2, Store, Droplets, AlertTriangle, Layers } from 'lucide-react'
import { useData } from '../../hooks/useData'
import { centerService, storeService, affectedAreaService } from '../../services/dataService'
import DisasterMap from '../../components/map/DisasterMap'
import { SectionLoader } from '../../components/common/Loader'
import { formatLabel, STATUS_COLORS, SEVERITY_COLORS } from '../../utils/constants'

export default function MapPage() {
  const [layers, setLayers] = useState({ centers: true, stores: true, water: true, affected: true })
  const [showLegend, setShowLegend] = useState(false)

  const { data: centers, loading: lc } = useData(() => centerService.getPublished())
  const { data: stores, loading: ls } = useData(() => storeService.getPublished())
  const { data: areas, loading: la } = useData(() => affectedAreaService.getVerified())

  const toggleLayer = (key: keyof typeof layers) => setLayers(prev => ({ ...prev, [key]: !prev[key] }))
  const loading = lc || ls || la

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      <div className="bg-white border-b border-gray-100 px-4 py-2 flex items-center gap-3 flex-wrap">
        <span className="text-sm font-medium text-[#172B3A]">Layers:</span>
        {[
          { key: 'centers' as const, label: 'Evacuation Centers', icon: Building2, color: 'text-green-700 bg-green-50 border-green-200' },
          { key: 'affected' as const, label: 'Affected Areas', icon: AlertTriangle, color: 'text-red-700 bg-red-50 border-red-200' },
          { key: 'stores' as const, label: 'Food Stores', icon: Store, color: 'text-blue-700 bg-blue-50 border-blue-200' },
          { key: 'water' as const, label: 'Water Stations', icon: Droplets, color: 'text-cyan-700 bg-cyan-50 border-cyan-200' },
        ].map(l => (
          <button
            key={l.key}
            onClick={() => toggleLayer(l.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-opacity ${l.color} ${!layers[l.key] ? 'opacity-40' : ''}`}
          >
            <l.icon className="w-3.5 h-3.5" />
            {l.label}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={() => setShowLegend(!showLegend)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50">
          <Layers className="w-3.5 h-3.5" /> Legend
        </button>
      </div>

      <div className="flex-1 relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
            <SectionLoader />
          </div>
        )}
        <DisasterMap
          centers={centers || []}
          stores={stores || []}
          affectedAreas={areas || []}
          layers={layers}
          height="100%"
        />

        {showLegend && (
          <div className="absolute bottom-4 right-4 bg-white rounded-xl shadow-lg border border-gray-100 p-4 z-[1000] min-w-52">
            <p className="font-semibold text-sm text-[#172B3A] mb-3">Map Legend</p>
            <div className="space-y-2 text-xs">
              <p className="font-medium text-gray-500 uppercase tracking-wide">Evacuation Centers</p>
              {Object.entries(STATUS_COLORS).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: v.dot }} />
                  <span>{formatLabel(k)}</span>
                </div>
              ))}
              <p className="font-medium text-gray-500 uppercase tracking-wide mt-3">Hazard Severity</p>
              {Object.entries(SEVERITY_COLORS).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${v.bg}`} />
                  <span>{formatLabel(k)}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3 border-t pt-2">
              ⚠ Follow official emergency instructions in case of danger.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
