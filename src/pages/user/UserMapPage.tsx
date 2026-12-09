import { UserLayout } from '../../components/layout/UserLayout'
import MapPage from '../public/MapPage'

export default function UserMapPage() {
  return (
    <UserLayout>
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Disaster Map</h1>
          <p className="text-[#64748B] text-sm">Interactive map of Mati City — evacuation centers, hazards, food & water</p>
        </div>
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <MapPage />
        </div>
      </div>
    </UserLayout>
  )
}
