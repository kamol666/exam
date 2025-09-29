import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';

import { createFlight, getFlights, cancelFlight, getPlanes } from '../../api/admin';
import { getAirports } from '../../api/flights';

interface FlightFormValues {
  flightNumber: string;
  planeId: string;
  departureAirportId: string;
  arrivalAirportId: string;
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  economySeats: number;
  businessSeats: number;
  vipSeats: number;
}

const getDefaultFormValues = (): FlightFormValues => ({
  flightNumber: '',
  planeId: '',
  departureAirportId: '',
  arrivalAirportId: '',
  departureTime: new Date().toISOString().slice(0, 16),
  arrivalTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16),
  basePrice: 1200000,
  economySeats: 100,
  businessSeats: 20,
  vipSeats: 5,
});

export function FlightsAdminPage() {
  const queryClient = useQueryClient();
  const flightsQuery = useQuery({ queryKey: ['admin', 'flights'], queryFn: getFlights });
  const planesQuery = useQuery({ queryKey: ['admin', 'planes'], queryFn: getPlanes });
  const airportsQuery = useQuery({ queryKey: ['admin', 'airports'], queryFn: getAirports });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FlightFormValues>({
    defaultValues: getDefaultFormValues(),
  });

  const airports = airportsQuery.data ?? [];

  const countryOptions = useMemo(() => {
    const unique = new Set<string>();
    airports.forEach((airport: any) => {
      if (airport?.city?.country?.name) {
        unique.add(airport.city.country.name);
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [airports]);

  const [departureCountry, setDepartureCountry] = useState('');
  const [arrivalCountry, setArrivalCountry] = useState('');

  useEffect(() => {
    if (countryOptions.length === 0) {
      return;
    }
    if (!departureCountry) {
      setDepartureCountry(countryOptions[0]);
    }
    if (!arrivalCountry) {
      setArrivalCountry(countryOptions[countryOptions[1] ? 1 : 0]);
    }
  }, [countryOptions, departureCountry, arrivalCountry]);

  const filteredDepartureAirports = useMemo(
    () =>
      departureCountry
        ? airports.filter((airport: any) => airport?.city?.country?.name === departureCountry)
        : airports,
    [airports, departureCountry],
  );

  const filteredArrivalAirports = useMemo(
    () =>
      arrivalCountry
        ? airports.filter((airport: any) => airport?.city?.country?.name === arrivalCountry)
        : airports,
    [airports, arrivalCountry],
  );

  useEffect(() => {
    const current = getValues('departureAirportId');
    if (!filteredDepartureAirports.length) {
      if (current) {
        setValue('departureAirportId', '');
      }
      return;
    }
    if (!current || !filteredDepartureAirports.some((airport: any) => airport.id === current)) {
      setValue('departureAirportId', filteredDepartureAirports[0].id);
    }
  }, [filteredDepartureAirports, getValues, setValue]);

  useEffect(() => {
    const current = getValues('arrivalAirportId');
    if (!filteredArrivalAirports.length) {
      if (current) {
        setValue('arrivalAirportId', '');
      }
      return;
    }
    if (!current || !filteredArrivalAirports.some((airport: any) => airport.id === current)) {
      setValue('arrivalAirportId', filteredArrivalAirports[0].id);
    }
  }, [filteredArrivalAirports, getValues, setValue]);

  const flights = flightsQuery.data ?? [];
  const planes = planesQuery.data ?? [];
  const planesError = planesQuery.isError ? planesQuery.error : null;
  const totalFlights = flights.length;
  const activeFlights = useMemo(() => flights.filter((flight: any) => !flight.isCancelled).length, [flights]);
  const cancelledFlights = totalFlights - activeFlights;
  const upcomingFlight = useMemo(() => {
    const futureFlights = flights
      .filter((flight: any) => !flight.isCancelled && new Date(flight.departureTime) > new Date())
      .sort((a: any, b: any) => new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime());
    return futureFlights[0];
  }, [flights]);

  const formatDateTime = (value: string) => {
    try {
      return format(new Date(value), 'dd MMM yyyy, HH:mm');
    } catch {
      return value;
    }
  };

  const formatPrice = (value: number) => new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(value);

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (!error) return fallback;
    if (error instanceof Error) return error.message;
    if (typeof error === 'object' && error !== null && 'message' in error) {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
    return fallback;
  };

  const isLoadingFlights = flightsQuery.isLoading;
  const flightsError = flightsQuery.isError ? flightsQuery.error : null;
  const isLoadingAirports = airportsQuery.isLoading;
  const airportsError = airportsQuery.isError ? airportsQuery.error : null;
  const isLoadingPlanes = planesQuery.isLoading;
  const formDisabled = isLoadingAirports || isLoadingPlanes;
  const isEmptyFlights = !isLoadingFlights && !flightsError && flights.length === 0;

  const heroBackgroundStyle = {
    backgroundImage:
      "linear-gradient(135deg, rgba(15, 23, 42, 0.75), rgba(30, 64, 175, 0.75)), url('https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1600&q=80')",
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  } as const;

  const createMutation = useMutation({
    mutationFn: (values: FlightFormValues) =>
      createFlight({
        ...values,
        basePrice: Number(values.basePrice),
        economySeats: Number(values.economySeats),
        businessSeats: Number(values.businessSeats),
        vipSeats: Number(values.vipSeats),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'flights'] });
      reset(getDefaultFormValues());
      setDepartureCountry('');
      setArrivalCountry('');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (flightId: string) => cancelFlight(flightId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'flights'] }),
  });

  const onSubmit = handleSubmit(async (values) => {
    await createMutation.mutateAsync(values);
  });

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl shadow-xl" style={heroBackgroundStyle}>
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 via-primary/20 to-indigo-600/30" />
        <div className="relative z-10 space-y-8 p-8 text-white lg:p-12">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs uppercase tracking-[0.4em] text-white/70">Reyslarni boshqarish</p>
            <h1 className="text-3xl font-semibold leading-tight lg:text-4xl">Global yo'nalishlarni ijodkorlik bilan boshqaring</h1>
            <p className="text-base text-white/80">
              Davlatlar bo'yicha aeroportlarni tezda toping, qaytish reyslarini rejalang va yo'lovchilar uchun unutilmas
              parvozlar taqdim eting.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/20 bg-white/15 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase text-white/70">Jami reyslar</p>
              <p className="mt-3 text-2xl font-semibold">{isLoadingFlights ? '…' : totalFlights}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase text-white/70">Faol</p>
              <p className="mt-3 text-2xl font-semibold">{isLoadingFlights ? '…' : activeFlights}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase text-white/70">Bekor qilingan</p>
              <p className="mt-3 text-2xl font-semibold">{isLoadingFlights ? '…' : cancelledFlights}</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 p-5 shadow-sm backdrop-blur">
              <p className="text-xs uppercase text-white/70">Parkdagi samolyotlar</p>
              <p className="mt-3 text-2xl font-semibold">{isLoadingPlanes ? '…' : planes.length}</p>
            </div>
          </div>
          {upcomingFlight && (
            <div className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-white/10 p-5 text-sm text-white/90 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase text-white/70">Eng yaqin reys</p>
                <p className="mt-1 text-base font-semibold text-white">{upcomingFlight.flightNumber}</p>
                <p className="text-sm text-white/80">
                  {upcomingFlight.departureAirport.city.country.name}, {upcomingFlight.departureAirport.city.name} →{' '}
                  {upcomingFlight.arrivalAirport.city.country.name}, {upcomingFlight.arrivalAirport.city.name}
                </p>
              </div>
              <p className="text-xs text-white/75">Jo'nash: {formatDateTime(upcomingFlight.departureTime)}</p>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Yangi reys yaratish</h2>
            <p className="text-sm text-slate-500">Davlatlar va aeroportlarni tanlab, qaytish reyslaringizni optimallashtiring.</p>
          </div>
          {createMutation.isSuccess && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1 text-sm font-medium text-emerald-600">
              Reys saqlandi
            </span>
          )}
        </div>

        {(airportsError || planesError) && (
          <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {airportsError
              ? getErrorMessage(airportsError, "Aeroportlar ro'yxatini yuklashda xatolik yuz berdi.")
              : getErrorMessage(planesError, "Samolyotlar ro'yxatini yuklashda xatolik yuz berdi.")}
          </p>
        )}

        {createMutation.isError && (
          <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {getErrorMessage(createMutation.error, "Reysni saqlashda xatolik yuz berdi.")}
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Reys raqami
                <input
                  type="text"
                  {...register('flightNumber', { required: true })}
                  aria-invalid={Boolean(errors.flightNumber)}
                  placeholder="Masalan, MA-204"
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              {errors.flightNumber && <p className="mt-2 text-xs text-red-500">Reys raqami talab qilinadi.</p>}
            </div>
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Samolyot
                <select
                  {...register('planeId', { required: true })}
                  aria-invalid={Boolean(errors.planeId)}
                  disabled={formDisabled}
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="">Samolyotni tanlang</option>
                  {planes.map((plane: any) => (
                    <option key={plane.id} value={plane.id}>
                      {plane.name} ({plane.code})
                    </option>
                  ))}
                </select>
              </label>
              {errors.planeId && <p className="mt-2 text-xs text-red-500">Samolyotni tanlang.</p>}
            </div>
            <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-2">
              <div>
                <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">Jo'nash davlati</label>
                <select
                  value={departureCountry}
                  onChange={(event) => setDepartureCountry(event.target.value)}
                  disabled={isLoadingAirports}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {countryOptions.length === 0 ? (
                    <option value="">Davlatlar mavjud emas</option>
                  ) : (
                    countryOptions.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="flex flex-col text-xs font-semibold uppercase tracking-wide text-slate-500">Yetib borish davlati</label>
                <select
                  value={arrivalCountry}
                  onChange={(event) => setArrivalCountry(event.target.value)}
                  disabled={isLoadingAirports}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {countryOptions.length === 0 ? (
                    <option value="">Davlatlar mavjud emas</option>
                  ) : (
                    countryOptions.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Jo'nash aeroporti
                <select
                  {...register('departureAirportId', { required: true })}
                  aria-invalid={Boolean(errors.departureAirportId)}
                  disabled={filteredDepartureAirports.length === 0 || isLoadingAirports}
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {filteredDepartureAirports.length === 0 ? (
                    <option value="">Davlatda aeroport topilmadi</option>
                  ) : (
                    filteredDepartureAirports.map((airport: any) => (
                      <option key={airport.id} value={airport.id}>
                        {airport.city.name} ({airport.code})
                      </option>
                    ))
                  )}
                </select>
              </label>
              {errors.departureAirportId && <p className="mt-2 text-xs text-red-500">Jo'nash aeroportini tanlang.</p>}
            </div>
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Yetib borish aeroporti
                <select
                  {...register('arrivalAirportId', { required: true })}
                  aria-invalid={Boolean(errors.arrivalAirportId)}
                  disabled={filteredArrivalAirports.length === 0 || isLoadingAirports}
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  {filteredArrivalAirports.length === 0 ? (
                    <option value="">Davlatda aeroport topilmadi</option>
                  ) : (
                    filteredArrivalAirports.map((airport: any) => (
                      <option key={airport.id} value={airport.id}>
                        {airport.city.name} ({airport.code})
                      </option>
                    ))
                  )}
                </select>
              </label>
              {errors.arrivalAirportId && <p className="mt-2 text-xs text-red-500">Yetib borish aeroportini tanlang.</p>}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="flex flex-col text-sm font-medium text-slate-700">
                  Jo'nash vaqti
                  <input
                    type="datetime-local"
                    {...register('departureTime', { required: true })}
                    aria-invalid={Boolean(errors.departureTime)}
                    className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </label>
                {errors.departureTime && <p className="mt-2 text-xs text-red-500">Jo'nash vaqtini kiriting.</p>}
              </div>
              <div>
                <label className="flex flex-col text-sm font-medium text-slate-700">
                  Yetib borish vaqti
                  <input
                    type="datetime-local"
                    {...register('arrivalTime', { required: true })}
                    aria-invalid={Boolean(errors.arrivalTime)}
                    className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </label>
                {errors.arrivalTime && <p className="mt-2 text-xs text-red-500">Yetib borish vaqtini kiriting.</p>}
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="flex flex-col text-sm font-medium text-slate-700">
                  Narx (so'm)
                  <input
                    type="number"
                    {...register('basePrice', { required: true, min: 0 })}
                    aria-invalid={Boolean(errors.basePrice)}
                    className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </label>
                {errors.basePrice && <p className="mt-2 text-xs text-red-500">Narxni kiriting.</p>}
              </div>
              <div>
                <label className="flex flex-col text-sm font-medium text-slate-700">
                  Ekonom joylar
                  <input
                    type="number"
                    {...register('economySeats', { required: true, min: 0 })}
                    aria-invalid={Boolean(errors.economySeats)}
                    className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </label>
                {errors.economySeats && <p className="mt-2 text-xs text-red-500">Ekonom joy sonini kiriting.</p>}
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Biznes joylar
                <input
                  type="number"
                  {...register('businessSeats', { required: true, min: 0 })}
                  aria-invalid={Boolean(errors.businessSeats)}
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              {errors.businessSeats && <p className="mt-2 text-xs text-red-500">Biznes joy sonini kiriting.</p>}
            </div>
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                VIP joylar
                <input
                  type="number"
                  {...register('vipSeats', { required: true, min: 0 })}
                  aria-invalid={Boolean(errors.vipSeats)}
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              {errors.vipSeats && <p className="mt-2 text-xs text-red-500">VIP joy sonini kiriting.</p>}
            </div>
            <div className="flex flex-col justify-end gap-3 sm:items-end">
              <div className="text-xs text-slate-500">
                <p>Formadagi barcha ma'lumotlar yo'nalish rejasini shakllantiradi.</p>
                <p>Kerak bo'lsa, keyinroq o'zgartirishingiz mumkin.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    reset(getDefaultFormValues());
                    setDepartureCountry('');
                    setArrivalCountry('');
                  }}
                  disabled={createMutation.isPending}
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Tozalash
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || formDisabled}
                  className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createMutation.isPending ? 'Saqlanmoqda...' : "Reys qo'shish"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Faol va bekor qilingan reyslar</h2>
            <p className="text-sm text-slate-500">Davlatlar bo'yicha navbatdagi parvozlarni kuzatib boring.</p>
          </div>
          {flightsQuery.isFetching && !isLoadingFlights && (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-xs font-medium text-slate-500">
              <span className="h-2 w-2 animate-ping rounded-full bg-primary"></span>
              Ma'lumotlar yangilanmoqda...
            </span>
          )}
        </div>

        {flightsError && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
            {getErrorMessage(flightsError, "Reyslar ro'yxatini yuklashda xatolik yuz berdi.")}
          </div>
        )}

        {isLoadingFlights && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="h-3 w-20 rounded-full bg-slate-200" />
                <div className="mt-3 h-5 w-3/4 rounded-full bg-slate-200" />
                <div className="mt-2 h-3 w-full rounded-full bg-slate-200" />
                <div className="mt-2 h-3 w-5/6 rounded-full bg-slate-200" />
                <div className="mt-8 h-9 w-28 rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {isEmptyFlights && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-8 text-center">
            <h3 className="text-base font-semibold text-slate-800">Hozircha reyslar mavjud emas</h3>
            <p className="mt-2 text-sm text-slate-500">Ilk reysni yaratib, yo'nalishlaringizni boshlang.</p>
          </div>
        )}

        {!isLoadingFlights && !flightsError && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {flights.map((flight: any) => {
              const isCancelled = flight.isCancelled;
              const statusClasses = isCancelled
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-emerald-200 bg-emerald-50 text-emerald-600';
              return (
                <article
                  key={flight.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 font-semibold uppercase tracking-wide ${statusClasses}`}
                      >
                        {isCancelled ? 'Bekor qilingan' : 'Faol'}
                      </span>
                      <span className="text-slate-400">{formatDateTime(flight.departureTime)}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">{flight.flightNumber}</h3>
                    <p className="text-sm text-slate-600">
                      {flight.departureAirport.city.country.name}, {flight.departureAirport.city.name} ({flight.departureAirport.code}) →{' '}
                      {flight.arrivalAirport.city.country.name}, {flight.arrivalAirport.city.name} ({flight.arrivalAirport.code})
                    </p>
                    <p className="text-sm text-slate-500">Narx: {formatPrice(flight.basePrice)} so'm</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>Ekonom: {flight.availableEconomy}</span>
                      <span>Biznes: {flight.availableBusiness}</span>
                      <span>VIP: {flight.availableVip}</span>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between">
                    <div className="text-xs text-slate-400">
                      Yetib borish: {formatDateTime(flight.arrivalTime)}
                    </div>
                    {!isCancelled && (
                      <button
                        onClick={() => cancelMutation.mutate(flight.id)}
                        disabled={cancelMutation.isPending}
                        className="inline-flex items-center rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
