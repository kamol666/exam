import apiClient from './client';
import { FlightDto, FlightSearchRequest, FlightSearchResponse } from '../types';

export async function searchFlights(params: FlightSearchRequest) {
  const { data } = await apiClient.get<FlightSearchResponse>('/flights/search', { params });
  return data;
}

export async function getFlight(flightId: string) {
  const { data } = await apiClient.get<FlightDto>(`/flights/${flightId}`);
  return data;
}

export async function getAirports() {
  const { data } = await apiClient.get('/locations/airports');
  return data as Array<{ id: string; name: string; code: string; city: { name: string; country: { name: string } } }>;
}
