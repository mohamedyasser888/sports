import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@shared-types/database';

export async function isUserAdmin(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('users')
    .select('is_admin')
    .eq('id', userId)
    .single();

  if (error) return false;
  return data?.is_admin ?? false;
}

export async function logAdminAction(
  supabase: SupabaseClient<Database>,
  action: string,
  targetType?: string,
  targetId?: string,
  details?: Record<string, unknown>
): Promise<void> {
  const { error } = await supabase.rpc('log_admin_action', {
    p_action: action,
    p_target_type: targetType ?? null,
    p_target_id: targetId ?? null,
    p_details: details ?? {},
  });

  if (error) throw error;
}
