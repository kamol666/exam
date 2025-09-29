import apiClient from './client';

export async function getFlights() {
  const { data } = await apiClient.get('/flights');
  return data;
}

export async function createFlight(payload: Record<string, unknown>) {
  const { data } = await apiClient.post('/flights', payload);
  return data;
}

export async function updateFlight(id: string, payload: Record<string, unknown>) {
  const { data } = await apiClient.patch(`/flights/${id}`, payload);
  return data;
}

export async function cancelFlight(id: string) {
  const { data } = await apiClient.patch(`/flights/${id}/cancel`);
  return data;
}

export async function getPlanes() {
  const { data } = await apiClient.get('/planes');
  return data;
}

export async function createPlane(payload: Record<string, unknown>) {
  const { data } = await apiClient.post('/planes', payload);
  return data;
}

export async function updatePlane(id: string, payload: Record<string, unknown>) {
  const { data } = await apiClient.patch(`/planes/${id}`, payload);
  return data;
}

export async function deletePlane(id: string) {
  await apiClient.delete(`/planes/${id}`);
}

export async function getUsers() {
  const { data } = await apiClient.get('/users');
  return data;
}

export async function createAdmin(payload: Record<string, unknown>) {
  const { data } = await apiClient.post('/auth/register/admin', payload);
  return data;
}
