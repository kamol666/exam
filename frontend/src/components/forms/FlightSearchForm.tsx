import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { FlightSearchRequest, TravelClass } from '../../types';

type AirportOption = {
  id: string;
  name: string;
  code: string;
  city: { name: string; country: { name: string } };
};

type RouteSuggestion = {
  label: string;
  fromAirportId: string;
  toAirportId: string;
  travelClass?: TravelClass;
  price?: number;
};

interface FlightSearchFormProps {
  airports: AirportOption[];
  defaultValues?: Partial<FlightSearchRequest>;
  onSubmit: (values: FlightSearchRequest) => void;
  popularRoutes?: RouteSuggestion[];
}

type FlightSearchFormFields = FlightSearchRequest & {
  fromCountry: string;
  toCountry: string;
};

const travelClassOptions: { label: string; value: TravelClass }[] = [
  { label: 'Ekonom', value: 'ECONOMY' },
  { label: 'Biznes', value: 'BUSINESS' },
  { label: 'VIP', value: 'VIP' },
];

export function FlightSearchForm({ airports, defaultValues, onSubmit, popularRoutes }: FlightSearchFormProps) {
  const { register, handleSubmit, watch, setValue, getValues } = useForm<FlightSearchFormFields>({
    defaultValues: {
      fromAirportId: defaultValues?.fromAirportId ?? '',
      toAirportId: defaultValues?.toAirportId ?? '',
      departureDate: defaultValues?.departureDate ?? new Date().toISOString().slice(0, 10),
      returnDate: defaultValues?.returnDate,
      travelClass: defaultValues?.travelClass ?? 'ECONOMY',
      roundTrip: defaultValues?.roundTrip ?? false,
      fromCountry: '',
      toCountry: '',
    },
  });

  const roundTrip = watch('roundTrip');
  const fromCountry = watch('fromCountry');
  const toCountry = watch('toCountry');

  const countryOptions = useMemo(() => {
    const unique = new Set<string>();
    airports.forEach((airport) => unique.add(airport.city.country.name));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [airports]);

  const airportById = useMemo(() => {
    const map = new Map<string, AirportOption>();
    airports.forEach((airport) => map.set(airport.id, airport));
    return map;
  }, [airports]);

  useEffect(() => {
    if (!countryOptions.length) return;
    if (!fromCountry) {
      setValue('fromCountry', countryOptions[0]);
    }
    if (!toCountry) {
      const fallback = countryOptions[countryOptions[1] ? 1 : 0];
      setValue('toCountry', fallback);
    }
  }, [countryOptions, fromCountry, toCountry, setValue]);

  const filteredDepartureAirports = useMemo(() => {
    if (!airports.length) return [] as AirportOption[];
    if (!fromCountry) return airports;
    const normalized = fromCountry.trim().toLowerCase();
    const matches = airports.filter((airport) => airport.city.country.name.toLowerCase().includes(normalized));
    return matches.length ? matches : airports;
  }, [airports, fromCountry]);

  const filteredArrivalAirports = useMemo(() => {
    if (!airports.length) return [] as AirportOption[];
    if (!toCountry) return airports;
    const normalized = toCountry.trim().toLowerCase();
    const matches = airports.filter((airport) => airport.city.country.name.toLowerCase().includes(normalized));
    return matches.length ? matches : airports;
  }, [airports, toCountry]);

  useEffect(() => {
    const current = getValues('fromAirportId');
    if (!filteredDepartureAirports.length) {
      if (current) {
        setValue('fromAirportId', '');
      }
      return;
    }
    if (!current || !filteredDepartureAirports.some((airport) => airport.id === current)) {
      setValue('fromAirportId', filteredDepartureAirports[0].id);
    }
  }, [filteredDepartureAirports, getValues, setValue]);

  useEffect(() => {
    const current = getValues('toAirportId');
    if (!filteredArrivalAirports.length) {
      if (current) {
        setValue('toAirportId', '');
      }
      return;
    }
    if (!current || !filteredArrivalAirports.some((airport) => airport.id === current)) {
      setValue('toAirportId', filteredArrivalAirports[0].id);
    }
  }, [filteredArrivalAirports, getValues, setValue]);

  const handleFormSubmit = (values: FlightSearchFormFields) => {
    const { fromCountry: _fromCountry, toCountry: _toCountry, ...payload } = values;
    onSubmit({
      ...payload,
      returnDate: values.roundTrip ? values.returnDate : undefined,
    });
  };

  const swapAirports = () => {
    const from = watch('fromAirportId');
    const to = watch('toAirportId');
    setValue('fromAirportId', to);
    setValue('toAirportId', from);
    if (to) {
      const toAirport = airportById.get(to);
      if (toAirport) {
        setValue('fromCountry', toAirport.city.country.name, { shouldDirty: true });
      }
    }
    if (from) {
      const fromAirport = airportById.get(from);
      if (fromAirport) {
        setValue('toCountry', fromAirport.city.country.name, { shouldDirty: true });
      }
    }
  };

  const handleRouteSelect = (route: RouteSuggestion) => {
    setValue('fromAirportId', route.fromAirportId, { shouldDirty: true });
    setValue('toAirportId', route.toAirportId, { shouldDirty: true });
    if (route.travelClass) {
      setValue('travelClass', route.travelClass, { shouldDirty: true });
    }
    const fromAirport = airportById.get(route.fromAirportId);
    if (fromAirport) {
      setValue('fromCountry', fromAirport.city.country.name, { shouldDirty: true });
    }
    const toAirport = airportById.get(route.toAirportId);
    if (toAirport) {
      setValue('toCountry', toAirport.city.country.name, { shouldDirty: true });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl shadow-primary/5 backdrop-blur lg:p-8"
    >
      <div className="pointer-events-none absolute -top-12 -right-6 hidden h-72 w-72 rounded-full bg-gradient-to-br from-primary/40 to-indigo-400/30 blur-3xl lg:block" />
      <div className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-56 bg-[url('https://images.unsplash.com/photo-1529074963764-98f45c47344b?auto=format&fit=crop&w=600&q=80')] bg-cover bg-center opacity-20 lg:block" />

      <div className="relative z-10 space-y-6">
        {popularRoutes && popularRoutes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Mashhur yo'nalishlar</span>
            {popularRoutes.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => handleRouteSelect(route)}
                className="group inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 text-xs font-medium text-primary transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary/10"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold">
                  ✈️
                </span>
                <span>{route.label}</span>
                {route.price && (
                  <span className="rounded-full bg-white/40 px-2 py-1 text-[10px] font-semibold text-primary/80">
                    {new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(route.price)} so'm
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="flex flex-col text-sm font-medium text-slate-600 lg:col-span-2">
            Jo'nash davlati
            <input
              type="text"
              list="from-country-options"
              placeholder="Masalan, O'zbekiston"
              autoComplete="off"
              {...register('fromCountry')}
              className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>

          <label className="flex flex-col text-sm font-medium text-slate-600 lg:col-span-2">
            Yetib borish davlati
            <input
              type="text"
              list="to-country-options"
              placeholder="Masalan, Turkiya"
              autoComplete="off"
              {...register('toCountry')}
              className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>

          <label className="flex flex-col text-sm font-medium text-slate-600 lg:col-span-2">
            Qayerdan
            <select
              {...register('fromAirportId', { required: true })}
              className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Tanlang</option>
              {filteredDepartureAirports.map((airport) => (
                <option key={airport.id} value={airport.id}>
                  {airport.city.country.name} • {airport.city.name} ({airport.code})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-sm font-medium text-slate-600 lg:col-span-2">
            Qayerga
            <select
              {...register('toAirportId', { required: true })}
              className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Tanlang</option>
              {filteredArrivalAirports.map((airport) => (
                <option key={airport.id} value={airport.id}>
                  {airport.city.country.name} • {airport.city.name} ({airport.code})
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-center lg:col-span-2">
            <button
              type="button"
              onClick={swapAirports}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-primary hover:bg-primary/10 hover:text-primary lg:mt-0"
            >
              🔄 Joyini almashtirish
            </button>
          </div>

          <label className="flex flex-col text-sm font-medium text-slate-600 lg:col-span-2">
            Uchish sanasi
            <input
              type="date"
              {...register('departureDate', { required: true })}
              className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </label>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <input type="checkbox" {...register('roundTrip')} className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" /> Borib-kelish
          </label>

          {roundTrip && (
            <label className="flex flex-col text-sm font-medium text-slate-600">
              Qaytish sanasi
              <input
                type="date"
                {...register('returnDate', { required: roundTrip })}
                className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
          )}

          <label className="flex flex-col text-sm font-medium text-slate-600">
            Klass
            <select
              {...register('travelClass')}
              className="mt-2 rounded-xl border border-slate-200 px-3 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {travelClassOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Qidirish ✈️
            </button>
          </div>
        </div>

        <datalist id="from-country-options">
          {countryOptions.map((country) => (
            <option key={`from-${country}`} value={country} />
          ))}
        </datalist>
        <datalist id="to-country-options">
          {countryOptions.map((country) => (
            <option key={`to-${country}`} value={country} />
          ))}
        </datalist>
      </div>
    </form>
  );
}
