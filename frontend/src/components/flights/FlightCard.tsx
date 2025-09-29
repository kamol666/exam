import { Link } from 'react-router-dom';

import { FlightDto, TravelClass } from '../../types';

type FlightCardProps = {
  flight: FlightDto;
  travelClass?: TravelClass;
};

const formatTime = (iso: string) => new Date(iso).toLocaleString();

export function FlightCard({ flight, travelClass = 'ECONOMY' }: FlightCardProps) {
  const availability = {
    ECONOMY: flight.availableEconomy,
    BUSINESS: flight.availableBusiness,
    VIP: flight.availableVip,
  }[travelClass];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
      <div className="flex-1">
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>{flight.flightNumber}</span>
          <span>{flight.plane.name}</span>
        </div>
        <div className="mt-2 text-lg font-semibold text-slate-800">
          {flight.departureAirport.city.name} ({flight.departureAirport.code}) →{' '}
          {flight.arrivalAirport.city.name} ({flight.arrivalAirport.code})
        </div>
        <div className="mt-2 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
          <p>
            <span className="font-medium">Jo'nash:</span> {formatTime(flight.departureTime)}
          </p>
          <p>
            <span className="font-medium">Yetib borish:</span> {formatTime(flight.arrivalTime)}
          </p>
          <p>
            <span className="font-medium">Bo'sh joylar:</span> {availability}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3">
        <div className="text-right">
          <p className="text-xs uppercase text-slate-500">Boshlang'ich narx</p>
          <p className="text-xl font-bold text-primary">
            {(flight.basePrice / 1000).toLocaleString()} ming so'm
          </p>
        </div>
        <Link
          to={`/checkout/${flight.id}`}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Tanlash
        </Link>
      </div>
    </div>
  );
}
