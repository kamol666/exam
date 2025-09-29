import { PropsWithChildren } from 'react';

import { Navbar } from './Navbar';

export function AppLayout({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto mt-6 w-full max-w-6xl px-4 pb-12">{children}</main>
    </div>
  );
}
