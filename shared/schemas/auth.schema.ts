import { z } from 'zod';

/**
 * JWT Payload Schema
 */
export const jwtPayloadSchema = z.object({
  sub: z.string().uuid(),              // User ID
  email: z.string().email(),
  role: z.string(),
  iss: z.literal('microstack-auth'),   // Issuer consistente
  aud: z.array(z.enum(['web', 'mobile'])),
  exp: z.number(),
  iat: z.number(),
});

/**
 * Token Response Schema
 */
export const tokenResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number(),
});

/**
 * Refresh Token Request Schema
 */
export const refreshTokenSchema = z.object({
  refreshToken: z.string(),
});

/**
 * Register Schema
 */
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string()
    .min(8, 'Senha deve ter no mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'Senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'Senha deve conter pelo menos um número'),
  name: z.string().min(2).max(100),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Senhas não conferem",
  path: ["confirmPassword"],
});

// Type exports
export type JWTPayload = z.infer<typeof jwtPayloadSchema>;
export type TokenResponse = z.infer<typeof tokenResponseSchema>;
export type RefreshToken = z.infer<typeof refreshTokenSchema>;
export type Register = z.infer<typeof registerSchema>;
