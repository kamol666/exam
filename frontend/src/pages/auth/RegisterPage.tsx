import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';

interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}

export function RegisterPage() {
  const { register: registerField, handleSubmit } = useForm<RegisterForm>({
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', password: '' },
  });
  const navigate = useNavigate();
  const { register } = useAuth();

  const onSubmit = async (values: RegisterForm) => {
    await register(values);
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Ro'yhatdan o'tish</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col text-sm font-medium text-slate-600">
            Ism
            <input
              type="text"
              {...registerField('firstName', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-slate-600">
            Familiya
            <input
              type="text"
              {...registerField('lastName', { required: true })}
              className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Email
          <input
            type="email"
            {...registerField('email', { required: true })}
            className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Telefon (ixtiyoriy)
          <input
            type="tel"
            {...registerField('phone')}
            className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Parol
          <input
            type="password"
            {...registerField('password', { required: true })}
            className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Ro'yhatdan o'tish
        </button>
      </form>
      <p className="text-sm text-slate-600">
        Akkauntingiz bormi?{' '}
        <Link to="/auth/login" className="text-primary hover:underline">
          Kirish
        </Link>
      </p>
    </div>
  );
}
