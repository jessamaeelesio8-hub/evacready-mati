import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MATI_CENTER } from '../../utils/constants';

const PIN_ICON = L.divIcon({
  className: 'evac-marker',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  html: '<div style="width:28px;height:28px;border-radius:9999px;background:#123047;border:3px solid #ffffff;box-shadow:0 3px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;"></div></div>',
});

function ClickCapture({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    },
  });
  return null;
}

export function LocationPickerMap({
  latitude,
  longitude,
  onChange,
  heightClass = 'h-[220px]',
}: {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
  heightClass?: string;
}) {
  const center: [number, number] =
    latitude != null && longitude != null ? [latitude, longitude] : MATI_CENTER;

  return (
    <div className="overflow-hidden rounded-[10px] border border-line">
      <div className={`w-full ${heightClass}`}>
        <MapContainer center={center} zoom={13} className="h-full w-full z-0">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickCapture onPick={onChange} />
          {latitude != null && longitude != null && (
            <Marker position={[latitude, longitude]} icon={PIN_ICON} />
          )}
        </MapContainer>
      </div>
      <div className="flex items-center justify-between bg-bg px-3 py-1.5 text-[11px] text-muted">
        <span>Click anywhere on the map to set coordinates</span>
        {latitude != null && longitude != null && (
          <span className="font-mono text-ink">
            {latitude.toFixed(5)}, {longitude.toFixed(5)}
          </span>
        )}
      </div>
    </div>
  );
}
