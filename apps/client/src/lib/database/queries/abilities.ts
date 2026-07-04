import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@shared-types/database';
import {
  validate,
  abilityInsertSchema,
  abilityUpdateSchema,
  type AbilityInsert,
  type AbilityUpdate,
} from '@shared-types/validation';

type Ability = Database['public']['Tables']['magical_abilities']['Row'];

export async function getAbilities(supabase: SupabaseClient<Database>): Promise<Ability[]> {
  const { data, error } = await supabase
    .from('magical_abilities')
    .select('*')
    .order('unlock_level', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAbilityById(
  supabase: SupabaseClient<Database>,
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
  supabase: SupabaseClient<Database>,
  input: unknown
): Promise<Ability> {
  const validated = validate(abilityInsertSchema, input) as AbilityInsert;

  const { data, error } = await supabase
    .from('magical_abilities')
    .insert(validated)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateAbility(
  supabase: SupabaseClient<Database>,
  id: string,
  input: unknown
): Promise<Ability> {
  const validated = validate(abilityUpdateSchema, input) as AbilityUpdate;

  const { data, error } = await supabase
    .from('magical_abilities')
    .update(validated)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAbility(supabase: SupabaseClient<Database>, id: string): Promise<void> {
  const { error } = await supabase.from('magical_abilities').delete().eq('id', id);
  if (error) throw error;
}
