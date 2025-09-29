import apiClient from './client';
import { BookingDto, PassengerInput } from '../types';

export async function createBooking(payload: {
  flightId: string;
  passengers: PassengerInput[];
  usePoints?: number;
}) {
  const { data } = await apiClient.post<BookingDto>('/bookings', payload);
  return data;
}

export async function getMyBookings() {
  const { data } = await apiClient.get<BookingDto[]>('/bookings/me');
  return data;
}

export async function cancelBooking(bookingId: string) {
  const { data } = await apiClient.patch<BookingDto>(`/bookings/${bookingId}/cancel`);
  return data;
}
