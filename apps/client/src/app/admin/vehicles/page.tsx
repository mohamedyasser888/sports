'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  logAdminAction,
} from '@/lib/database';
import type { Database } from '@shared-types/database';
import type { VehicleInsert } from '@shared-types/validation';
import { DataTable } from '@/components/admin/DataTable';
import { Modal } from '@/components/admin/Modal';
import { VehicleForm } from '@/components/admin/VehicleForm';
import { Button } from '@/components/ui/Button';

type Vehicle = Database['public']['Tables']['vehicles']['Row'];

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const supabase = createClient();

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getVehicles(supabase);
      setVehicles(data);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const handleCreate = async (data: VehicleInsert) => {
    const vehicle = await createVehicle(supabase, data);
    await logAdminAction(supabase, 'create_vehicle', 'vehicle', vehicle.id, { name: data.name });
    setModalOpen(false);
    await loadVehicles();
  };

  const handleUpdate = async (data: VehicleInsert) => {
    if (!editingVehicle) return;
    await updateVehicle(supabase, editingVehicle.id, data);
    await logAdminAction(supabase, 'update_vehicle', 'vehicle', editingVehicle.id, {
      name: data.name,
    });
    setEditingVehicle(null);
    await loadVehicles();
  };

  const handleDelete = async (vehicle: Vehicle) => {
    await deleteVehicle(supabase, vehicle.id);
    await logAdminAction(supabase, 'delete_vehicle', 'vehicle', vehicle.id, { name: vehicle.name });
    await loadVehicles();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Vehicles</h1>
          <p className="text-gray-400 mt-1">Manage racing vehicles and their stats</p>
        </div>
        <Button
          onClick={() => {
            setEditingVehicle(null);
            setModalOpen(true);
          }}
        >
          Add Vehicle
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading vehicles...</div>
      ) : (
        <DataTable
          keyField="id"
          data={vehicles}
          columns={[
            { key: 'name', label: 'Name' },
            {
              key: 'stats',
              label: 'Speed',
              render: (v) => {
                const stats = v.stats as { speed?: number };
                return stats?.speed ?? '—';
              },
            },
            { key: 'unlock_level', label: 'Unlock Level' },
            { key: 'price_coins', label: 'Price' },
            {
              key: 'is_premium',
              label: 'Premium',
              render: (v) => (v.is_premium ? 'Yes' : 'No'),
            },
          ]}
          onEdit={(vehicle) => {
            setEditingVehicle(vehicle);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingVehicle(null);
        }}
        title={editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
      >
        <VehicleForm
          key={editingVehicle?.id ?? 'new'}
          defaultValues={
            editingVehicle
              ? {
                  name: editingVehicle.name,
                  description: editingVehicle.description,
                  model_url: editingVehicle.model_url,
                  thumbnail_url: editingVehicle.thumbnail_url,
                  stats: editingVehicle.stats as VehicleInsert['stats'],
                  unlock_level: editingVehicle.unlock_level,
                  price_coins: editingVehicle.price_coins,
                  is_premium: editingVehicle.is_premium,
                }
              : undefined
          }
          onSubmit={editingVehicle ? handleUpdate : handleCreate}
          submitLabel={editingVehicle ? 'Update Vehicle' : 'Create Vehicle'}
        />
      </Modal>
    </div>
  );
}
