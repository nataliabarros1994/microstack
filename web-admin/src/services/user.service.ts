/**
 * User Service - Comunicação com User Service via API Gateway
 */
import { apiClient } from '~/lib/api-client';
import type { User, UserCreate, UserUpdate, Pagination, PaginatedResponse } from '@microstack/shared';

export const userService = {
  /**
   * Listar usuários com paginação
   */
  async getUsers(params: Partial<Pagination>): Promise<PaginatedResponse<User>> {
    return apiClient.get<PaginatedResponse<User>>('/api/users', {
      params,
    });
  },

  /**
   * Obter usuário por ID
   */
  async getUserById(id: string): Promise<User> {
    return apiClient.get<User>(`/api/users/${id}`);
  },

  /**
   * Criar novo usuário
   */
  async createUser(userData: UserCreate): Promise<User> {
    return apiClient.post<User>('/api/users', userData);
  },

  /**
   * Atualizar usuário
   */
  async updateUser(id: string, userData: UserUpdate): Promise<User> {
    return apiClient.patch<User>(`/api/users/${id}`, userData);
  },

  /**
   * Deletar usuário
   */
  async deleteUser(id: string): Promise<void> {
    return apiClient.delete(`/api/users/${id}`);
  },
};
