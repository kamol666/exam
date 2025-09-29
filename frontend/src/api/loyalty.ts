import apiClient from './client';
import { LoyaltyAccountDto } from '../types';

export async function getAccount() {
  const { data } = await apiClient.get<LoyaltyAccountDto>('/loyalty/me');
  return data;
}

export async function redeem(points: number) {
  const { data } = await apiClient.post<LoyaltyAccountDto>('/loyalty/redeem', { points });
  return data;
}
