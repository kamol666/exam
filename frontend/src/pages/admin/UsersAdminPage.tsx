import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { createAdmin, getUsers } from '../../api/admin';

interface AdminForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export function UsersAdminPage() {
  const queryClient = useQueryClient();
  const usersQuery = useQuery({ queryKey: ['admin', 'users'], queryFn: getUsers });
  const { register, handleSubmit, reset } = useForm<AdminForm>({
    defaultValues: { firstName: '', lastName: '', email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: AdminForm) => createAdmin(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      reset();
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    await mutation.mutateAsync(values);
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Foydalanuvchilar</h1>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Yangi admin qo'shish</h2>
        <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-sm text-slate-600">
            Ism
            <input
              type="text"
              {...register('firstName', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Familiya
            <input
              type="text"
              {...register('lastName', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Email
            <input
              type="email"
              {...register('email', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-600">
            Parol
            <input
              type="password"
              {...register('password', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <div>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? 'Saqlanmoqda...' : 'Admin yaratish'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Foydalanuvchilar ro'yxati</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2">Ism</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Rol</th>
                <th className="px-3 py-2">Qo'shilgan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {usersQuery.data?.map((user: any) => (
                <tr key={user.id}>
                  <td className="px-3 py-2 font-medium text-slate-700">
                    {user.firstName} {user.lastName}
                  </td>
                  <td className="px-3 py-2 text-slate-600">{user.email}</td>
                  <td className="px-3 py-2 text-slate-600">{user.role}</td>
                  <td className="px-3 py-2 text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {usersQuery.data?.length === 0 && <p className="mt-4 text-sm text-slate-500">Foydalanuvchilar topilmadi.</p>}
        </div>
      </section>
    </div>
  );
}
