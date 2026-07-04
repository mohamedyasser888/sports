import { createClient } from '@/lib/supabase/client';

type SupabaseDatabaseClient = ReturnType<typeof createClient>;

export async function isUserAdmin(
  supabase: SupabaseDatabaseClient,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('users')
    .select('is_admin')
    .eq('id', userId)
    .single();

  if (error) return false;
  return Boolean((data as { is_admin?: boolean } | null | undefined)?.is_admin);
}

export async function logAdminAction(
  supabase: SupabaseDatabaseClient,
  action: string,
  targetType?: string,
  targetId?: string,
  details?: Record<string, unknown>
): Promise<void> {
  const rpcResult = (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => { error: unknown })('log_admin_action', {
    p_action: action,
    p_target_type: targetType ?? null,
    p_target_id: targetId ?? null,
    p_details: details ?? {},
  });
  const { error } = rpcResult;

  if (error) throw error;
}
