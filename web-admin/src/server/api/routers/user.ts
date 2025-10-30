/**
 * tRPC User Router
 *
 * Este router age como um BFF (Backend for Frontend), encapsulando
 * chamadas para o User Service via API Gateway.
 */
import { z } from 'zod';
import { createTRPCRouter, protectedProcedure } from '~/server/api/trpc';
import {
  userCreateSchema,
  userUpdateSchema,
  paginationSchema,
} from '@microstack/shared';
import axios from 'axios';

const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'http://localhost:3000';

/**
 * Criar cliente axios com token
 */
const createAuthenticatedClient = (token: string) => {
  return axios.create({
    baseURL: API_GATEWAY_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const userRouter = createTRPCRouter({
  /**
   * Listar usuários com paginação
   */
  getAll: protectedProcedure
    .input(paginationSchema.partial())
    .query(async ({ input, ctx }) => {
      try {
        const client = createAuthenticatedClient(ctx.session.accessToken);

        const response = await client.get('/api/users', {
          params: input,
        });

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Failed to fetch users'
        );
      }
    }),

  /**
   * Obter usuário por ID
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      try {
        const client = createAuthenticatedClient(ctx.session.accessToken);

        const response = await client.get(`/api/users/${input.id}`);

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Failed to fetch user'
        );
      }
    }),

  /**
   * Criar novo usuário
   */
  create: protectedProcedure
    .input(userCreateSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const client = createAuthenticatedClient(ctx.session.accessToken);

        const response = await client.post('/api/users', input);

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Failed to create user'
        );
      }
    }),

  /**
   * Atualizar usuário
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: userUpdateSchema,
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const client = createAuthenticatedClient(ctx.session.accessToken);

        const response = await client.patch(`/api/users/${input.id}`, input.data);

        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Failed to update user'
        );
      }
    }),

  /**
   * Deletar usuário
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const client = createAuthenticatedClient(ctx.session.accessToken);

        await client.delete(`/api/users/${input.id}`);

        return { success: true };
      } catch (error: any) {
        throw new Error(
          error.response?.data?.error?.message || 'Failed to delete user'
        );
      }
    }),
});
