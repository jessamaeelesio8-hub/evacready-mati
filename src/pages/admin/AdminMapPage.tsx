import { AdminLayout } from '../../components/layout/AdminLayout'
import MapPage from '../public/MapPage'

export default function AdminMapPage() {
  return (
    <AdminLayout>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B3A]">Interactive Map</h1>
          <p className="text-[#64748B] text-sm">Live view of Mati City disaster map</p>
        </div>
        <div style={{ height: 'calc(100vh - 200px)' }}>
          <MapPage />
        </div>
      </div>
    </AdminLayout>
  )
}
