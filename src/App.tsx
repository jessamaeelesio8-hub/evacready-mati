import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute'

// Public
import LandingPage from './pages/public/LandingPage'
import MapPage from './pages/public/MapPage'

// Auth
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// Admin
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminMapPage from './pages/admin/AdminMapPage'
import CentersPage from './pages/admin/CentersPage'
import StoresPage from './pages/admin/StoresPage'
import EventsPage from './pages/admin/EventsPage'
import AffectedAreasPage from './pages/admin/AffectedAreasPage'
import InventoryPage from './pages/admin/InventoryPage'
import ReportsPage from './pages/admin/ReportsPage'
import AnnouncementsPage from './pages/admin/AnnouncementsPage'
import BarangaysPage from './pages/admin/BarangaysPage'
import UsersPage from './pages/admin/UsersPage'
import ActivityLogsPage from './pages/admin/ActivityLogsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'

// User
import UserDashboard from './pages/user/UserDashboard'
import UserMapPage from './pages/user/UserMapPage'
import MyReportsPage from './pages/user/MyReportsPage'
import AnnouncementsUserPage from './pages/user/AnnouncementsUserPage'
import ProfilePage from './pages/user/ProfilePage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/map" element={<MapPage />} />

          {/* Auth — redirect if already logged in */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Admin — requires admin role */}
          <Route element={<ProtectedRoute requireAdmin />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/map" element={<AdminMapPage />} />
            <Route path="/admin/centers" element={<CentersPage />} />
            <Route path="/admin/stores" element={<StoresPage />} />
            <Route path="/admin/events" element={<EventsPage />} />
            <Route path="/admin/affected-areas" element={<AffectedAreasPage />} />
            <Route path="/admin/inventory" element={<InventoryPage />} />
            <Route path="/admin/supplies" element={<InventoryPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
            <Route path="/admin/announcements" element={<AnnouncementsPage />} />
            <Route path="/admin/barangays" element={<BarangaysPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/logs" element={<ActivityLogsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>

          {/* Standard User — requires login */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/map/view" element={<UserMapPage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/announcements" element={<AnnouncementsUserPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
