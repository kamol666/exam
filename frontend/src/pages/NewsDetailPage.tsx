import { useQuery } from '@tanstack/react-query';
import { useParams, Navigate } from 'react-router-dom';

import { getNewsBySlug } from '../api/news';

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: news, isLoading, isError } = useQuery({
    queryKey: ['news', slug],
    queryFn: () => getNewsBySlug(slug as string),
    enabled: !!slug,
  });

  if (!slug) {
    return <Navigate to="/news" replace />;
  }

  if (isLoading) {
    return <div className="rounded-md border border-slate-200 bg-white p-6">Yuklanmoqda...</div>;
  }

  if (isError || !news) {
    return <div className="rounded-md border border-red-200 bg-red-50 p-6">Yangilik topilmadi.</div>;
  }

  return (
    <article className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-xs uppercase text-slate-500">
        {news.publishedAt ? new Date(news.publishedAt).toLocaleString() : 'Qoralama'}
      </p>
      <h1 className="text-3xl font-bold text-slate-900">{news.title}</h1>
      <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: news.content }} />
    </article>
  );
}
