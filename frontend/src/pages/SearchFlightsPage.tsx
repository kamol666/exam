import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { FlightCard } from '../components/flights/FlightCard';
import { FlightSearchForm } from '../components/forms/FlightSearchForm';
import { searchFlights, getAirports } from '../api/flights';
import { useFlightSearchStore } from '../store/useFlightSearchStore';
import { FlightSearchRequest } from '../types';

export function SearchFlightsPage() {
  const { data: airports = [], isLoading: loadingAirports } = useQuery({
    queryKey: ['airports'],
    queryFn: getAirports,
  });

  const { results, loading, lastRequest, search } = useFlightSearchStore();

  const handleSearch = async (payload: FlightSearchRequest) => {
    await search(payload, searchFlights);
  };

  const outboundFlights = useMemo(() => results?.outbound ?? [], [results]);
  const inboundFlights = useMemo(() => results?.inbound ?? [], [results]);

  const heroBackgroundStyle = useMemo(
    () => ({
      backgroundImage:
        "linear-gradient(135deg, rgba(12, 74, 110, 0.85), rgba(30, 64, 175, 0.75)), url('https://images.unsplash.com/photo-1504198266285-165a04f3c58a?auto=format&fit=crop&w=1600&q=80')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }),
    [],
  );

  const generatedDeals = useMemo(() => {
    if (!airports || airports.length < 2) {
      return [] as Array<{ label: string; fromAirportId: string; toAirportId: string; price: number }>;
    }

    const deals: Array<{ label: string; fromAirportId: string; toAirportId: string; price: number }> = [];
    let priceSeed = 1_200_000;

    for (let i = 0; i < airports.length; i++) {
      for (let j = 0; j < airports.length; j++) {
        if (i === j) continue;

        const fromAirport = airports[i];
        const toAirport = airports[j];

        const label = `${fromAirport.city.name}, ${fromAirport.city.country.name} ➜ ${toAirport.city.name}, ${toAirport.city.country.name}`;

        deals.push({
          label,
          fromAirportId: fromAirport.id,
          toAirportId: toAirport.id,
          price: priceSeed,
        });

        priceSeed += 85_000;
        if (deals.length >= 60) {
          return deals;
        }
      }
    }

    return deals;
  }, [airports]);

  const popularRoutes = useMemo(() => generatedDeals.slice(0, 6), [generatedDeals]);

  const ticketDeals = useMemo(() => generatedDeals.slice(0, 30), [generatedDeals]);

  const highlightedCountries = useMemo(() => {
    if (!airports || airports.length === 0) return [];
    const uniqueCountries = new Set<string>();
    airports.forEach((airport) => uniqueCountries.add(`${airport.city.country.name}`));
    return Array.from(uniqueCountries).slice(0, 6);
  }, [airports]);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl shadow-xl" style={heroBackgroundStyle}>
        <div className="absolute inset-0 bg-gradient-to-br from-sky-900/60 via-primary/70 to-indigo-900/60" />
        <div className="absolute -right-16 top-10 hidden h-72 w-72 rotate-12 rounded-full bg-white/10 blur-3xl lg:block" />
        <div className="relative z-10 grid gap-10 p-8 text-white lg:grid-cols-[1.2fr_minmax(0,0.8fr)] lg:p-12">
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.4em] text-white/70">Reyslarni qidirish</p>
              <h1 className="text-3xl font-semibold leading-tight lg:text-4xl">
                Qayerdan uchishni xohlaysiz? Manzilingizni tanlang va biz osmondagi eng yaxshi yo'nalishlarni topamiz.
              </h1>
              <p className="text-sm text-white/80">
                Bir necha bosqichda borib-kelish reyslarini rejalashtiring, chiroyli yo'nalishlarni tanlang va aviakompaniyamizning
                ishonchli laynerlaridan bahra oling.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-white/75">
              {highlightedCountries.map((country) => (
                <span
                  key={country}
                  className="inline-flex items-center rounded-full border border-white/30 px-3 py-1"
                >
                  🌍 {country}
                </span>
              ))}
            </div>
            <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-6 text-sm leading-relaxed shadow-sm backdrop-blur lg:block">
              <p className="font-semibold text-white">Real vaqtda yangilanadigan tarifikatsiya</p>
              <p className="mt-2 text-white/80">
                Backend bilan to'liq integratsiya qilingan qidiruv motorimiz mavjud aeroportlar va reyslar bazasidan ma'lumot olib,
                sizga eng mos variantlarni taqdim etadi.
              </p>
            </div>
          </div>
          <div className="relative hidden items-end justify-end lg:flex">
            <div className="h-72 w-full max-w-sm rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur">
              <div className="h-full rounded-2xl bg-[url('https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80')] bg-cover bg-center shadow-inner" />
            </div>
          </div>
          <div className="lg:col-span-2">
            {loadingAirports ? (
              <div className="rounded-3xl border border-white/20 bg-white/10 p-6 text-sm text-white/80 backdrop-blur">
                Aeroportlar ro'yxati yuklanmoqda...
              </div>
            ) : (
              <FlightSearchForm
                airports={airports}
                defaultValues={lastRequest ?? undefined}
                onSubmit={handleSearch}
                popularRoutes={popularRoutes.map((deal) => ({ ...deal }))}
              />
            )}
          </div>
        </div>
      </section>

      {ticketDeals.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">30 ta mashhur yo'nalishlar va narxlar</h2>
              <p className="text-sm text-slate-500">
                Quyidagi ro'yxat mavjud aeroportlar bazasidan avtomatik tuzildi. Narxlar promonamuna sifatida keltirilgan.
              </p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {ticketDeals.map((deal) => (
              <article
                key={`${deal.fromAirportId}-${deal.toAirportId}-${deal.label}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-800">{deal.label}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Boshlang'ich narx</p>
                  <p className="text-lg font-semibold text-primary">
                    {new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 0 }).format(deal.price)} so'm
                  </p>
                </div>
                <p className="mt-4 text-[11px] text-slate-500">
                  Narxlar informatsion maqsadda ko'rsatilgan. Haqiqiy tariflar qidiruv natijalariga qarab yangilanadi.
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
          Qidiruv natijalari tayyorlanmoqda...
        </div>
      )}

      {results && !loading && (
        <div className="space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Borish reyslari</h2>
                <p className="text-sm text-slate-500">Qidiruv parametrlariga mos keluvchi mavjud parvozlar ro'yxati.</p>
              </div>
              <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1 text-xs font-medium text-primary">
                {outboundFlights.length} ta natija
              </span>
            </div>
            {outboundFlights.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                Ushbu parametrlar bo'yicha reys topilmadi.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {outboundFlights.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} travelClass={lastRequest?.travelClass} />
                ))}
              </div>
            )}
          </section>

          {lastRequest?.roundTrip && (
            <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Qaytish reyslari</h2>
                  <p className="text-sm text-slate-500">Borib-kelish parvozingiz uchun mos qaytish variantlari.</p>
                </div>
                <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1 text-xs font-medium text-indigo-600">
                  {inboundFlights.length} ta natija
                </span>
              </div>
              {inboundFlights.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                  Qaytish uchun mos reys topilmadi.
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {inboundFlights.map((flight) => (
                    <FlightCard key={flight.id} flight={flight} travelClass={lastRequest?.travelClass} />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
