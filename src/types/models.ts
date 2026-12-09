// Domain models mirroring the Supabase schema (supabase/migrations/0001_schema.sql).

export type Role = 'admin' | 'standard_user';

export interface Barangay {
  id: number;
  name: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  contact_number: string | null;
  barangay_id: number | null;
  role: Role;
  is_blocked?: boolean;
  blocked_reason?: string | null;
  created_at: string;
  updated_at: string;
  barangay?: Barangay | null;
}

export type CenterStatus = 'available' | 'nearly_full' | 'full' | 'temporarily_closed';

export interface EvacuationCenter {
  id: string;
  name: string;
  barangay_id: number;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  current_occupancy: number;
  available_slots: number;
  status: CenterStatus;
  contact_number: string | null;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  barangay?: Barangay | null;
}

export type StoreCategory =
  | 'grocery'
  | 'public_market'
  | 'sari_sari_store'
  | 'food_supplier'
  | 'water_refilling_station'
  | 'drinking_water_supplier';

export type OperatingStatus = 'open' | 'limited' | 'closed';
export type Availability = 'available' | 'limited' | 'out_of_stock';

export interface StoreProduct {
  item_id: string;
  availability: Availability;
  item?: { name: string } | null;
}

export interface Store {
  id: string;
  name: string;
  category: StoreCategory;
  barangay_id: number;
  address: string;
  latitude: number;
  longitude: number;
  contact_number: string | null;
  operating_status: OperatingStatus;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  barangay?: Barangay | null;
  store_products?: StoreProduct[];
}

export type SupplyCategory =
  | 'food_packs'
  | 'drinking_water'
  | 'hygiene_kits'
  | 'medicines'
  | 'blankets'
  | 'emergency_supplies';

export interface SupplyItem {
  id: string;
  name: string;
  category: SupplyCategory;
  unit: string;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface CenterSupplyStatus {
  center_id: string;
  center_name: string;
  item_id: string;
  item_name: string;
  category: SupplyCategory;
  unit: string;
  quantity: number;
  supply_status: Availability;
  updated_at: string;
}

export type TransactionType = 'stock_in' | 'stock_out' | 'adjustment';

export interface InventoryTransaction {
  id: string;
  center_id: string;
  item_id: string;
  transaction_type: TransactionType;
  quantity: number;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  center?: { name: string } | null;
  item?: { name: string; unit: string } | null;
}

export type DisasterType = 'typhoon' | 'flood' | 'earthquake' | 'landslide' | 'storm_surge' | 'tsunami' | 'other';
export type EventStatus = 'active' | 'monitoring' | 'ended';

export interface DisasterEvent {
  id: string;
  name: string;
  disaster_type: DisasterType;
  description: string | null;
  start_date: string;
  end_date: string | null;
  status: EventStatus;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  event_barangays?: { barangay_id: number; barangay?: Barangay | null }[];
  affected_areas?: { id: string; name: string }[];
}

export type HazardType = 'flooding' | 'landslide' | 'road_damage' | 'strong_winds' | 'storm_surge' | 'other';
export type Severity = 'high' | 'moderate' | 'low';
export type Verification = 'verified' | 'unverified';

export interface GeoPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface AffectedArea {
  id: string;
  name: string;
  barangay_id: number;
  event_id: string | null;
  hazard_type: HazardType;
  severity: Severity;
  description: string | null;
  date_reported: string;
  verification_status: Verification;
  latitude: number;
  longitude: number;
  boundary: GeoPolygon | null;
  image_paths: string[];
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  barangay?: Barangay | null;
  event?: { name: string } | null;
}

export type ReportCategory =
  | 'flooding'
  | 'landslide'
  | 'road_damage'
  | 'strong_winds'
  | 'storm_surge'
  | 'unsafe_area'
  | 'other';
export type ReportStatus = 'pending' | 'under_review' | 'verified' | 'rejected' | 'resolved';

export interface CommunityReport {
  id: string;
  user_id: string;
  category: ReportCategory;
  title: string;
  description: string;
  barangay_id: number;
  latitude: number | null;
  longitude: number | null;
  image_path: string | null;
  status: ReportStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  barangay?: Barangay | null;
  reporter?: { full_name: string; email: string } | null;
}

export interface ReportStatusHistory {
  id: number;
  report_id: string;
  old_status: ReportStatus | null;
  new_status: ReportStatus;
  note: string | null;
  changed_at: string;
}

export type AnnouncementCategory =
  | 'urgent_alert'
  | 'evacuation_notice'
  | 'weather_warning'
  | 'relief_distribution'
  | 'general_notice';
export type AnnouncementPriority = 'urgent' | 'high' | 'normal';
export type PublicationStatus = 'draft' | 'published' | 'archived';

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  barangay_id: number | null;
  status: PublicationStatus;
  published_at: string | null;
  expires_at: string | null;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  barangay?: Barangay | null;
}

export interface ActivityLog {
  id: number;
  actor_id: string | null;
  action: string;
  action_type: 'create' | 'update' | 'delete' | 'status_change';
  table_name: string;
  record_id: string | null;
  record_label: string | null;
  created_at: string;
  actor?: { full_name: string; email: string; role?: Role } | null;
}

export interface DashboardSummary {
  total_centers: number;
  available_centers: number;
  affected_areas: number;
  high_risk_areas: number;
  food_stores: number;
  water_stations: number;
  pending_reports: number;
  total_capacity: number;
  total_occupancy: number;
  supply_status: { available: number; limited: number; out_of_stock: number };
  hazards: Partial<Record<HazardType, number>>;
}
