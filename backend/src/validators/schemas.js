import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const predictSchema = z.object({
  brand: z.string().min(1),
  model: z.string().min(1),
  vehicle_age: z.coerce.number().int().min(0).max(50),
  km_driven: z.coerce.number().min(0).max(2000000),
  seller_type: z.string().min(1),
  fuel_type: z.string().min(1),
  transmission_type: z.string().min(1),
  mileage: z.coerce.number().positive().max(100),
  engine: z.coerce.number().positive().max(10000),
  max_power: z.coerce.number().positive().max(2000),
  seats: z.coerce.number().int().min(2).max(14),
});

export const recommendSchema = z
  .object({
    min_budget: z.coerce.number().min(0).nullable().optional(),
    max_budget: z.coerce.number().min(0).nullable().optional(),
    brands: z.array(z.string()).nullable().optional(),
    models: z.array(z.string()).nullable().optional(),
    fuel_type: z.string().nullable().optional(),
    transmission_type: z.string().nullable().optional(),
    min_mileage: z.coerce.number().min(0).nullable().optional(),
    engine: z.coerce.number().positive().nullable().optional(),
    max_power: z.coerce.number().positive().nullable().optional(),
    max_km: z.coerce.number().min(0).nullable().optional(),
    max_age: z.coerce.number().int().min(0).nullable().optional(),
    seats: z.coerce.number().int().min(2).nullable().optional(),
    top_k: z.coerce.number().int().min(1).max(30).default(10),
    allow_relaxed: z.boolean().default(false),
    diversify: z.boolean().default(true),
    max_per_model: z.coerce.number().int().min(1).max(10).default(2),
    sort_by: z.enum(['relevance', 'price_asc', 'price_desc', 'age_asc', 'mileage_desc', 'km_asc']).default('relevance'),
  })
  .refine(
    (d) => d.min_budget == null || d.max_budget == null || d.min_budget <= d.max_budget,
    { message: 'min_budget must not exceed max_budget', path: ['min_budget'] }
  );

export const similarSchema = z.object({
  car_id: z.coerce.number().int().min(0),
  top_k: z.coerce.number().int().min(1).max(20).default(6),
});
