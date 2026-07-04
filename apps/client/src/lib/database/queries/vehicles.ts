import type { Database } from '@shared-types/database';
import { createClient } from '@/lib/supabase/client';

type SupabaseDatabaseClient = ReturnType<typeof createClient>;
import {
  validate,
  vehicleInsertSchema,
  vehicleUpdateSchema,
  type VehicleInsert,
  type VehicleUpdate,
} from '@shared-types/validation';

type Vehicle = Database['public']['Tables']['vehicles']['Row'];

export async function getVehicles(supabase: SupabaseDatabaseClient): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('unlock_level', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getVehicleById(
  supabase: SupabaseDatabaseClient,
  id: string
): Promise<Vehicle | null> {
  const { data, error } = await supabase.from('vehicles').select('*').eq('id', id).single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function createVehicle(
  supabase: SupabaseDatabaseClient,
  input: unknown
): Promise<Vehicle> {
  const validated = validate(vehicleInsertSchema, input) as VehicleInsert;

  const { data, error } = await supabase.from('vehicles').insert(validated as never).select().single();

  if (error) throw error;
  return data;
}

export async function updateVehicle(
  supabase: SupabaseDatabaseClient,
  id: string,
  input: unknown
): Promise<Vehicle> {
  const validated = validate(vehicleUpdateSchema, input) as VehicleUpdate;

  const { data, error } = await supabase
    .from('vehicles')
    .update(validated as never)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteVehicle(supabase: SupabaseDatabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from('vehicles').delete().eq('id', id);
  if (error) throw error;
}
