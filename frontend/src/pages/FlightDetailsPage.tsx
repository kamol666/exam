import { useQuery } from '@tanstack/react-query';
import { useParams, Link, Navigate } from 'react-router-dom';

import { getFlight } from '../api/flights';

export function FlightDetailsPage() {
  const { flightId } = useParams<{ flightId: string }>();

  const { data: flight, isLoading, isError } = useQuery({
    queryKey: ['flight', flightId],
    queryFn: () => getFlight(flightId as string),
    enabled: !!flightId,
  });

  if (!flightId) {
    return <Navigate to="/flights" replace />;
  }

  if (isLoading) {
    return <div className="rounded-md border border-slate-200 bg-white p-6">Flight ma'lumotlari yuklanmoqda...</div>;
  }

  if (isError || !flight) {
    return <div className="rounded-md border border-red-200 bg-red-50 p-6">Reys topilmadi.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{flight.flightNumber}</h1>
            <p className="text-sm text-slate-500">
              {flight.departureAirport.city.name} ({flight.departureAirport.code}) → {flight.arrivalAirport.city.name} (
              {flight.arrivalAirport.code})
            </p>
          </div>
          <Link
            to={`/checkout/${flight.id}`}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Chipta olish
          </Link>
        </div>

        <dl className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
          <div>
            <dt className="font-medium text-slate-500">Jo'nash</dt>
            <dd>{new Date(flight.departureTime).toLocaleString()}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Yetib borish</dt>
            <dd>{new Date(flight.arrivalTime).toLocaleString()}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500">Layner</dt>
            <dd>{flight.plane.name}</dd>
          </div>
        </dl>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <AvailabilityCard label="Ekonom" value={flight.availableEconomy} />
          <AvailabilityCard label="Biznes" value={flight.availableBusiness} />
          <AvailabilityCard label="VIP" value={flight.availableVip} />
        </div>
      </div>
    </div>
  );
}

function AvailabilityCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-xl font-semibold text-slate-800">{value} ta joy</p>
    </div>
  );
}
