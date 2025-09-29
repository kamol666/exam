import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { createPlane, deletePlane, getPlanes } from '../../api/admin';

interface PlaneForm {
  name: string;
  code: string;
  companyId: string;
  totalSeats: number;
  economySeats: number;
  businessSeats: number;
  vipSeats: number;
}

// In this demo UI we assume yagona kompaniya mavjud, shuning uchun companyId ni bo'sh qoldiramiz.

export function PlanesAdminPage() {
  const queryClient = useQueryClient();
  const planesQuery = useQuery({ queryKey: ['admin', 'planes'], queryFn: getPlanes });

  const { register, handleSubmit, reset } = useForm<PlaneForm>({
    defaultValues: {
      totalSeats: 150,
      economySeats: 120,
      businessSeats: 24,
      vipSeats: 6,
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: PlaneForm) =>
      createPlane({
        ...values,
        totalSeats: Number(values.totalSeats),
        economySeats: Number(values.economySeats),
        businessSeats: Number(values.businessSeats),
        vipSeats: Number(values.vipSeats),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'planes'] });
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePlane(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'planes'] }),
  });

  const onSubmit = handleSubmit(async (values) => {
    await createMutation.mutateAsync({ ...values, companyId: values.companyId || undefined });
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Samolyotlar</h1>
        <p className="text-sm text-slate-600">Foydalanilayotgan parkni boshqarish.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Yangi samolyot</h2>
        <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-sm text-slate-600">
            Nomi
            <input
              type="text"
              {...register('name', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Kod
            <input
              type="text"
              {...register('code', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Kompaniya ID (ixtiyoriy)
            <input
              type="text"
              {...register('companyId')}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Jami joylar
            <input
              type="number"
              {...register('totalSeats', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Ekonom
            <input
              type="number"
              {...register('economySeats', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Biznes
            <input
              type="number"
              {...register('businessSeats', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            VIP
            <input
              type="number"
              {...register('vipSeats', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <div>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createMutation.isPending ? 'Saqlanmoqda...' : "Qo'shish"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Mavjud samolyotlar</h2>
        <div className="mt-4 space-y-3">
          {planesQuery.data?.map((plane: any) => (
            <div key={plane.id} className="flex flex-col gap-2 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-slate-800">{plane.name}</p>
                <p className="text-sm text-slate-600">{plane.code}</p>
              </div>
              <button
                onClick={() => deleteMutation.mutate(plane.id)}
                disabled={deleteMutation.isPending}
                className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                O'chirish
              </button>
            </div>
          ))}
          {planesQuery.data?.length === 0 && <p className="text-sm text-slate-500">Samolyotlar topilmadi.</p>}
        </div>
      </section>
    </div>
  );
}
