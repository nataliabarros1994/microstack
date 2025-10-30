import { z } from 'zod';

/**
 * User Role Enum
 */
export const userRoleSchema = z.enum(['admin', 'user', 'guest']);
export type UserRole = z.infer<typeof userRoleSchema>;

/**
 * User Base Schema - Fonte única da verdade
 */
export const userBaseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(2).max(100),
  role: userRoleSchema,
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * User Create Schema - Dados para criação
 */
export const userCreateSchema = userBaseSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true
}).extend({
  password: z.string().min(8).max(100),
});

/**
 * User Update Schema - Dados para atualização
 */
export const userUpdateSchema = userBaseSchema.partial().omit({
  id: true,
  createdAt: true,
});

/**
 * User Response Schema - Retorno de API (sem senha)
 */
export const userResponseSchema = userBaseSchema;

/**
 * User Login Schema
 */
export const userLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Type exports
export type User = z.infer<typeof userBaseSchema>;
export type UserCreate = z.infer<typeof userCreateSchema>;
export type UserUpdate = z.infer<typeof userUpdateSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;
export type UserLogin = z.infer<typeof userLoginSchema>;
