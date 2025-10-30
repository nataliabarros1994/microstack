/**
 * Auth Service - Comunicação com Auth Service via API Gateway
 */
import { apiClient } from '~/lib/api-client';
import type { TokenResponse, UserLogin, Register } from '@microstack/shared';

export const authService = {
  /**
   * Login de usuário
   */
  async login(credentials: UserLogin): Promise<TokenResponse> {
    const response = await apiClient.post<TokenResponse>(
      '/api/auth/login',
      credentials
    );

    // Armazenar token no client
    apiClient.setToken(response.accessToken);

    // Armazenar token no localStorage (para persistência)
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
    }

    return response;
  },

  /**
   * Registro de novo usuário
   */
  async register(userData: Register): Promise<TokenResponse> {
    const response = await apiClient.post<TokenResponse>(
      '/api/auth/register',
      userData
    );

    // Armazenar token no client
    apiClient.setToken(response.accessToken);

    // Armazenar token no localStorage (para persistência)
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
    }

    return response;
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<TokenResponse> {
    const refreshToken =
      typeof window !== 'undefined'
        ? localStorage.getItem('refreshToken')
        : null;

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<TokenResponse>(
      '/api/auth/refresh',
      { refreshToken }
    );

    // Atualizar tokens
    apiClient.setToken(response.accessToken);

    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
    }

    return response;
  },

  /**
   * Logout
   */
  logout() {
    apiClient.clearToken();

    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },

  /**
   * Verificar se usuário está autenticado
   */
  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;

    const token = localStorage.getItem('accessToken');
    return !!token;
  },

  /**
   * Obter token atual
   */
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  },

  /**
   * Inicializar token ao carregar página
   */
  initializeToken() {
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('accessToken');
    if (token) {
      apiClient.setToken(token);
    }
  },
};
