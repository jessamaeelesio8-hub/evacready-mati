import { supabase, isSupabaseConfigured, friendlyError } from '../supabase/client';
import type { Profile } from '../../types/models';

export interface RegisterInput {
  full_name: string;
  email: string;
  password: string;
  contact_number?: string;
  barangay_id?: number | null;
}

export async function signIn(email: string, password: string) {
  if (!isSupabaseConfigured) {
    throw new Error(friendlyError(null));
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(friendlyError(error));
  return data;
}

/**
 * Public registration always creates a STANDARD USER account.
 * The DB trigger `handle_new_user()` hardcodes `role = 'standard_user'`.
 */
export async function signUpStandardUser(input: RegisterInput) {
  if (!isSupabaseConfigured) {
    throw new Error(friendlyError(null));
  }
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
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
  return data;
}

export async function signOut() {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(friendlyError(error));
}

export async function requestPasswordReset(email: string) {
  if (!isSupabaseConfigured) {
    throw new Error(friendlyError(null));
  }
  const redirectTo = `${window.location.origin}/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw new Error(friendlyError(error));
}

export async function updatePassword(newPassword: string) {
  if (!isSupabaseConfigured) {
    throw new Error(friendlyError(null));
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(friendlyError(error));
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw new Error(friendlyError(error));
  return data as Profile | null;
}

export async function updateOwnProfile(
  userId: string,
  updates: { full_name: string; contact_number: string | null; barangay_id: number | null },
): Promise<Profile> {
  if (!isSupabaseConfigured) {
    throw new Error(friendlyError(null));
  }
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: updates.full_name.trim(),
      contact_number: updates.contact_number?.trim() || null,
      barangay_id: updates.barangay_id,
    })
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(friendlyError(error));
  return data as Profile;
}
