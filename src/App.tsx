import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { OnlineProvider } from './contexts/OnlineContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

import { LandingPage } from './pages/public/LandingPage';
import { PublicMapPage } from './pages/public/PublicMapPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMapPage } from './pages/admin/AdminMapPage';
import { EvacuationCentersPage } from './pages/admin/EvacuationCentersPage';
import { FoodWaterPage } from './pages/admin/FoodWaterPage';
import { AffectedAreasPage } from './pages/admin/AffectedAreasPage';
import { DisasterEventsPage } from './pages/admin/DisasterEventsPage';
import { ReliefResourcesPage } from './pages/admin/ReliefResourcesPage';
import { CommunityReportsPage } from './pages/admin/CommunityReportsPage';
import { AnnouncementsPage } from './pages/admin/AnnouncementsPage';
import { UsersPage } from './pages/admin/UsersPage';
import { ActivityLogsPage } from './pages/admin/ActivityLogsPage';

import { UserHomePage } from './pages/user/UserHomePage';
import { UserMapPage } from './pages/user/UserMapPage';
import { UserEvacuationCentersPage } from './pages/user/UserEvacuationCentersPage';
import { UserFoodWaterPage } from './pages/user/UserFoodWaterPage';
import { UserAffectedAreasPage } from './pages/user/UserAffectedAreasPage';
import { ReportIncidentPage } from './pages/user/ReportIncidentPage';
import { MyReportsPage } from './pages/user/MyReportsPage';
import { UserAnnouncementsPage } from './pages/user/UserAnnouncementsPage';

import { ProfilePage } from './pages/shared/ProfilePage';

export default function App() {
  return (
    <OnlineProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/map" element={<PublicMapPage />} />

              {/* Authentication */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Admin application */}
              <Route path="/admin" element={<ProtectedRoute requiredRole="admin" />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="map" element={<AdminMapPage />} />
                <Route path="evacuation-centers" element={<EvacuationCentersPage />} />
                <Route path="food-water" element={<FoodWaterPage />} />
                <Route path="affected-areas" element={<AffectedAreasPage />} />
                <Route path="disaster-events" element={<DisasterEventsPage />} />
                <Route path="relief-resources" element={<ReliefResourcesPage />} />
                <Route path="community-reports" element={<CommunityReportsPage />} />
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="activity-logs" element={<ActivityLogsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Standard User application */}
              <Route path="/app" element={<ProtectedRoute requiredRole="standard_user" />}>
                <Route index element={<UserHomePage />} />
                <Route path="map" element={<UserMapPage />} />
                <Route path="evacuation-centers" element={<UserEvacuationCentersPage />} />
                <Route path="food-water" element={<UserFoodWaterPage />} />
                <Route path="affected-areas" element={<UserAffectedAreasPage />} />
                <Route path="report-incident" element={<ReportIncidentPage />} />
                <Route path="my-reports" element={<MyReportsPage />} />
                <Route path="announcements" element={<UserAnnouncementsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </OnlineProvider>
  );
}
