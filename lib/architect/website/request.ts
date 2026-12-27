import { z } from 'zod'

export const MAX_ADDRESS_CHARS = 300
export const MAX_TASK_CHARS = 200

export const websiteRequestSchema = z.object({
  address: z.string().trim().min(3).max(MAX_ADDRESS_CHARS),
  task: z.string().trim().min(3).max(MAX_TASK_CHARS),
})
