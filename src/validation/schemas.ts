import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signUpSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm_password: z.string(),
}).refine(d => d.password === d.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

export const centerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  barangay_id: z.string().uuid('Select a barangay'),
  address: z.string().min(5, 'Address is required'),
  latitude: z.coerce.number().min(6.5, 'Must be within Mati City').max(7.5, 'Must be within Mati City'),
  longitude: z.coerce.number().min(126.0, 'Must be within Mati City').max(126.5, 'Must be within Mati City'),
  contact_number: z.string().optional(),
  max_capacity: z.coerce.number().int().positive('Capacity must be positive'),
  current_occupancy: z.coerce.number().int().min(0, 'Cannot be negative'),
  facilities: z.array(z.string()).default([]),
  status: z.enum(['available', 'nearly_full', 'full', 'unavailable']),
  is_published: z.boolean().default(false),
}).refine(d => d.current_occupancy <= d.max_capacity, {
  message: 'Occupancy cannot exceed capacity',
  path: ['current_occupancy'],
})

export const storeSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  category: z.enum(['grocery', 'market', 'sari_sari', 'food_store', 'water_refilling', 'water_supplier', 'other']),
  barangay_id: z.string().uuid('Select a barangay'),
  address: z.string().min(5, 'Address is required'),
  latitude: z.coerce.number().min(6.5).max(7.5),
  longitude: z.coerce.number().min(126.0).max(126.5),
  contact_number: z.string().optional(),
  operating_hours: z.string().optional(),
  description: z.string().optional(),
  is_verified: z.boolean().default(false),
  is_published: z.boolean().default(false),
})

export const reportSchema = z.object({
  title: z.string().min(5, 'Title is required'),
  category: z.enum(['flooding', 'landslide', 'blocked_road', 'damaged_infrastructure', 'relief_shortage', 'water_shortage', 'incorrect_info', 'other']),
  description: z.string().min(10, 'Please provide more detail'),
  barangay_id: z.string().uuid('Select a barangay'),
  latitude: z.coerce.number().optional().or(z.literal('')).transform(v => v === '' ? undefined : v as number | undefined),
  longitude: z.coerce.number().optional().or(z.literal('')).transform(v => v === '' ? undefined : v as number | undefined),
})

export const announcementSchema = z.object({
  title: z.string().min(5, 'Title is required'),
  description: z.string().min(10, 'Description is required'),
  category: z.enum(['evacuation_notice', 'typhoon_advisory', 'flood_warning', 'landslide_warning', 'relief_distribution', 'center_update', 'general']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  event_id: z.string().uuid().optional().nullable(),
  is_published: z.boolean().default(false),
  expires_at: z.string().optional().nullable(),
})

export const affectedAreaSchema = z.object({
  event_id: z.string().uuid('Select a disaster event'),
  barangay_id: z.string().uuid('Select a barangay'),
  name: z.string().min(3, 'Name is required'),
  hazard_type: z.enum(['flooding', 'landslide', 'road_damage', 'fallen_trees', 'storm_damage', 'other']),
  severity: z.enum(['low', 'moderate', 'high', 'critical']),
  description: z.string().optional(),
  latitude: z.coerce.number().min(6.5).max(7.5),
  longitude: z.coerce.number().min(126.0).max(126.5),
  verification_status: z.enum(['reported', 'verified', 'resolved', 'rejected']),
})

export const disasterEventSchema = z.object({
  name: z.string().min(3, 'Name is required'),
  event_type: z.enum(['typhoon', 'flood', 'landslide', 'severe_weather', 'other']),
  description: z.string().optional(),
  started_at: z.string().min(1, 'Start date is required'),
  ended_at: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
})

export const inventoryTxSchema = z.object({
  center_id: z.string().uuid('Select a center'),
  supply_id: z.string().uuid('Select a supply'),
  transaction_type: z.enum(['incoming', 'outgoing']),
  quantity: z.coerce.number().int().positive('Must be positive'),
  notes: z.string().optional(),
})

export type LoginInput = z.infer<typeof loginSchema>
export type SignUpInput = z.infer<typeof signUpSchema>
export type CenterInput = z.infer<typeof centerSchema>
export type StoreInput = z.infer<typeof storeSchema>
export type ReportInput = z.infer<typeof reportSchema>
export type AnnouncementInput = z.infer<typeof announcementSchema>
export type AffectedAreaInput = z.infer<typeof affectedAreaSchema>
export type DisasterEventInput = z.infer<typeof disasterEventSchema>
export type InventoryTxInput = z.infer<typeof inventoryTxSchema>
