import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from './storage';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class AdminAuthAPI {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/auth`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = tokenStorage.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = tokenStorage.getRefreshToken();
            if (!refreshToken) {
              throw new Error('No refresh token');
            }

            const response = await axios.post(`${API_URL}/auth/refresh-token`, {
              refreshToken,
            });

            const { accessToken, refreshToken: newRefreshToken } = response.data;
            tokenStorage.setTokens(accessToken, newRefreshToken);

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            tokenStorage.clearTokens();
            if (typeof window !== 'undefined') {
              window.location.href = '/admin/auth/signin';
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  async adminSignin(email: string, password: string): Promise<any> {
    const response = await this.client.post('/admin/signin', { email, password });
    return response.data;
  }

  async adminForgotPassword(email: string): Promise<{ message: string }> {
    const response = await this.client.post('/admin/forgot-password', { email });
    return response.data;
  }

  async getCurrentUser(): Promise<any> {
    const response = await this.client.get('/me');
    return response.data;
  }

  async logout(refreshToken: string): Promise<{ message: string }> {
    const response = await this.client.post('/logout', { refreshToken });
    return response.data;
  }
}

export const adminAuthAPI = new AdminAuthAPI();

