import { supabase } from './supabase'
import type {
  EvacuationCenter, Store, AffectedArea, CommunityReport,
  Announcement, DashboardStats, Barangay, DisasterEvent,
  SupplyItem, CenterInventory, InventoryTransaction, StoreProduct,
  ActivityLog, ReportStatusHistory
} from '../types'

// Barangays
export const barangayService = {
  async getAll(): Promise<Barangay[]> {
    const { data } = await supabase.from('barangays').select('*').order('name')
    return data || []
  },
  async create(payload: Omit<Barangay, 'id' | 'created_at'>) {
    return supabase.from('barangays').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<Barangay>) {
    return supabase.from('barangays').update(payload).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('barangays').delete().eq('id', id)
  },
}

// Evacuation Centers
export const centerService = {
  async getAll(filters?: { barangay_id?: string; status?: string; search?: string }) {
    let q = supabase.from('evacuation_centers').select('*, barangay:barangays(*)').order('name')
    if (filters?.barangay_id) q = q.eq('barangay_id', filters.barangay_id)
    if (filters?.status) q = q.eq('status', filters.status)
    if (filters?.search) q = q.ilike('name', `%${filters.search}%`)
    const { data } = await q
    return (data || []) as EvacuationCenter[]
  },
  async getPublished(filters?: { barangay_id?: string; status?: string; search?: string }) {
    let q = supabase.from('evacuation_centers').select('*, barangay:barangays(*)').eq('is_published', true).order('name')
    if (filters?.barangay_id) q = q.eq('barangay_id', filters.barangay_id)
    if (filters?.status) q = q.eq('status', filters.status)
    if (filters?.search) q = q.ilike('name', `%${filters.search}%`)
    const { data } = await q
    return (data || []) as EvacuationCenter[]
  },
  async getById(id: string) {
    const { data } = await supabase.from('evacuation_centers').select('*, barangay:barangays(*)').eq('id', id).single()
    return data as EvacuationCenter | null
  },
  async create(payload: Omit<EvacuationCenter, 'id' | 'created_at' | 'barangay'>) {
    return supabase.from('evacuation_centers').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<EvacuationCenter>) {
    return supabase.from('evacuation_centers').update({ ...payload, last_updated: new Date().toISOString() }).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('evacuation_centers').delete().eq('id', id)
  },
}

// Stores
export const storeService = {
  async getAll(filters?: { barangay_id?: string; category?: string; search?: string }) {
    let q = supabase.from('stores').select('*, barangay:barangays(*)').order('name')
    if (filters?.barangay_id) q = q.eq('barangay_id', filters.barangay_id)
    if (filters?.category) q = q.eq('category', filters.category)
    if (filters?.search) q = q.ilike('name', `%${filters.search}%`)
    const { data } = await q
    return (data || []) as Store[]
  },
  async getPublished(filters?: { barangay_id?: string; category?: string; search?: string }) {
    let q = supabase.from('stores').select('*, barangay:barangays(*)').eq('is_published', true).order('name')
    if (filters?.barangay_id) q = q.eq('barangay_id', filters.barangay_id)
    if (filters?.category) q = q.eq('category', filters.category)
    if (filters?.search) q = q.ilike('name', `%${filters.search}%`)
    const { data } = await q
    return (data || []) as Store[]
  },
  async getById(id: string) {
    const { data } = await supabase.from('stores').select('*, barangay:barangays(*)').eq('id', id).single()
    return data as Store | null
  },
  async create(payload: Omit<Store, 'id' | 'created_at' | 'barangay'>) {
    return supabase.from('stores').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<Store>) {
    return supabase.from('stores').update(payload).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('stores').delete().eq('id', id)
  },
}

// Store Products
export const storeProductService = {
  async getByStore(storeId: string) {
    const { data } = await supabase.from('store_products').select('*, supply:supply_items(*)').eq('store_id', storeId)
    return (data || []) as StoreProduct[]
  },
  async upsert(payload: Omit<StoreProduct, 'id' | 'updated_at' | 'store' | 'supply'>) {
    return supabase.from('store_products').upsert(payload, { onConflict: 'store_id,supply_id' }).select().single()
  },
  async delete(id: string) {
    return supabase.from('store_products').delete().eq('id', id)
  },
}

// Supply Items
export const supplyService = {
  async getAll() {
    const { data } = await supabase.from('supply_items').select('*').order('name')
    return (data || []) as SupplyItem[]
  },
  async create(payload: Omit<SupplyItem, 'id' | 'created_at'>) {
    return supabase.from('supply_items').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<SupplyItem>) {
    return supabase.from('supply_items').update(payload).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('supply_items').delete().eq('id', id)
  },
}

// Center Inventory
export const inventoryService = {
  async getByCenter(centerId: string) {
    const { data } = await supabase.from('center_inventory').select('*, supply:supply_items(*), center:evacuation_centers(name)').eq('center_id', centerId)
    return (data || []) as CenterInventory[]
  },
  async getLowStock() {
    const { data } = await supabase.from('center_inventory').select('*, supply:supply_items(*), center:evacuation_centers(name)').filter('quantity', 'lte', 'minimum_stock')
    return (data || []) as CenterInventory[]
  },
  async recordTransaction(payload: Omit<InventoryTransaction, 'id' | 'created_at' | 'center' | 'supply'>) {
    return supabase.from('inventory_transactions').insert(payload).select().single()
  },
  async getTransactions(centerId: string) {
    const { data } = await supabase.from('inventory_transactions').select('*, supply:supply_items(*), center:evacuation_centers(name)').eq('center_id', centerId).order('created_at', { ascending: false })
    return (data || []) as InventoryTransaction[]
  },
}

// Disaster Events
export const eventService = {
  async getAll() {
    const { data } = await supabase.from('disaster_events').select('*').order('started_at', { ascending: false })
    return (data || []) as DisasterEvent[]
  },
  async getActive() {
    const { data } = await supabase.from('disaster_events').select('*').eq('is_active', true).order('started_at', { ascending: false })
    return (data || []) as DisasterEvent[]
  },
  async create(payload: Omit<DisasterEvent, 'id' | 'created_at'>) {
    return supabase.from('disaster_events').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<DisasterEvent>) {
    return supabase.from('disaster_events').update(payload).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('disaster_events').delete().eq('id', id)
  },
}

// Affected Areas
export const affectedAreaService = {
  async getAll(filters?: { event_id?: string; barangay_id?: string; hazard_type?: string; verification_status?: string }) {
    let q = supabase.from('affected_areas').select('*, event:disaster_events(*), barangay:barangays(*)').order('reported_at', { ascending: false })
    if (filters?.event_id) q = q.eq('event_id', filters.event_id)
    if (filters?.barangay_id) q = q.eq('barangay_id', filters.barangay_id)
    if (filters?.hazard_type) q = q.eq('hazard_type', filters.hazard_type)
    if (filters?.verification_status) q = q.eq('verification_status', filters.verification_status)
    const { data } = await q
    return (data || []) as AffectedArea[]
  },
  async getVerified() {
    const { data } = await supabase.from('affected_areas').select('*, event:disaster_events(*), barangay:barangays(*)').in('verification_status', ['verified', 'reported']).order('reported_at', { ascending: false })
    return (data || []) as AffectedArea[]
  },
  async create(payload: Omit<AffectedArea, 'id' | 'created_at' | 'event' | 'barangay'>) {
    return supabase.from('affected_areas').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<AffectedArea>) {
    return supabase.from('affected_areas').update(payload).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('affected_areas').delete().eq('id', id)
  },
}

// Community Reports
export const reportService = {
  async getAll(filters?: { status?: string; category?: string; barangay_id?: string }) {
    let q = supabase.from('community_reports').select('*, barangay:barangays(*), profile:profiles(full_name, email)').order('created_at', { ascending: false })
    if (filters?.status) q = q.eq('status', filters.status)
    if (filters?.category) q = q.eq('category', filters.category)
    if (filters?.barangay_id) q = q.eq('barangay_id', filters.barangay_id)
    const { data } = await q
    return (data || []) as CommunityReport[]
  },
  async getMyReports(userId: string) {
    const { data } = await supabase.from('community_reports').select('*, barangay:barangays(*)').eq('user_id', userId).order('created_at', { ascending: false })
    return (data || []) as CommunityReport[]
  },
  async create(payload: Omit<CommunityReport, 'id' | 'created_at' | 'updated_at' | 'barangay' | 'profile'>) {
    return supabase.from('community_reports').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<CommunityReport>) {
    return supabase.from('community_reports').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('community_reports').delete().eq('id', id)
  },
  async getStatusHistory(reportId: string) {
    const { data } = await supabase.from('report_status_history').select('*').eq('report_id', reportId).order('created_at', { ascending: false })
    return (data || []) as ReportStatusHistory[]
  },
}

// Announcements
export const announcementService = {
  async getAll() {
    const { data } = await supabase.from('announcements').select('*, event:disaster_events(name)').order('created_at', { ascending: false })
    return (data || []) as Announcement[]
  },
  async getPublished() {
    const now = new Date().toISOString()
    const { data } = await supabase.from('announcements').select('*, event:disaster_events(name)').eq('is_published', true).or(`expires_at.is.null,expires_at.gt.${now}`).order('created_at', { ascending: false })
    return (data || []) as Announcement[]
  },
  async create(payload: Omit<Announcement, 'id' | 'created_at' | 'event'>) {
    return supabase.from('announcements').insert(payload).select().single()
  },
  async update(id: string, payload: Partial<Announcement>) {
    return supabase.from('announcements').update(payload).eq('id', id).select().single()
  },
  async delete(id: string) {
    return supabase.from('announcements').delete().eq('id', id)
  },
}

// Dashboard Stats
export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const [centers, areas, reports, stores, supplies, users] = await Promise.all([
      supabase.from('evacuation_centers').select('status', { count: 'exact' }),
      supabase.from('affected_areas').select('verification_status', { count: 'exact' }),
      supabase.from('community_reports').select('status', { count: 'exact' }).eq('status', 'pending'),
      supabase.from('stores').select('id', { count: 'exact' }),
      supabase.from('supply_items').select('id', { count: 'exact' }),
      supabase.from('profiles').select('id', { count: 'exact' }).eq('role', 'user'),
    ])
    const centersData = centers.data || []
    return {
      total_centers: centersData.length,
      available_centers: centersData.filter(c => c.status === 'available').length,
      nearly_full_centers: centersData.filter(c => c.status === 'nearly_full').length,
      full_centers: centersData.filter(c => c.status === 'full').length,
      total_affected_areas: areas.count || 0,
      verified_affected_areas: (areas.data || []).filter((a: any) => a.verification_status === 'verified').length,
      pending_reports: reports.count || 0,
      total_stores: stores.count || 0,
      total_supply_types: supplies.count || 0,
      low_stock_items: 0,
      total_users: users.count || 0,
    }
  },

  async getReportsByStatus() {
    const { data } = await supabase.from('community_reports').select('status')
    const counts: Record<string, number> = {}
    ;(data || []).forEach((r: any) => { counts[r.status] = (counts[r.status] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  },

  async getAreasByHazard() {
    const { data } = await supabase.from('affected_areas').select('hazard_type')
    const counts: Record<string, number> = {}
    ;(data || []).forEach((a: any) => { counts[a.hazard_type] = (counts[a.hazard_type] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  },
}

// Activity Logs
export const logService = {
  async getRecent(limit = 50) {
    const { data } = await supabase.from('activity_logs').select('*, profile:profiles(full_name, email)').order('created_at', { ascending: false }).limit(limit)
    return (data || []) as ActivityLog[]
  },
  async log(action: string, tableName?: string, recordId?: string, details?: object) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('activity_logs').insert({ user_id: user.id, action, table_name: tableName, record_id: recordId, details })
  },
}
