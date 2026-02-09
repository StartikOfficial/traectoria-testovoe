import { z } from 'zod'

export const baseVehicleSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be at most 100 characters'),
  model: z.string().min(1, 'Model is required').max(100, 'Model must be at most 100 characters'),
  year: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 1),
  color: z.string().min(1, 'Color is required').max(100, 'Color must be at most 100 characters'),
  price: z.number().positive('Price must be positive'),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
})

export const vehicleSchema = baseVehicleSchema.extend({
  id: z.number(),
})

export type VehicleFormData = z.infer<typeof baseVehicleSchema>
