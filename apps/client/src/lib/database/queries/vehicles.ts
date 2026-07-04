import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@shared-types/database';
import {
  validate,
  vehicleInsertSchema,
  vehicleUpdateSchema,
  type VehicleInsert,
  type VehicleUpdate,
} from '@shared-types/validation';

type Vehicle = Database['public']['Tables']['vehicles']['Row'];

export async function getVehicles(supabase: SupabaseClient<Database>): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('unlock_level', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getVehicleById(
  supabase: SupabaseClient<Database>,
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
  supabase: SupabaseClient<Database>,
  input: unknown
): Promise<Vehicle> {
  const validated = validate(vehicleInsertSchema, input) as VehicleInsert;

  const { data, error } = await supabase.from('vehicles').insert(validated).select().single();

  if (error) throw error;
  return data;
}

export async function updateVehicle(
  supabase: SupabaseClient<Database>,
  id: string,
  input: unknown
): Promise<Vehicle> {
  const validated = validate(vehicleUpdateSchema, input) as VehicleUpdate;

  const { data, error } = await supabase
    .from('vehicles')
    .update(validated)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteVehicle(supabase: SupabaseClient<Database>, id: string): Promise<void> {
  const { error } = await supabase.from('vehicles').delete().eq('id', id);
  if (error) throw error;
}
