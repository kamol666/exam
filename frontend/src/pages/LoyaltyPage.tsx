import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { getAccount, redeem } from '../api/loyalty';

export function LoyaltyPage() {
  const [redeemValue, setRedeemValue] = useState(0);
  const queryClient = useQueryClient();
  const { data: account, isLoading } = useQuery({ queryKey: ['loyalty'], queryFn: getAccount });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: () => redeem(redeemValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loyalty'] });
      setRedeemValue(0);
    },
  });

  const handleRedeem = async (event: React.FormEvent) => {
    event.preventDefault();
    if (redeemValue > 0) {
      await mutateAsync();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Sodiqlik dasturi</h1>
      {isLoading && <div className="rounded-md border border-slate-200 bg-white p-6">Ma'lumotlar yuklanmoqda...</div>}

      {account && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Hisob ma'lumotlari</h2>
            <dl className="mt-4 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between">
                <dt>Ballar:</dt>
                <dd className="font-semibold text-primary">{account.points}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Daraja:</dt>
                <dd className="font-semibold">{account.tier}</dd>
              </div>
            </dl>

            <form onSubmit={handleRedeem} className="mt-4 space-y-3">
              <label className="flex flex-col text-sm text-slate-600">
                Ball ishlatish
                <input
                  type="number"
                  min={0}
                  max={account.points}
                  value={redeemValue}
                  onChange={(e) => setRedeemValue(Number(e.target.value))}
                  className="mt-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <button
                type="submit"
                disabled={isPending || redeemValue <= 0}
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                Ballni ishlatish
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">So'nggi operatsiyalar</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              {account.transactions.map((tx) => (
                <div key={tx.id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                  <p className="font-medium text-slate-700">{tx.type}</p>
                  <p>{tx.points} ball</p>
                  {tx.description && <p>{tx.description}</p>}
                  <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                </div>
              ))}
              {account.transactions.length === 0 && (
                <p className="rounded-md border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                  Hali operatsiyalar mavjud emas.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
