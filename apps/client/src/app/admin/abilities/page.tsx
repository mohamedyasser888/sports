'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  getAbilities,
  createAbility,
  updateAbility,
  deleteAbility,
  logAdminAction,
} from '@/lib/database';
import type { Database } from '@shared-types/database';
import type { AbilityInsert } from '@shared-types/validation';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/admin/Modal';
import { AbilityForm } from '@/components/admin/AbilityForm';
import { Button } from '@/components/ui/Button';

type Ability = Database['public']['Tables']['magical_abilities']['Row'];

export default function AdminAbilitiesPage() {
  const [abilities, setAbilities] = useState<Ability[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAbility, setEditingAbility] = useState<Ability | null>(null);
  const supabase = createClient();

  const loadAbilities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAbilities(supabase);
      setAbilities(data);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadAbilities();
  }, [loadAbilities]);

  const handleCreate = async (data: AbilityInsert) => {
    const ability = await createAbility(supabase, data);
    await logAdminAction(supabase, 'create_ability', 'ability', ability.id, { name: data.name });
    setModalOpen(false);
    await loadAbilities();
  };

  const handleUpdate = async (data: AbilityInsert) => {
    if (!editingAbility) return;
    await updateAbility(supabase, editingAbility.id, data);
    await logAdminAction(supabase, 'update_ability', 'ability', editingAbility.id, {
      name: data.name,
    });
    setEditingAbility(null);
    setModalOpen(false);
    await loadAbilities();
  };

  const handleDelete = async (ability: Ability) => {
    await deleteAbility(supabase, ability.id);
    await logAdminAction(supabase, 'delete_ability', 'ability', ability.id, {
      name: ability.name,
    });
    await loadAbilities();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Abilities</h1>
          <p className="text-gray-400 mt-1">Manage magical abilities and their effects</p>
        </div>
        <Button
          onClick={() => {
            setEditingAbility(null);
            setModalOpen(true);
          }}
        >
          Add Ability
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading abilities...</div>
      ) : (
        <DataTable
          keyField="id"
          data={abilities}
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'type', label: 'Type' },
            {
              key: 'cooldown_ms',
              label: 'Cooldown',
              render: (a) => `${(a.cooldown_ms as number) / 1000}s`,
            },
            { key: 'unlock_level', label: 'Unlock Level' },
            { key: 'price_coins', label: 'Price' },
          ]}
          onEdit={(ability) => {
            setEditingAbility(ability);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingAbility(null);
        }}
        title={editingAbility ? 'Edit Ability' : 'Add Ability'}
      >
        <AbilityForm
          key={editingAbility?.id ?? 'new'}
          defaultValues={
            editingAbility
              ? {
                  name: editingAbility.name,
                  description: editingAbility.description,
                  icon_url: editingAbility.icon_url,
                  type: editingAbility.type as AbilityInsert['type'],
                  cooldown_ms: editingAbility.cooldown_ms,
                  duration_ms: editingAbility.duration_ms,
                  effect: editingAbility.effect as Record<string, unknown>,
                  unlock_level: editingAbility.unlock_level,
                  price_coins: editingAbility.price_coins,
                }
              : undefined
          }
          onSubmit={editingAbility ? handleUpdate : handleCreate}
          submitLabel={editingAbility ? 'Update Ability' : 'Create Ability'}
        />
      </Modal>
    </div>
  );
}
