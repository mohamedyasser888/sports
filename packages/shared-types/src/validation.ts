import { z } from 'zod';

export const vehicleStatsSchema = z.object({
  speed: z.number().min(0).max(100),
  acceleration: z.number().min(0).max(100),
  handling: z.number().min(0).max(100),
  boost: z.number().min(0).max(100),
});

export const vehicleInsertSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(1000).nullable().optional(),
  model_url: z.string().min(1, 'Model URL is required'),
  thumbnail_url: z.string().nullable().optional(),
  stats: vehicleStatsSchema.default({
    speed: 50,
    acceleration: 50,
    handling: 50,
    boost: 50,
  }),
  unlock_level: z.number().int().min(1).default(1),
  price_coins: z.number().int().min(0).default(0),
  is_premium: z.boolean().default(false),
});

export const vehicleUpdateSchema = vehicleInsertSchema.partial();

export const trackDifficultySchema = z.enum(['easy', 'medium', 'hard', 'extreme']);

export const trackInsertSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(1000).nullable().optional(),
  thumbnail_url: z.string().nullable().optional(),
  model_url: z.string().min(1, 'Model URL is required'),
  difficulty: trackDifficultySchema,
  lap_count: z.number().int().min(1).max(99).default(3),
  best_lap_time_ms: z.number().int().min(0).nullable().optional(),
  unlock_level: z.number().int().min(1).default(1),
  is_active: z.boolean().default(true),
});

export const trackUpdateSchema = trackInsertSchema.partial();

export const abilityTypeSchema = z.enum(['offensive', 'defensive', 'utility']);

export const abilityEffectSchema = z.record(z.unknown());

export const abilityInsertSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(1000).nullable().optional(),
  icon_url: z.string().nullable().optional(),
  type: abilityTypeSchema,
  cooldown_ms: z.number().int().min(1000, 'Cooldown must be at least 1 second'),
  duration_ms: z.number().int().min(0).nullable().optional(),
  effect: abilityEffectSchema.default({}),
  unlock_level: z.number().int().min(1).default(1),
  price_coins: z.number().int().min(0).default(0),
});

export const abilityUpdateSchema = abilityInsertSchema.partial();

export const profileUpdateSchema = z.object({
  display_name: z.string().min(1).max(100),
  avatar_url: z.string().url().nullable().optional(),
});

export type VehicleStats = z.infer<typeof vehicleStatsSchema>;
export type VehicleInsert = z.infer<typeof vehicleInsertSchema>;
export type VehicleUpdate = z.infer<typeof vehicleUpdateSchema>;
export type TrackInsert = z.infer<typeof trackInsertSchema>;
export type TrackUpdate = z.infer<typeof trackUpdateSchema>;
export type AbilityInsert = z.infer<typeof abilityInsertSchema>;
export type AbilityUpdate = z.infer<typeof abilityUpdateSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type TrackDifficulty = z.infer<typeof trackDifficultySchema>;
export type AbilityType = z.infer<typeof abilityTypeSchema>;

export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly fieldErrors: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function formatZodError(error: z.ZodError): ValidationError {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.') || '_root';
    if (!fieldErrors[path]) {
      fieldErrors[path] = [];
    }
    fieldErrors[path].push(issue.message);
  }
  return new ValidationError('Validation failed', fieldErrors);
}

export function validate<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw formatZodError(result.error);
  }
  return result.data;
}
