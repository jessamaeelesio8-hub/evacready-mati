import type {
  AnnouncementCategory,
  AnnouncementPriority,
  Availability,
  CenterStatus,
  DisasterType,
  EventStatus,
  HazardType,
  OperatingStatus,
  PublicationStatus,
  ReportCategory,
  ReportStatus,
  Severity,
  StoreCategory,
  SupplyCategory,
  TransactionType,
  Verification,
} from '../types/models';

/** Badge tones map 1:1 to the Figma status badge variants. */
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'relief' | 'navy';

export interface Option<V extends string = string> {
  value: V;
  label: string;
  tone?: Tone;
}

export const MATI_CENTER: [number, number] = [6.9551, 126.2166];

export const CENTER_STATUS: Option<CenterStatus>[] = [
  { value: 'available', label: 'Available', tone: 'success' },
  { value: 'nearly_full', label: 'Nearly Full', tone: 'warning' },
  { value: 'full', label: 'Full', tone: 'danger' },
  { value: 'temporarily_closed', label: 'Temporarily Closed', tone: 'danger' },
];

export const STORE_CATEGORIES: Option<StoreCategory>[] = [
  { value: 'grocery', label: 'Grocery' },
  { value: 'public_market', label: 'Public Market' },
  { value: 'sari_sari_store', label: 'Sari-sari Store' },
  { value: 'food_supplier', label: 'Food Supplier' },
  { value: 'water_refilling_station', label: 'Water-refilling Station' },
  { value: 'drinking_water_supplier', label: 'Drinking Water Supplier' },
];
export const WATER_CATEGORIES: StoreCategory[] = ['water_refilling_station', 'drinking_water_supplier'];
export const isWaterCategory = (c: StoreCategory) => WATER_CATEGORIES.includes(c);

export const OPERATING_STATUS: Option<OperatingStatus>[] = [
  { value: 'open', label: 'Open', tone: 'success' },
  { value: 'limited', label: 'Limited', tone: 'warning' },
  { value: 'closed', label: 'Closed', tone: 'danger' },
];

export const AVAILABILITY: Option<Availability>[] = [
  { value: 'available', label: 'Available', tone: 'success' },
  { value: 'limited', label: 'Limited', tone: 'warning' },
  { value: 'out_of_stock', label: 'Out of Stock', tone: 'danger' },
];

export const SUPPLY_CATEGORIES: Option<SupplyCategory>[] = [
  { value: 'food_packs', label: 'Food packs' },
  { value: 'drinking_water', label: 'Drinking water' },
  { value: 'hygiene_kits', label: 'Hygiene kits' },
  { value: 'medicines', label: 'Medicines' },
  { value: 'blankets', label: 'Blankets' },
  { value: 'emergency_supplies', label: 'Emergency supplies' },
];

export const TRANSACTION_TYPES: Option<TransactionType>[] = [
  { value: 'stock_in', label: 'Stock in', tone: 'success' },
  { value: 'stock_out', label: 'Stock out', tone: 'warning' },
  { value: 'adjustment', label: 'Adjustment', tone: 'info' },
];

export const DISASTER_TYPES: Option<DisasterType>[] = [
  { value: 'typhoon', label: 'Typhoon' },
  { value: 'flood', label: 'Flood' },
  { value: 'earthquake', label: 'Earthquake' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'storm_surge', label: 'Storm Surge' },
  { value: 'tsunami', label: 'Tsunami' },
  { value: 'other', label: 'Other' },
];

export const EVENT_STATUS: Option<EventStatus>[] = [
  { value: 'active', label: 'Active', tone: 'danger' },
  { value: 'monitoring', label: 'Monitoring', tone: 'warning' },
  { value: 'ended', label: 'Ended', tone: 'neutral' },
];

export const HAZARD_TYPES: Option<HazardType>[] = [
  { value: 'flooding', label: 'Flooding' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'road_damage', label: 'Road Damage' },
  { value: 'strong_winds', label: 'Strong Winds' },
  { value: 'storm_surge', label: 'Storm Surge' },
  { value: 'other', label: 'Other' },
];

export const SEVERITY: Option<Severity>[] = [
  { value: 'high', label: 'High Risk', tone: 'danger' },
  { value: 'moderate', label: 'Moderate Risk', tone: 'warning' },
  { value: 'low', label: 'Low Risk', tone: 'warning' },
];

export const VERIFICATION: Option<Verification>[] = [
  { value: 'verified', label: 'Verified', tone: 'success' },
  { value: 'unverified', label: 'Unverified', tone: 'neutral' },
];

export const REPORT_CATEGORIES: Option<ReportCategory>[] = [
  { value: 'flooding', label: 'Flooding' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'road_damage', label: 'Road Damage' },
  { value: 'strong_winds', label: 'Strong Winds' },
  { value: 'storm_surge', label: 'Storm Surge' },
  { value: 'unsafe_area', label: 'Unsafe Area' },
  { value: 'other', label: 'Other' },
];

export const REPORT_STATUS: Option<ReportStatus>[] = [
  { value: 'pending', label: 'Pending', tone: 'warning' },
  { value: 'under_review', label: 'Under Review', tone: 'warning' },
  { value: 'verified', label: 'Verified', tone: 'success' },
  { value: 'rejected', label: 'Rejected', tone: 'danger' },
  { value: 'resolved', label: 'Resolved', tone: 'success' },
];

export const ANNOUNCEMENT_CATEGORIES: Option<AnnouncementCategory>[] = [
  { value: 'urgent_alert', label: 'Urgent Emergency Alert', tone: 'danger' },
  { value: 'evacuation_notice', label: 'Evacuation Notice', tone: 'warning' },
  { value: 'weather_warning', label: 'Weather Warning', tone: 'warning' },
  { value: 'relief_distribution', label: 'Relief Distribution', tone: 'relief' },
  { value: 'general_notice', label: 'General Public Notice', tone: 'info' },
];

export const PRIORITIES: Option<AnnouncementPriority>[] = [
  { value: 'urgent', label: 'Urgent', tone: 'danger' },
  { value: 'high', label: 'High', tone: 'warning' },
  { value: 'normal', label: 'Notice', tone: 'info' },
];

export const PUBLICATION_STATUS: Option<PublicationStatus>[] = [
  { value: 'draft', label: 'Draft', tone: 'neutral' },
  { value: 'published', label: 'Published', tone: 'success' },
  { value: 'archived', label: 'Archived', tone: 'neutral' },
];

export function optionOf<V extends string>(options: Option<V>[], value: V | null | undefined): Option<V> | undefined {
  return options.find((o) => o.value === value);
}

export function labelOf<V extends string>(options: Option<V>[], value: V | null | undefined): string {
  return optionOf(options, value)?.label ?? (value ? String(value) : '—');
}
