import type { ReactNode } from 'react';
import {
  Home,
  Map,
  Building2,
  ShoppingCart,
  AlertTriangle,
  CalendarClock,
  Package,
  FileText,
  Bell,
  Clock,
  User,
  Users,
  ClipboardList,
} from 'lucide-react';
import type { Role } from '../../types/models';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: <Home className="h-[17px] w-[17px]" />, end: true },
  { to: '/admin/map', label: 'Disaster Map', icon: <Map className="h-[17px] w-[17px]" /> },
  { to: '/admin/evacuation-centers', label: 'Evacuation Centers', icon: <Building2 className="h-[17px] w-[17px]" /> },
  { to: '/admin/food-water', label: 'Food & Water Locations', icon: <ShoppingCart className="h-[17px] w-[17px]" /> },
  { to: '/admin/affected-areas', label: 'Affected Areas', icon: <AlertTriangle className="h-[17px] w-[17px]" /> },
  { to: '/admin/disaster-events', label: 'Disaster Events', icon: <CalendarClock className="h-[17px] w-[17px]" /> },
  { to: '/admin/relief-resources', label: 'Relief Resources', icon: <Package className="h-[17px] w-[17px]" /> },
  { to: '/admin/community-reports', label: 'Community Reports', icon: <FileText className="h-[17px] w-[17px]" /> },
  { to: '/admin/announcements', label: 'Announcements', icon: <Bell className="h-[17px] w-[17px]" /> },
  { to: '/admin/users', label: 'User Management', icon: <Users className="h-[17px] w-[17px]" /> },
  { to: '/admin/activity-logs', label: 'Activity Logs', icon: <Clock className="h-[17px] w-[17px]" /> },
  { to: '/admin/profile', label: 'My Profile', icon: <User className="h-[17px] w-[17px]" /> },
];

export const USER_NAV: NavItem[] = [
  { to: '/app', label: 'Home', icon: <Home className="h-[17px] w-[17px]" />, end: true },
  { to: '/app/map', label: 'Disaster Map', icon: <Map className="h-[17px] w-[17px]" /> },
  { to: '/app/evacuation-centers', label: 'Evacuation Centers', icon: <Building2 className="h-[17px] w-[17px]" /> },
  { to: '/app/food-water', label: 'Food & Water', icon: <ShoppingCart className="h-[17px] w-[17px]" /> },
  { to: '/app/affected-areas', label: 'Affected Areas', icon: <AlertTriangle className="h-[17px] w-[17px]" /> },
  { to: '/app/report-incident', label: 'Report Incident', icon: <FileText className="h-[17px] w-[17px]" /> },
  { to: '/app/my-reports', label: 'My Reports', icon: <ClipboardList className="h-[17px] w-[17px]" /> },
  { to: '/app/announcements', label: 'Announcements', icon: <Bell className="h-[17px] w-[17px]" /> },
  { to: '/app/profile', label: 'My Profile', icon: <User className="h-[17px] w-[17px]" /> },
];

export function getBottomNav(role: Role): NavItem[] {
  if (role === 'admin') {
    return [
      { to: '/admin', label: 'Home', icon: <Home className="h-5 w-5" />, end: true },
      { to: '/admin/map', label: 'Map', icon: <Map className="h-5 w-5" /> },
      { to: '/admin/community-reports', label: 'Reports', icon: <FileText className="h-5 w-5" /> },
      { to: '/admin/profile', label: 'Profile', icon: <User className="h-5 w-5" /> },
    ];
  }
  return [
    { to: '/app', label: 'Home', icon: <Home className="h-5 w-5" />, end: true },
    { to: '/app/map', label: 'Map', icon: <Map className="h-5 w-5" /> },
    { to: '/app/my-reports', label: 'Reports', icon: <FileText className="h-5 w-5" /> },
    { to: '/app/profile', label: 'Profile', icon: <User className="h-5 w-5" /> },
  ];
}
