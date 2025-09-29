import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';

import { createNews, deleteNews, getAdminNews } from '../../api/news';
import type { NewsDto } from '../../types';

interface NewsForm {
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  isPublished: boolean;
}

export function NewsAdminPage() {
  const queryClient = useQueryClient();
  const newsQuery = useQuery({ queryKey: ['admin', 'news'], queryFn: getAdminNews });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsForm>({
    defaultValues: { isPublished: true },
  });

  const createMutation = useMutation({
    mutationFn: (values: NewsForm) => createNews(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'news'] });
      reset({ isPublished: true });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteNews(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'news'] }),
  });

  const onSubmit = handleSubmit(async (values) => {
    await createMutation.mutateAsync(values);
  });

  const newsItems = useMemo<NewsDto[]>(() => newsQuery.data ?? [], [newsQuery.data]);
  const publishedCount = useMemo(() => newsItems.filter((item) => item.isPublished).length, [newsItems]);
  const draftCount = useMemo(() => newsItems.length - publishedCount, [newsItems]);
  const featuredNews = useMemo(() => newsItems.find((item) => item.isPublished) ?? newsItems[0], [newsItems]);
  const isLoadingNews = newsQuery.isLoading;
  const hasError = newsQuery.isError;
  const isEmpty = !isLoadingNews && !hasError && newsItems.length === 0;

  const formatDate = (value?: string | null) => {
    if (!value) return 'Chop etilmagan';
    try {
      return format(new Date(value), 'dd MMM yyyy, HH:mm');
    } catch {
      return 'Chop etilmagan';
    }
  };

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (!error) return fallback;
    if (error instanceof Error) return error.message;
    if (typeof error === 'object' && error !== null && 'message' in error) {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
    return fallback;
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-primary to-indigo-500 text-white shadow-xl">
        <div className="absolute -right-32 -top-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 left-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-8 p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-white/70">Yangiliklar boshqaruvi</p>
            <h1 className="text-3xl font-semibold leading-tight lg:text-4xl">So'nggi yangiliklarni ilhomlantiruvchi formatda boshqaring</h1>
            <p className="text-base text-white/80">
              Kontentni statistikalar bilan kuzatib boring, tezkor yangilik qo'shing va auditoriyangiz bilan vaqtida ulushing.
            </p>
          </div>
          <dl className="grid w-full max-w-md gap-4 sm:grid-cols-3 lg:max-w-lg">
            <div className="rounded-2xl border border-white/20 bg-white/15 p-4 shadow-sm backdrop-blur">
              <dt className="text-xs uppercase text-white/70">Jami yangiliklar</dt>
              <dd className="mt-2 text-2xl font-semibold">{isLoadingNews ? '…' : newsItems.length}</dd>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 p-4 shadow-sm backdrop-blur">
              <dt className="text-xs uppercase text-white/70">Chop etilgan</dt>
              <dd className="mt-2 text-2xl font-semibold">{isLoadingNews ? '…' : publishedCount}</dd>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 p-4 shadow-sm backdrop-blur">
              <dt className="text-xs uppercase text-white/70">Qoralamalar</dt>
              <dd className="mt-2 text-2xl font-semibold">{isLoadingNews ? '…' : draftCount}</dd>
            </div>
          </dl>
        </div>
        {featuredNews && (
          <div className="relative z-10 grid gap-3 border-t border-white/20 bg-white/10 px-8 py-6 text-sm text-white/90 backdrop-blur lg:flex lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase text-white/70">So'nggi chop etilgan yangilik</p>
              <p className="mt-2 text-base font-semibold text-white">{featuredNews.title}</p>
            </div>
            <p className="text-xs text-white/80">{formatDate(featuredNews.publishedAt ?? featuredNews.createdAt)}</p>
          </div>
        )}
      </section>

      <section id="news-form" className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Yangi yangilik yaratish</h2>
            <p className="text-sm text-slate-500">Jozibador sarlavha va ta'sirli kontent bilan o'quvchilarni ilhomlantiring.</p>
          </div>
          {createMutation.isSuccess && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1 text-sm font-medium text-emerald-600">
              Yangilik saqlandi
            </span>
          )}
        </div>
        {createMutation.isError && (
          <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {getErrorMessage(createMutation.error, 'Yangilikni saqlashda xatolik yuz berdi.')}
          </p>
        )}
        <form onSubmit={onSubmit} className="mt-6 grid gap-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Sarlavha
                <input
                  type="text"
                  {...register('title', { required: true })}
                  aria-invalid={Boolean(errors.title)}
                  placeholder="Masalan, My Airways yangi yo'nalishni yo'lga qo'ydi"
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              {errors.title && <p className="mt-2 text-xs text-red-500">Sarlavha talab qilinadi.</p>}
            </div>
            <div>
              <label className="flex flex-col text-sm font-medium text-slate-700">
                Slug
                <input
                  type="text"
                  {...register('slug', { required: true })}
                  aria-invalid={Boolean(errors.slug)}
                  placeholder="masalan-my-airways-yo-nalish"
                  className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <p className="mt-2 text-xs text-slate-500">URL uchun qulay versiya. Faqat lotin harflari va tirelardan foydalaning.</p>
              {errors.slug && <p className="mt-2 text-xs text-red-500">Slug talab qilinadi.</p>}
            </div>
          </div>
          <div>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Qisqa izoh
              <input
                type="text"
                {...register('excerpt')}
                placeholder="Yangilikning asosiy mazmunini qisqacha yozing"
                className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
          </div>
          <div>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Kontent (HTML)
              <textarea
                rows={8}
                {...register('content', { required: true })}
                aria-invalid={Boolean(errors.content)}
                placeholder="Yangilik mazmunini HTML formatida kiriting"
                className="mt-2 rounded-xl border border-slate-200 px-4 py-3 text-sm leading-relaxed shadow-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </label>
            {errors.content && <p className="mt-2 text-xs text-red-500">Kontent talab qilinadi.</p>}
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <input type="checkbox" {...register('isPublished')} className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />
              Darhol chop etish
            </label>
            <p className="text-xs text-slate-500">Faollashtirilsa, yangilik darhol foydalanuvchilarga ko'rinadi.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createMutation.isPending ? 'Saqlanmoqda...' : "Yangilik qo'shish"}
            </button>
            <button
              type="button"
              onClick={() => reset({ isPublished: true })}
              disabled={createMutation.isPending}
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Tozalash
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:p-10">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Yangiliklar arxivi</h2>
            <p className="text-sm text-slate-500">So'nggi e'lonlarni bir joyda ko'ring va boshqaring.</p>
          </div>
          {newsQuery.isFetching && !isLoadingNews && (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1 text-xs font-medium text-slate-500">
              <span className="h-2 w-2 animate-ping rounded-full bg-primary"></span>
              Yangilanishlar yuklanmoqda...
            </span>
          )}
        </div>
        <div className="mt-6 space-y-4">
          {isLoadingNews && (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="h-3 w-24 rounded-full bg-slate-200" />
                  <div className="mt-3 h-5 w-3/4 rounded-full bg-slate-200" />
                  <div className="mt-2 h-3 w-full rounded-full bg-slate-200" />
                  <div className="mt-2 h-3 w-5/6 rounded-full bg-slate-200" />
                  <div className="mt-8 h-9 w-28 rounded-full bg-slate-200" />
                </div>
              ))}
            </div>
          )}

          {hasError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
              {getErrorMessage(newsQuery.error, "Yangiliklarni yuklashda xatolik yuz berdi.")}
            </div>
          )}

          {isEmpty && (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
              <h3 className="text-base font-semibold text-slate-800">Hozircha yangiliklar yo'q</h3>
              <p className="mt-2 text-sm text-slate-500">Ilk yangilikni yaratib platformangizni jonlantiring.</p>
            </div>
          )}

          {!isLoadingNews && !hasError &&
            newsItems.map((item) => {
              const statusClasses = item.isPublished
                ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                : 'border-amber-200 bg-amber-50 text-amber-600';
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 font-semibold uppercase tracking-wide ${statusClasses}`}
                        >
                          {item.isPublished ? 'Chop etilgan' : 'Qoralama'}
                        </span>
                        <span className="text-slate-400">Yaratilgan: {formatDate(item.createdAt)}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-slate-900">{item.title}</h3>
                      {item.excerpt && <p className="text-sm text-slate-600">{item.excerpt}</p>}
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                        <span>Slug: {item.slug}</span>
                        <span>{item.isPublished ? `Chop etilgan: ${formatDate(item.publishedAt)}` : 'Hali chop etilmagan'}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <button
                        onClick={() => deleteMutation.mutate(item.id)}
                        disabled={deleteMutation.isPending}
                        className="inline-flex items-center rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        O'chirish
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
        </div>
      </section>
    </div>
  );
}
