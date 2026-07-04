'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleInsertSchema, type VehicleInsert } from '@shared-types/validation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface VehicleFormProps {
  defaultValues?: Partial<VehicleInsert>;
  onSubmit: (data: VehicleInsert) => Promise<void>;
  submitLabel?: string;
}

export function VehicleForm({ defaultValues, onSubmit, submitLabel = 'Save' }: VehicleFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<VehicleInsert>({
    resolver: zodResolver(vehicleInsertSchema),
    defaultValues: {
      name: '',
      description: '',
      model_url: '',
      thumbnail_url: '',
      stats: { speed: 50, acceleration: 50, handling: 50, boost: 50 },
      unlock_level: 1,
      price_coins: 0,
      is_premium: false,
      ...defaultValues,
    },
  });

  const onFormSubmit = async (data: VehicleInsert) => {
    try {
      await onSubmit(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save vehicle';
      setError('root', { message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <Input label="Name" {...register('name')} error={errors.name?.message} />
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
        <textarea
          {...register('description')}
          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          rows={3}
        />
      </div>
      <Input label="Model URL" {...register('model_url')} error={errors.model_url?.message} />
      <Input label="Thumbnail URL" {...register('thumbnail_url')} />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Speed"
          type="number"
          {...register('stats.speed', { valueAsNumber: true })}
          error={errors.stats?.speed?.message}
        />
        <Input
          label="Acceleration"
          type="number"
          {...register('stats.acceleration', { valueAsNumber: true })}
          error={errors.stats?.acceleration?.message}
        />
        <Input
          label="Handling"
          type="number"
          {...register('stats.handling', { valueAsNumber: true })}
          error={errors.stats?.handling?.message}
        />
        <Input
          label="Boost"
          type="number"
          {...register('stats.boost', { valueAsNumber: true })}
          error={errors.stats?.boost?.message}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Unlock Level"
          type="number"
          {...register('unlock_level', { valueAsNumber: true })}
          error={errors.unlock_level?.message}
        />
        <Input
          label="Price (coins)"
          type="number"
          {...register('price_coins', { valueAsNumber: true })}
          error={errors.price_coins?.message}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-300">
        <input type="checkbox" {...register('is_premium')} className="rounded" />
        Premium vehicle
      </label>

      {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}
