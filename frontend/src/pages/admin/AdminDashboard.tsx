import { useQuery } from '@tanstack/react-query';

import { getFlights, getPlanes, getUsers } from '../../api/admin';
import { getAdminNews } from '../../api/news';

export function AdminDashboard() {
  const flightsQuery = useQuery({ queryKey: ['admin', 'flights'], queryFn: getFlights });
  const planesQuery = useQuery({ queryKey: ['admin', 'planes'], queryFn: getPlanes });
  const newsQuery = useQuery({ queryKey: ['admin', 'news'], queryFn: getAdminNews });
  const usersQuery = useQuery({ queryKey: ['admin', 'users'], queryFn: getUsers });

  const cards = [
    { title: 'Faol reyslar', value: flightsQuery.data?.length ?? 0 },
    { title: 'Samolyotlar', value: planesQuery.data?.length ?? 0 },
    { title: 'Yangiliklar', value: newsQuery.data?.length ?? 0 },
    { title: 'Foydalanuvchilar', value: usersQuery.data?.length ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Statistika</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{card.title}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-800">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
