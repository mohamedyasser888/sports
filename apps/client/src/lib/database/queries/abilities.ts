import type { Database } from '@shared-types/database';
import { createClient } from '@/lib/supabase/client';

type SupabaseDatabaseClient = ReturnType<typeof createClient>;
import {
  validate,
  abilityInsertSchema,
  abilityUpdateSchema,
  type AbilityInsert,
  type AbilityUpdate,
} from '@shared-types/validation';

type Ability = Database['public']['Tables']['magical_abilities']['Row'];

export async function getAbilities(supabase: SupabaseDatabaseClient): Promise<Ability[]> {
  const { data, error } = await supabase
    .from('magical_abilities')
    .select('*')
    .order('unlock_level', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAbilityById(
  supabase: SupabaseDatabaseClient,
  id: string
): Promise<Ability | null> {
  const { data, error } = await supabase
    .from('magical_abilities')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function createAbility(
  supabase: SupabaseDatabaseClient,
  input: unknown
): Promise<Ability> {
  const validated = validate(abilityInsertSchema, input) as AbilityInsert;

  const { data, error } = await supabase
    .from('magical_abilities')
    .insert(validated as never)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateAbility(
  supabase: SupabaseDatabaseClient,
  id: string,
  input: unknown
): Promise<Ability> {
  const validated = validate(abilityUpdateSchema, input) as AbilityUpdate;

  const { data, error } = await supabase
    .from('magical_abilities')
    .update(validated as never)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAbility(supabase: SupabaseDatabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from('magical_abilities').delete().eq('id', id);
  if (error) throw error;
}
