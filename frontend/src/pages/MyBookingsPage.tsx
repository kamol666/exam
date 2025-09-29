import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { cancelBooking, getMyBookings } from '../api/bookings';

export function MyBookingsPage() {
  const queryClient = useQueryClient();
  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: getMyBookings,
  });

  const { mutateAsync: cancel, isPending } = useMutation({
    mutationFn: (bookingId: string) => cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Mening chiptalarim</h1>
      {isLoading && <div className="rounded-md border border-slate-200 bg-white p-6">Ma'lumotlar yuklanmoqda...</div>}

      {!isLoading && bookings.length === 0 && (
        <div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          Hozircha bron qilingan chiptalar yo'q.
        </div>
      )}

      <div className="space-y-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase text-slate-500">Bron kodi</p>
                <p className="text-lg font-semibold text-slate-800">{booking.referenceCode}</p>
                <p className="text-sm text-slate-600">
                  {booking.flight.departureAirport.city.name} ({booking.flight.departureAirport.code}) →{' '}
                  {booking.flight.arrivalAirport.city.name} ({booking.flight.arrivalAirport.code})
                </p>
                <p className="text-xs text-slate-500">
                  Jo'nash: {new Date(booking.flight.departureTime).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-700">Status: {booking.status}</p>
                <p className="text-sm text-slate-500">Yo'lovchilar: {booking.passengersCount}</p>
                <p className="text-lg font-semibold text-primary">
                  {(booking.totalPrice / 1000).toLocaleString()} ming so'm
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
              {booking.tickets.map((ticket) => (
                <div key={ticket.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                  <p className="font-medium text-slate-700">{ticket.passenger}</p>
                  <p>Klass: {ticket.travelClass}</p>
                  <p>Status: {ticket.status}</p>
                  {ticket.seat && <p>Joy: {ticket.seat.seatNumber}</p>}
                </div>
              ))}
            </div>

            {booking.status !== 'CANCELLED' && (
              <button
                onClick={() => cancel(booking.id)}
                disabled={isPending}
                className="mt-4 rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Bronni bekor qilish
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
