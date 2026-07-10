'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  getTracks,
  createTrack,
  updateTrack,
  deleteTrack,
  logAdminAction,
} from '@/lib/database';
import type { Database } from '@shared-types/database';
import type { TrackInsert } from '@shared-types/validation';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/admin/Modal';
import { TrackForm } from '@/components/admin/TrackForm';
import { Button } from '@/components/ui/Button';

type Track = Database['public']['Tables']['tracks']['Row'];

export default function AdminTracksPage() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const supabase = createClient();

  const loadTracks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTracks(supabase);
      setTracks(data);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadTracks();
  }, [loadTracks]);

  const handleCreate = async (data: TrackInsert) => {
    const track = await createTrack(supabase, data);
    await logAdminAction(supabase, 'create_track', 'track', track.id, { name: data.name });
    setModalOpen(false);
    await loadTracks();
  };

  const handleUpdate = async (data: TrackInsert) => {
    if (!editingTrack) return;
    await updateTrack(supabase, editingTrack.id, data);
    await logAdminAction(supabase, 'update_track', 'track', editingTrack.id, { name: data.name });
    setEditingTrack(null);
    setModalOpen(false);
    await loadTracks();
  };

  const handleDelete = async (track: Track) => {
    await deleteTrack(supabase, track.id);
    await logAdminAction(supabase, 'delete_track', 'track', track.id, { name: track.name });
    await loadTracks();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Tracks</h1>
          <p className="text-gray-400 mt-1">Manage racing tracks and difficulty settings</p>
        </div>
        <Button
          onClick={() => {
            setEditingTrack(null);
            setModalOpen(true);
          }}
        >
          Add Track
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading tracks...</div>
      ) : (
        <DataTable
          keyField="id"
          data={tracks}
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'difficulty', label: 'Difficulty' },
            { key: 'lap_count', label: 'Laps' },
            { key: 'unlock_level', label: 'Unlock Level' },
            {
              key: 'is_active',
              label: 'Active',
              render: (t) => (t.is_active ? 'Yes' : 'No'),
            },
          ]}
          onEdit={(track) => {
            setEditingTrack(track);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTrack(null);
        }}
        title={editingTrack ? 'Edit Track' : 'Add Track'}
      >
        <TrackForm
          key={editingTrack?.id ?? 'new'}
          defaultValues={
            editingTrack
              ? {
                  name: editingTrack.name,
                  description: editingTrack.description,
                  model_url: editingTrack.model_url,
                  thumbnail_url: editingTrack.thumbnail_url,
                  difficulty: editingTrack.difficulty as TrackInsert['difficulty'],
                  lap_count: editingTrack.lap_count,
                  unlock_level: editingTrack.unlock_level,
                  is_active: editingTrack.is_active,
                }
              : undefined
          }
          onSubmit={editingTrack ? handleUpdate : handleCreate}
          submitLabel={editingTrack ? 'Update Track' : 'Create Track'}
        />
      </Modal>
    </div>
  );
}
