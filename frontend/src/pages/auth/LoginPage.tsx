import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';

interface LoginForm {
  email: string;
  password: string;
}

export function LoginPage() {
  const { register, handleSubmit } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' },
  });
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const onSubmit = async (values: LoginForm) => {
    await login(values.email, values.password);
    const redirectTo = (location.state as { from?: string })?.from ?? '/';
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Kirish</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Email
          <input
            type="email"
            {...register('email', { required: true })}
            className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Parol
          <input
            type="password"
            {...register('password', { required: true })}
            className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Kirish
        </button>
      </form>
      <p className="text-sm text-slate-600">
        Akkauntingiz yo'qmi?{' '}
        <Link to="/auth/register" className="text-primary hover:underline">
          Ro'yhatdan o'tish
        </Link>
      </p>
    </div>
  );
}
