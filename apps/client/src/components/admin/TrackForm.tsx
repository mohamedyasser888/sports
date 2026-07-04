'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { trackInsertSchema, type TrackInsert } from '@shared-types/validation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface TrackFormProps {
  defaultValues?: Partial<TrackInsert>;
  onSubmit: (data: TrackInsert) => Promise<void>;
  submitLabel?: string;
}

export function TrackForm({ defaultValues, onSubmit, submitLabel = 'Save' }: TrackFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<TrackInsert>({
    resolver: zodResolver(trackInsertSchema),
    defaultValues: {
      name: '',
      description: '',
      model_url: '',
      thumbnail_url: '',
      difficulty: 'easy',
      lap_count: 3,
      unlock_level: 1,
      is_active: true,
      ...defaultValues,
    },
  });

  const onFormSubmit = async (data: TrackInsert) => {
    try {
      await onSubmit(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save track';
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
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Difficulty</label>
          <select
            {...register('difficulty')}
            className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="extreme">Extreme</option>
          </select>
          {errors.difficulty && (
            <p className="text-red-500 text-sm mt-1">{errors.difficulty.message}</p>
          )}
        </div>
        <Input
          label="Lap Count"
          type="number"
          {...register('lap_count', { valueAsNumber: true })}
          error={errors.lap_count?.message}
        />
      </div>

      <Input
        label="Unlock Level"
        type="number"
        {...register('unlock_level', { valueAsNumber: true })}
        error={errors.unlock_level?.message}
      />

      <label className="flex items-center gap-2 text-sm text-gray-300">
        <input type="checkbox" {...register('is_active')} className="rounded" />
        Active track
      </label>

      {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}
