import { z } from 'zod';

const prioritySchema = z.enum(['low', 'medium', 'high']);
const statusSchema = z.enum(['pending', 'in_progress', 'completed']);
const dueAtSchema = z.string().datetime({ offset: true }).nullable();

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional().default(''),
  priority: prioritySchema.optional().default('medium'),
  dueAt: dueAtSchema.optional().default(null)
}).strict();

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  priority: prioritySchema.optional(),
  status: statusSchema.optional(),
  dueAt: dueAtSchema.optional()
}).strict().refine((value) => Object.keys(value).length > 0, {
  message: 'Provide at least one field to update'
});

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  q: z.string().trim().max(120).optional()
});
