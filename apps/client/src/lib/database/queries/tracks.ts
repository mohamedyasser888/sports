import type { Database } from '@shared-types/database';
import { createClient } from '@/lib/supabase/client';

type SupabaseDatabaseClient = ReturnType<typeof createClient>;
import {
  validate,
  trackInsertSchema,
  trackUpdateSchema,
  type TrackInsert,
  type TrackUpdate,
} from '@shared-types/validation';

type Track = Database['public']['Tables']['tracks']['Row'];

export async function getTracks(supabase: SupabaseDatabaseClient): Promise<Track[]> {
  const { data, error } = await supabase
    .from('tracks')
    .select('*')
    .order('unlock_level', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getActiveTracks(supabase: SupabaseDatabaseClient): Promise<Track[]> {
  const { data, error } = await supabase
    .from('tracks')
    .select('*')
    .eq('is_active', true)
    .order('unlock_level', { ascending: true });

  if (error) throw error;
  return data;
}

export async function getTrackById(
  supabase: SupabaseDatabaseClient,
  id: string
): Promise<Track | null> {
  const { data, error } = await supabase.from('tracks').select('*').eq('id', id).single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function createTrack(
  supabase: SupabaseDatabaseClient,
  input: unknown
): Promise<Track> {
  const validated = validate(trackInsertSchema, input) as TrackInsert;

  const { data, error } = await supabase.from('tracks').insert(validated as never).select().single();

  if (error) throw error;
  return data;
}

export async function updateTrack(
  supabase: SupabaseDatabaseClient,
  id: string,
  input: unknown
): Promise<Track> {
  const validated = validate(trackUpdateSchema, input) as TrackUpdate;

  const { data, error } = await supabase
    .from('tracks')
    .update(validated as never)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTrack(supabase: SupabaseDatabaseClient, id: string): Promise<void> {
  const { error } = await supabase.from('tracks').delete().eq('id', id);
  if (error) throw error;
}
