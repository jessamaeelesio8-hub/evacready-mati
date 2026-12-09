import { createClient } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, friendlyError } from '../supabase/client';
import type {
  ActivityLog,
  AffectedArea,
  Announcement,
  Barangay,
  CenterSupplyStatus,
  CommunityReport,
  DashboardSummary,
  DisasterEvent,
  EvacuationCenter,
  InventoryTransaction,
  Profile,
  ReportStatus,
  ReportStatusHistory,
  Role,
  Store,
  SupplyItem,
} from '../../types/models';
import { withOfflineCache, type FetchResult } from '../../utils/offlineCache';

// ---------------------------------------------------------------------------
// Reference data: Barangays
// ---------------------------------------------------------------------------
export async function getBarangays(): Promise<Barangay[]> {
  if (!isSupabaseConfigured) return [];
  const res = await withOfflineCache<Barangay[]>(
    'barangays',
    async () => {
      const { data, error } = await supabase.from('barangays').select('id, name').order('name');
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as Barangay[];
    },
    [],
  );
  return res.data;
}

// ---------------------------------------------------------------------------
// Dashboard Summary (RPC)
// ---------------------------------------------------------------------------
export const EMPTY_SUMMARY: DashboardSummary = {
  total_centers: 0,
  available_centers: 0,
  affected_areas: 0,
  high_risk_areas: 0,
  food_stores: 0,
  water_stations: 0,
  pending_reports: 0,
  total_capacity: 0,
  total_occupancy: 0,
  supply_status: { available: 0, limited: 0, out_of_stock: 0 },
  hazards: {},
};

export async function getDashboardSummary(): Promise<FetchResult<DashboardSummary>> {
  if (!isSupabaseConfigured) {
    return { data: EMPTY_SUMMARY, isStale: false, cachedAt: null };
  }
  return withOfflineCache<DashboardSummary>(
    'dashboard_summary',
    async () => {
      const { data, error } = await supabase.rpc('dashboard_summary');
      if (error) throw new Error(friendlyError(error));
      return (data ?? EMPTY_SUMMARY) as DashboardSummary;
    },
    EMPTY_SUMMARY,
  );
}

// ---------------------------------------------------------------------------
// Evacuation Centers
// ---------------------------------------------------------------------------
export async function getEvacuationCenters(): Promise<FetchResult<EvacuationCenter[]>> {
  if (!isSupabaseConfigured) return { data: [], isStale: false, cachedAt: null };
  return withOfflineCache<EvacuationCenter[]>(
    'evacuation_centers',
    async () => {
      const { data, error } = await supabase
        .from('evacuation_centers')
        .select('*, barangay:barangays(id, name)')
        .order('name');
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as EvacuationCenter[];
    },
    [],
  );
}

export async function createEvacuationCenter(
  payload: Omit<EvacuationCenter, 'id' | 'available_slots' | 'created_at' | 'updated_at' | 'barangay'>,
) {
  const { data, error } = await supabase
    .from('evacuation_centers')
    .insert(payload)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as EvacuationCenter;
}

export async function updateEvacuationCenter(
  id: string,
  payload: Partial<Omit<EvacuationCenter, 'id' | 'available_slots' | 'created_at' | 'updated_at' | 'barangay'>>,
) {
  const { data, error } = await supabase
    .from('evacuation_centers')
    .update(payload)
    .eq('id', id)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as EvacuationCenter;
}

export async function deleteEvacuationCenter(id: string) {
  const { error } = await supabase.from('evacuation_centers').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

// ---------------------------------------------------------------------------
// Stores (Food & Water Locations)
// ---------------------------------------------------------------------------
export async function getStores(): Promise<FetchResult<Store[]>> {
  if (!isSupabaseConfigured) return { data: [], isStale: false, cachedAt: null };
  return withOfflineCache<Store[]>(
    'stores',
    async () => {
      const { data, error } = await supabase
        .from('stores')
        .select('*, barangay:barangays(id, name), store_products(item_id, availability, item:supply_items(name))')
        .order('name');
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as Store[];
    },
    [],
  );
}

export async function createStore(
  payload: Omit<Store, 'id' | 'created_at' | 'updated_at' | 'barangay' | 'store_products'>,
  productIds?: { item_id: string; availability: 'available' | 'limited' | 'out_of_stock' }[],
) {
  const { data, error } = await supabase
    .from('stores')
    .insert(payload)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  const store = data as Store;
  if (productIds && productIds.length > 0) {
    const rows = productIds.map((p) => ({ store_id: store.id, item_id: p.item_id, availability: p.availability }));
    const { error: prodErr } = await supabase.from('store_products').insert(rows);
    if (prodErr) throw new Error(friendlyError(prodErr));
  }
  return store;
}

export async function updateStore(
  id: string,
  payload: Partial<Omit<Store, 'id' | 'created_at' | 'updated_at' | 'barangay' | 'store_products'>>,
  productIds?: { item_id: string; availability: 'available' | 'limited' | 'out_of_stock' }[],
) {
  const { data, error } = await supabase
    .from('stores')
    .update(payload)
    .eq('id', id)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  if (productIds) {
    await supabase.from('store_products').delete().eq('store_id', id);
    if (productIds.length > 0) {
      const rows = productIds.map((p) => ({ store_id: id, item_id: p.item_id, availability: p.availability }));
      const { error: prodErr } = await supabase.from('store_products').insert(rows);
      if (prodErr) throw new Error(friendlyError(prodErr));
    }
  }
  return data as Store;
}

export async function deleteStore(id: string) {
  const { error } = await supabase.from('stores').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

// ---------------------------------------------------------------------------
// Affected Areas
// ---------------------------------------------------------------------------
export async function getAffectedAreas(): Promise<FetchResult<AffectedArea[]>> {
  if (!isSupabaseConfigured) return { data: [], isStale: false, cachedAt: null };
  return withOfflineCache<AffectedArea[]>(
    'affected_areas',
    async () => {
      const { data, error } = await supabase
        .from('affected_areas')
        .select('*, barangay:barangays(id, name), event:disaster_events(name)')
        .order('date_reported', { ascending: false });
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as AffectedArea[];
    },
    [],
  );
}

export async function createAffectedArea(
  payload: Omit<AffectedArea, 'id' | 'created_at' | 'updated_at' | 'barangay' | 'event'>,
) {
  const { data, error } = await supabase
    .from('affected_areas')
    .insert(payload)
    .select('*, barangay:barangays(id, name), event:disaster_events(name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as AffectedArea;
}

export async function updateAffectedArea(
  id: string,
  payload: Partial<Omit<AffectedArea, 'id' | 'created_at' | 'updated_at' | 'barangay' | 'event'>>,
) {
  const { data, error } = await supabase
    .from('affected_areas')
    .update(payload)
    .eq('id', id)
    .select('*, barangay:barangays(id, name), event:disaster_events(name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as AffectedArea;
}

export async function deleteAffectedArea(id: string) {
  const { error } = await supabase.from('affected_areas').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

// ---------------------------------------------------------------------------
// Disaster Events
// ---------------------------------------------------------------------------
export async function getDisasterEvents(): Promise<FetchResult<DisasterEvent[]>> {
  if (!isSupabaseConfigured) return { data: [], isStale: false, cachedAt: null };
  return withOfflineCache<DisasterEvent[]>(
    'disaster_events',
    async () => {
      const { data, error } = await supabase
        .from('disaster_events')
        .select('*, event_barangays(barangay_id, barangay:barangays(id, name)), affected_areas(id, name)')
        .order('start_date', { ascending: false });
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as DisasterEvent[];
    },
    [],
  );
}

export async function createDisasterEvent(
  payload: Omit<DisasterEvent, 'id' | 'created_at' | 'updated_at' | 'event_barangays' | 'affected_areas'>,
  barangayIds: number[],
) {
  const { data, error } = await supabase.from('disaster_events').insert(payload).select('*').single();
  if (error) throw new Error(friendlyError(error));
  const event = data as DisasterEvent;
  if (barangayIds.length > 0) {
    const { error: ebErr } = await supabase
      .from('event_barangays')
      .insert(barangayIds.map((bid) => ({ event_id: event.id, barangay_id: bid })));
    if (ebErr) throw new Error(friendlyError(ebErr));
  }
  return event;
}

export async function updateDisasterEvent(
  id: string,
  payload: Partial<Omit<DisasterEvent, 'id' | 'created_at' | 'updated_at' | 'event_barangays' | 'affected_areas'>>,
  barangayIds?: number[],
) {
  const { data, error } = await supabase.from('disaster_events').update(payload).eq('id', id).select('*').single();
  if (error) throw new Error(friendlyError(error));
  if (barangayIds) {
    await supabase.from('event_barangays').delete().eq('event_id', id);
    if (barangayIds.length > 0) {
      const { error: ebErr } = await supabase
        .from('event_barangays')
        .insert(barangayIds.map((bid) => ({ event_id: id, barangay_id: bid })));
      if (ebErr) throw new Error(friendlyError(ebErr));
    }
  }
  return data as DisasterEvent;
}

export async function deleteDisasterEvent(id: string) {
  const { error } = await supabase.from('disaster_events').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

// ---------------------------------------------------------------------------
// Relief Resources (Supply Items, Center Inventory View, Transactions)
// ---------------------------------------------------------------------------
export async function getSupplyItems(): Promise<SupplyItem[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from('supply_items').select('*').order('name');
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as SupplyItem[];
}

export async function createSupplyItem(payload: Omit<SupplyItem, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase.from('supply_items').insert(payload).select('*').single();
  if (error) throw new Error(friendlyError(error));
  return data as SupplyItem;
}

export async function updateSupplyItem(
  id: string,
  payload: Partial<Omit<SupplyItem, 'id' | 'created_at' | 'updated_at'>>,
) {
  const { data, error } = await supabase.from('supply_items').update(payload).eq('id', id).select('*').single();
  if (error) throw new Error(friendlyError(error));
  return data as SupplyItem;
}

export async function deleteSupplyItem(id: string) {
  const { error } = await supabase.from('supply_items').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

export async function getCenterSupplyStatus(): Promise<FetchResult<CenterSupplyStatus[]>> {
  if (!isSupabaseConfigured) return { data: [], isStale: false, cachedAt: null };
  return withOfflineCache<CenterSupplyStatus[]>(
    'center_supply_status',
    async () => {
      const { data, error } = await supabase
        .from('v_center_supply_status')
        .select('*')
        .order('center_name');
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as CenterSupplyStatus[];
    },
    [],
  );
}

export async function getInventoryTransactions(): Promise<InventoryTransaction[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('inventory_transactions')
    .select('*, center:evacuation_centers(name), item:supply_items(name, unit)')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as InventoryTransaction[];
}

export async function createInventoryTransaction(payload: {
  center_id: string;
  item_id: string;
  transaction_type: 'stock_in' | 'stock_out' | 'adjustment';
  quantity: number;
  notes?: string | null;
}) {
  const { data, error } = await supabase
    .from('inventory_transactions')
    .insert(payload)
    .select('*, center:evacuation_centers(name), item:supply_items(name, unit)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as InventoryTransaction;
}

// ---------------------------------------------------------------------------
// Community Reports & Image Storage
// ---------------------------------------------------------------------------
export async function getCommunityReports(): Promise<CommunityReport[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('community_reports')
    .select('*, barangay:barangays(id, name), reporter:profiles!community_reports_user_id_fkey(full_name, email)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as CommunityReport[];
}

export async function getMyReports(userId: string): Promise<CommunityReport[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('community_reports')
    .select('*, barangay:barangays(id, name)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as CommunityReport[];
}

export async function getReportStatusHistory(reportId: string): Promise<ReportStatusHistory[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('report_status_history')
    .select('*')
    .eq('report_id', reportId)
    .order('changed_at', { ascending: false });
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as ReportStatusHistory[];
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadReportImage(userId: string, file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, or WebP images are allowed.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('report-images').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(friendlyError(error));
  return path;
}

export async function getSignedReportImageUrl(path: string | null): Promise<string | null> {
  if (!path || !isSupabaseConfigured) return null;
  const { data, error } = await supabase.storage.from('report-images').createSignedUrl(path, 3600);
  if (error) return null;
  return data.signedUrl;
}

export async function submitCommunityReport(payload: {
  user_id: string;
  category: CommunityReport['category'];
  title: string;
  description: string;
  barangay_id: number;
  latitude: number | null;
  longitude: number | null;
  image_path: string | null;
}) {
  const { data, error } = await supabase
    .from('community_reports')
    .insert(payload)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as CommunityReport;
}

export async function updateReportStatus(id: string, status: ReportStatus, admin_notes?: string | null) {
  const { data, error } = await supabase
    .from('community_reports')
    .update({ status, admin_notes: admin_notes ?? null })
    .eq('id', id)
    .select('*, barangay:barangays(id, name), reporter:profiles!community_reports_user_id_fkey(full_name, email)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as CommunityReport;
}

export async function deleteCommunityReport(id: string) {
  const { error } = await supabase.from('community_reports').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

// ---------------------------------------------------------------------------
// Announcements
// ---------------------------------------------------------------------------
export async function getAnnouncements(): Promise<FetchResult<Announcement[]>> {
  if (!isSupabaseConfigured) return { data: [], isStale: false, cachedAt: null };
  return withOfflineCache<Announcement[]>(
    'announcements',
    async () => {
      const { data, error } = await supabase
        .from('announcements')
        .select('*, barangay:barangays(id, name)')
        .order('published_at', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });
      if (error) throw new Error(friendlyError(error));
      return (data ?? []) as Announcement[];
    },
    [],
  );
}

export async function createAnnouncement(
  payload: Omit<Announcement, 'id' | 'created_at' | 'updated_at' | 'barangay'>,
) {
  const { data, error } = await supabase
    .from('announcements')
    .insert(payload)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as Announcement;
}

export async function updateAnnouncement(
  id: string,
  payload: Partial<Omit<Announcement, 'id' | 'created_at' | 'updated_at' | 'barangay'>>,
) {
  const { data, error } = await supabase
    .from('announcements')
    .update(payload)
    .eq('id', id)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as Announcement;
}

export async function deleteAnnouncement(id: string) {
  const { error } = await supabase.from('announcements').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
}

// ---------------------------------------------------------------------------
// Activity Logs
// ---------------------------------------------------------------------------
export async function getActivityLogs(): Promise<ActivityLog[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*, actor:profiles!activity_logs_actor_id_fkey(full_name, email, role)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as ActivityLog[];
}

export async function getMyActivityLogs(userId: string): Promise<ActivityLog[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('actor_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as ActivityLog[];
}

// ---------------------------------------------------------------------------
// User Management (Admin only)
// ---------------------------------------------------------------------------
export async function getUsers(): Promise<Profile[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('*, barangay:barangays(id, name)')
    .order('created_at', { ascending: false });
  if (error) throw new Error(friendlyError(error));
  return (data ?? []) as Profile[];
}

/**
 * Creates a new user via a secondary non-persisting Supabase client so the
 * currently signed-in Admin session is never replaced.
 */
export async function adminCreateUser(input: {
  full_name: string;
  email: string;
  password: string;
  role: Role;
  contact_number?: string | null;
  barangay_id?: number | null;
}) {
  if (!isSupabaseConfigured) throw new Error(friendlyError(null));
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const tempClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data, error } = await tempClient.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: {
        full_name: input.full_name.trim(),
        contact_number: input.contact_number?.trim() || null,
        barangay_id: input.barangay_id ?? null,
      },
    },
  });
  if (error) throw new Error(friendlyError(error));

  const newUserId = data.user?.id;
  if (newUserId && input.role === 'admin') {
    const { error: updErr } = await supabase
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', newUserId);
    if (updErr) throw new Error(friendlyError(updErr));
  }
  return data.user;
}

export async function adminSetUserBlock(userId: string, is_blocked: boolean, blocked_reason?: string | null) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ is_blocked, blocked_reason: is_blocked ? blocked_reason?.trim() || null : null })
    .eq('id', userId)
    .select('*, barangay:barangays(id, name)')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as Profile;
}

export async function adminDeleteUser(userId: string) {
  const { error } = await supabase.rpc('admin_delete_user', { target_user_id: userId });
  if (error) throw new Error(friendlyError(error));
}
