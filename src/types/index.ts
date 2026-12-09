export type UserRole = 'admin' | 'user'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Barangay {
  id: string
  name: string
  district: string | null
  created_at: string
}

export interface EvacuationCenter {
  id: string
  name: string
  description: string | null
  barangay_id: string
  address: string
  latitude: number
  longitude: number
  contact_number: string | null
  max_capacity: number
  current_occupancy: number
  facilities: string[]
  status: 'available' | 'nearly_full' | 'full' | 'unavailable'
  is_published: boolean
  last_updated: string
  created_at: string
  barangay?: Barangay
}

export interface SupplyItem {
  id: string
  name: string
  category: 'food' | 'water' | 'hygiene' | 'medical' | 'blankets' | 'clothing' | 'other'
  unit: string
  description: string | null
  created_at: string
}

export interface CenterInventory {
  id: string
  center_id: string
  supply_id: string
  quantity: number
  minimum_stock: number
  unit: string
  updated_at: string
  center?: EvacuationCenter
  supply?: SupplyItem
}

export interface InventoryTransaction {
  id: string
  center_id: string
  supply_id: string
  transaction_type: 'incoming' | 'outgoing'
  quantity: number
  notes: string | null
  recorded_by: string
  created_at: string
  center?: EvacuationCenter
  supply?: SupplyItem
}

export interface Store {
  id: string
  name: string
  category: 'grocery' | 'market' | 'sari_sari' | 'food_store' | 'water_refilling' | 'water_supplier' | 'other'
  barangay_id: string
  address: string
  latitude: number
  longitude: number
  contact_number: string | null
  operating_hours: string | null
  description: string | null
  is_verified: boolean
  is_published: boolean
  last_verified_at: string | null
  created_at: string
  barangay?: Barangay
}

export interface StoreProduct {
  id: string
  store_id: string
  supply_id: string
  availability_status: 'available' | 'limited' | 'out_of_stock' | 'unknown'
  price: number | null
  last_verified_at: string | null
  updated_at: string
  store?: Store
  supply?: SupplyItem
}

export interface DisasterEvent {
  id: string
  name: string
  event_type: 'typhoon' | 'flood' | 'landslide' | 'severe_weather' | 'other'
  description: string | null
  started_at: string
  ended_at: string | null
  is_active: boolean
  created_at: string
}

export interface AffectedArea {
  id: string
  event_id: string
  barangay_id: string
  name: string
  hazard_type: 'flooding' | 'landslide' | 'road_damage' | 'fallen_trees' | 'storm_damage' | 'other'
  severity: 'low' | 'moderate' | 'high' | 'critical'
  description: string | null
  latitude: number
  longitude: number
  geojson_boundary: object | null
  verification_status: 'reported' | 'verified' | 'resolved' | 'rejected'
  reported_at: string
  verified_at: string | null
  resolved_at: string | null
  created_at: string
  event?: DisasterEvent
  barangay?: Barangay
}

export interface CommunityReport {
  id: string
  user_id: string
  title: string
  category: 'flooding' | 'landslide' | 'blocked_road' | 'damaged_infrastructure' | 'relief_shortage' | 'water_shortage' | 'incorrect_info' | 'other'
  description: string
  barangay_id: string
  latitude: number | null
  longitude: number | null
  photo_urls: string[]
  status: 'pending' | 'under_review' | 'verified' | 'resolved' | 'rejected'
  admin_remarks: string | null
  created_at: string
  updated_at: string
  barangay?: Barangay
  profile?: Profile
}

export interface ReportStatusHistory {
  id: string
  report_id: string
  status: string
  changed_by: string
  remarks: string | null
  created_at: string
}

export interface Announcement {
  id: string
  title: string
  description: string
  category: 'evacuation_notice' | 'typhoon_advisory' | 'flood_warning' | 'landslide_warning' | 'relief_distribution' | 'center_update' | 'general'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  event_id: string | null
  is_published: boolean
  published_at: string | null
  expires_at: string | null
  created_by: string
  created_at: string
  event?: DisasterEvent
}

export interface ActivityLog {
  id: string
  user_id: string
  action: string
  table_name: string | null
  record_id: string | null
  details: object | null
  created_at: string
  profile?: Profile
}

export interface DashboardStats {
  total_centers: number
  available_centers: number
  nearly_full_centers: number
  full_centers: number
  total_affected_areas: number
  verified_affected_areas: number
  pending_reports: number
  total_stores: number
  total_supply_types: number
  low_stock_items: number
  total_users: number
}
