import { MapContainer, TileLayer, Marker, Popup, useMap, LayerGroup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { EvacuationCenter, Store, AffectedArea } from '../../types'
import { MATI_CENTER, MATI_BOUNDS, STATUS_COLORS, SEVERITY_COLORS, VERIFICATION_COLORS } from '../../utils/constants'
import { formatDateTime, formatLabel } from '../../utils/constants'

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function createColoredIcon(color: string, symbol: string) {
  return L.divIcon({
    html: `<div style="background:${color};width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);font-size:12px;">${symbol}</span></div>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  })
}

const centerIcons: Record<string, L.DivIcon> = {
  available: createColoredIcon('#16A34A', '🏠'),
  nearly_full: createColoredIcon('#F59E0B', '🏠'),
  full: createColoredIcon('#DC2626', '🏠'),
  unavailable: createColoredIcon('#9CA3AF', '🏠'),
}

const hazardIcons: Record<string, L.DivIcon> = {
  flooding: createColoredIcon('#1D4ED8', '💧'),
  landslide: createColoredIcon('#92400E', '⛰'),
  road_damage: createColoredIcon('#DC2626', '🚧'),
  fallen_trees: createColoredIcon('#15803D', '🌳'),
  storm_damage: createColoredIcon('#7C3AED', '🌀'),
  other: createColoredIcon('#6B7280', '⚠'),
}

const storeIcons: Record<string, L.DivIcon> = {
  grocery: createColoredIcon('#0891B2', '🛒'),
  market: createColoredIcon('#0891B2', '🏪'),
  sari_sari: createColoredIcon('#0891B2', '🏬'),
  food_store: createColoredIcon('#0891B2', '🍱'),
  water_refilling: createColoredIcon('#0EA5E9', '💧'),
  water_supplier: createColoredIcon('#0EA5E9', '🚰'),
  other: createColoredIcon('#6B7280', '📦'),
}

function RecenterButton({ center }: { center: [number, number] }) {
  const map = useMap()
  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: '80px' }}>
      <div className="leaflet-control leaflet-bar">
        <button onClick={() => map.setView(center, 13)} className="w-8 h-8 bg-white flex items-center justify-center text-sm hover:bg-gray-50" title="Center on Mati City">🎯</button>
      </div>
    </div>
  )
}

interface MapLayersProps {
  centers: EvacuationCenter[]
  stores: Store[]
  affectedAreas: AffectedArea[]
  layers: { centers: boolean; stores: boolean; water: boolean; affected: boolean }
  onCenterClick?: (c: EvacuationCenter) => void
}

function MapLayers({ centers, stores, affectedAreas, layers, onCenterClick }: MapLayersProps) {
  return (
    <>
      {layers.centers && (
        <LayerGroup>
          {centers.map(c => (
            <Marker key={c.id} position={[c.latitude, c.longitude]} icon={centerIcons[c.status] || centerIcons.available}>
              <Popup>
                <div className="min-w-48">
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-gray-500">{c.address}</p>
                  <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
                    <span className="text-gray-500">Capacity:</span><span className="font-medium">{c.max_capacity}</span>
                    <span className="text-gray-500">Occupancy:</span><span className="font-medium">{c.current_occupancy}</span>
                    <span className="text-gray-500">Available:</span><span className="font-medium">{c.max_capacity - c.current_occupancy}</span>
                    <span className="text-gray-500">Status:</span><span className={`font-medium ${STATUS_COLORS[c.status]?.text}`}>{formatLabel(c.status)}</span>
                  </div>
                  {c.contact_number && <p className="text-xs mt-2">📞 {c.contact_number}</p>}
                  <p className="text-xs text-gray-400 mt-2">Updated: {formatDateTime(c.last_updated)}</p>
                  {onCenterClick && (
                    <button onClick={() => onCenterClick(c)} className="mt-2 w-full text-xs bg-[#123047] text-white py-1 rounded">View Details</button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </LayerGroup>
      )}

      {(layers.stores || layers.water) && (
        <LayerGroup>
          {stores.filter(s => {
            if (layers.stores && ['grocery', 'market', 'sari_sari', 'food_store'].includes(s.category)) return true
            if (layers.water && ['water_refilling', 'water_supplier'].includes(s.category)) return true
            return false
          }).map(s => (
            <Marker key={s.id} position={[s.latitude, s.longitude]} icon={storeIcons[s.category] || storeIcons.other}>
              <Popup>
                <div className="min-w-44">
                  <p className="font-semibold text-sm">{s.name}</p>
                  <p className="text-xs text-gray-500">{formatLabel(s.category)}</p>
                  <p className="text-xs text-gray-500 mt-1">{s.address}</p>
                  {s.contact_number && <p className="text-xs mt-1">📞 {s.contact_number}</p>}
                  {s.operating_hours && <p className="text-xs mt-1">🕐 {s.operating_hours}</p>}
                  {s.last_verified_at && <p className="text-xs text-gray-400 mt-2">Verified: {formatDateTime(s.last_verified_at)}</p>}
                </div>
              </Popup>
            </Marker>
          ))}
        </LayerGroup>
      )}

      {layers.affected && (
        <LayerGroup>
          {affectedAreas.map(a => (
            <Marker key={a.id} position={[a.latitude, a.longitude]} icon={hazardIcons[a.hazard_type] || hazardIcons.other}>
              <Popup>
                <div className="min-w-44">
                  <p className="font-semibold text-sm">{a.name}</p>
                  <p className="text-xs text-gray-500">{formatLabel(a.hazard_type)}</p>
                  <div className="mt-2 text-xs flex gap-1 flex-wrap">
                    <span className={`px-2 py-0.5 rounded-full ${SEVERITY_COLORS[a.severity]?.bg} ${SEVERITY_COLORS[a.severity]?.text}`}>{formatLabel(a.severity)}</span>
                    <span className={`px-2 py-0.5 rounded-full ${VERIFICATION_COLORS[a.verification_status]?.bg} ${VERIFICATION_COLORS[a.verification_status]?.text}`}>{formatLabel(a.verification_status)}</span>
                  </div>
                  {a.description && <p className="text-xs text-gray-600 mt-2">{a.description}</p>}
                  <p className="text-xs text-gray-400 mt-2">Reported: {formatDateTime(a.reported_at)}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </LayerGroup>
      )}
    </>
  )
}

interface DisasterMapProps {
  centers?: EvacuationCenter[]
  stores?: Store[]
  affectedAreas?: AffectedArea[]
  layers?: { centers: boolean; stores: boolean; water: boolean; affected: boolean }
  height?: string
  onCenterClick?: (c: EvacuationCenter) => void
}

export default function DisasterMap({
  centers = [],
  stores = [],
  affectedAreas = [],
  layers = { centers: true, stores: true, water: true, affected: true },
  height = '100%',
  onCenterClick,
}: DisasterMapProps) {
  return (
    <div style={{ height }} className="rounded-xl overflow-hidden border border-gray-200">
      <MapContainer center={MATI_CENTER} zoom={13} maxBounds={MATI_BOUNDS} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapLayers centers={centers} stores={stores} affectedAreas={affectedAreas} layers={layers} onCenterClick={onCenterClick} />
        <RecenterButton center={MATI_CENTER} />
      </MapContainer>
    </div>
  )
}
