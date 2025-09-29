import apiClient, { setAuthToken } from './client';
import { AuthUser } from '../types';

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export async function login(email: string, password: string) {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
  setAuthToken(data.accessToken);
  return data;
}

export async function register(payload: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', payload);
  setAuthToken(data.accessToken);
  return data;
}
