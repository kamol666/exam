import apiClient from './client';
import { NewsDto } from '../types';

export async function getNews() {
  const { data } = await apiClient.get<NewsDto[]>('/news');
  return data;
}

export async function getNewsBySlug(slug: string) {
  const { data } = await apiClient.get<NewsDto>(`/news/${slug}`);
  return data;
}

export async function getAdminNews() {
  const { data } = await apiClient.get<NewsDto[]>('/news/admin');
  return data;
}

export async function createNews(payload: {
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  isPublished?: boolean;
}) {
  const { data } = await apiClient.post<NewsDto>('/news', payload);
  return data;
}

export async function updateNews(id: string, payload: Partial<{
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  isPublished?: boolean;
}>) {
  const { data } = await apiClient.patch<NewsDto>(`/news/${id}`, payload);
  return data;
}

export async function deleteNews(id: string) {
  await apiClient.delete(`/news/${id}`);
}
