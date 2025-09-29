import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import { createBooking } from '../api/bookings';
import { getFlight } from '../api/flights';
import { PassengerInput, TravelClass } from '../types';

const travelClassOptions: { label: string; value: TravelClass }[] = [
  { label: 'Ekonom', value: 'ECONOMY' },
  { label: 'Biznes', value: 'BUSINESS' },
  { label: 'VIP', value: 'VIP' },
];

export function BookingCheckoutPage() {
  const { flightId } = useParams<{ flightId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: flight, isLoading, isError } = useQuery({
    queryKey: ['flight', flightId],
    queryFn: () => getFlight(flightId as string),
    enabled: !!flightId,
  });

  const [passengers, setPassengers] = useState<PassengerInput[]>([
    { fullName: '', travelClass: 'ECONOMY' },
  ]);
  const [usePoints, setUsePoints] = useState(0);

  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: () =>
      createBooking({
        flightId: flightId as string,
        passengers,
        usePoints: usePoints || undefined,
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      navigate(`/bookings?success=${data.referenceCode}`);
    },
  });

  if (!flightId) {
    return <Navigate to="/flights" replace />;
  }

  const handlePassengerChange = <K extends keyof PassengerInput>(index: number, field: K, value: PassengerInput[K]) => {
    setPassengers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value } as PassengerInput;
      return next;
    });
  };

  const addPassenger = () => {
    setPassengers((prev) => [...prev, { fullName: '', travelClass: 'ECONOMY' }]);
  };

  const removePassenger = (index: number) => {
    setPassengers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await mutateAsync();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Chipta ma'lumotlari</h1>

      {isLoading && <div className="rounded-md border border-slate-200 bg-white p-6">Ma'lumotlar yuklanmoqda...</div>}
      {isError && <div className="rounded-md border border-red-200 bg-red-50 p-6">Reys ma'lumotlari topilmadi.</div>}

      {flight && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Reys ma'lumotlari</h2>
            <p className="mt-2 text-sm text-slate-600">
              {flight.flightNumber} • {flight.departureAirport.city.name} ({flight.departureAirport.code}) →{' '}
              {flight.arrivalAirport.city.name} ({flight.arrivalAirport.code})
            </p>
            <p className="text-sm text-slate-600">Jo'nash: {new Date(flight.departureTime).toLocaleString()}</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Yo'lovchilar</h2>
              <button
                type="button"
                onClick={addPassenger}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
              >
                Yo'lovchi qo'shish
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {passengers.map((passenger, index) => (
                <div key={index} className="grid gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-3">
                  <label className="flex flex-col text-sm font-medium text-slate-600 sm:col-span-2">
                    To'liq ism
                    <input
                      type="text"
                      required
                      value={passenger.fullName}
                      onChange={(e) => handlePassengerChange(index, 'fullName', e.target.value)}
                      className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="flex flex-col text-sm font-medium text-slate-600">
                    Klass
                    <select
                      value={passenger.travelClass}
                      onChange={(e) => handlePassengerChange(index, 'travelClass', e.target.value as TravelClass)}
                      className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
                    >
                      {travelClassOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {passengers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePassenger(index)}
                      className="text-left text-sm text-red-500 hover:underline"
                    >
                      O'chirish
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Sodiqlik ballari</h2>
            <label className="mt-3 flex max-w-xs flex-col text-sm text-slate-600">
              Ball ishlatish (ixtiyoriy)
              <input
                type="number"
                min={0}
                value={usePoints}
                onChange={(e) => setUsePoints(Number(e.target.value))}
                className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </section>

          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error instanceof Error ? error.message : 'Xatolik yuz berdi'}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Saqlanmoqda...' : 'Bron qilish'}
          </button>
        </form>
      )}
    </div>
  );
}
