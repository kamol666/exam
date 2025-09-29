import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import { getNews } from '../api/news';

export function NewsListPage() {
  const { data: news = [], isLoading } = useQuery({ queryKey: ['news'], queryFn: getNews });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Yangiliklar</h1>
      {isLoading && <div className="rounded-md border border-slate-200 bg-white p-6">Yuklanmoqda...</div>}

      {!isLoading && news.length === 0 && (
        <div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          Hozircha yangiliklar mavjud emas.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {news.map((item) => (
          <Link
            key={item.id}
            to={`/news/${item.slug}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary"
          >
            <p className="text-xs uppercase text-slate-500">{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ''}</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-800">{item.title}</h2>
            <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.excerpt ?? item.content.slice(0, 120)}...</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
