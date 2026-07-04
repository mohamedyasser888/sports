'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { abilityInsertSchema, type AbilityInsert } from '@shared-types/validation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const abilityFormSchema = abilityInsertSchema.extend({
  effectJson: z.string().min(1, 'Effect JSON is required'),
});

type AbilityFormData = z.infer<typeof abilityFormSchema>;

interface AbilityFormProps {
  defaultValues?: Partial<AbilityInsert>;
  onSubmit: (data: AbilityInsert) => Promise<void>;
  submitLabel?: string;
}

export function AbilityForm({ defaultValues, onSubmit, submitLabel = 'Save' }: AbilityFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<AbilityFormData>({
    resolver: zodResolver(abilityFormSchema),
    defaultValues: {
      name: '',
      description: '',
      icon_url: '',
      type: 'offensive',
      cooldown_ms: 5000,
      duration_ms: null,
      effect: {},
      unlock_level: 1,
      price_coins: 0,
      ...defaultValues,
      effectJson: defaultValues?.effect
        ? JSON.stringify(defaultValues.effect, null, 2)
        : '{}',
    },
  });

  const onFormSubmit = async (data: AbilityFormData) => {
    try {
      const effect = JSON.parse(data.effectJson);
      const { effectJson, ...rest } = data;
      void effectJson;
      await onSubmit({ ...rest, effect });
    } catch (err: unknown) {
      const message =
        err instanceof SyntaxError
          ? 'Invalid JSON in effect field'
          : err instanceof Error
            ? err.message
            : 'Failed to save ability';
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
      <Input label="Icon URL" {...register('icon_url')} />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
          <select
            {...register('type')}
            className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="offensive">Offensive</option>
            <option value="defensive">Defensive</option>
            <option value="utility">Utility</option>
          </select>
        </div>
        <Input
          label="Cooldown (ms)"
          type="number"
          {...register('cooldown_ms', { valueAsNumber: true })}
          error={errors.cooldown_ms?.message}
        />
      </div>

      <Input
        label="Duration (ms, optional)"
        type="number"
        {...register('duration_ms', { valueAsNumber: true })}
      />

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Effect (JSON)</label>
        <textarea
          {...register('effectJson')}
          className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          rows={4}
        />
        {errors.effectJson && (
          <p className="text-red-500 text-sm mt-1">{errors.effectJson.message}</p>
        )}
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

      {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}
