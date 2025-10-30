/**
 * tRPC Auth Router
 *
 * Este router age como um BFF (Backend for Frontend), encapsulando
 * chamadas para o Auth Service via API Gateway.
 */
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '~/server/api/trpc';
import { userLoginSchema, registerSchema } from '@microstack/shared';
import axios from 'axios';

const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:3000';

export const authRouter = createTRPCRouter({
  /**
   * Login de usuário
   */
  login: publicProcedure
    .input(userLoginSchema)
    .mutation(async ({ input }) => {
      try {
        const response = await axios.post(
          `${API_GATEWAY_URL}/api/auth/login`,
          input
        );

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Login failed'
        );
      }
    }),

  /**
   * Registro de novo usuário
   */
  register: publicProcedure
    .input(registerSchema)
    .mutation(async ({ input }) => {
      try {
        const response = await axios.post(
          `${API_GATEWAY_URL}/api/auth/register`,
          input
        );

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Registration failed'
        );
      }
    }),

  /**
   * Refresh token
   */
  refreshToken: publicProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const response = await axios.post(
          `${API_GATEWAY_URL}/api/auth/refresh`,
          { refreshToken: input.refreshToken }
        );

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Token refresh failed'
        );
      }
    }),
});
