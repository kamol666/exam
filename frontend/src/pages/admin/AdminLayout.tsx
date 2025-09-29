import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/admin', label: 'Umumiy', end: true },
  { to: '/admin/flights', label: 'Reyslar' },
  { to: '/admin/planes', label: 'Samolyotlar' },
  { to: '/admin/news', label: 'Yangiliklar' },
  { to: '/admin/users', label: "Foydalanuvchilar" },
];

export function AdminLayout() {
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <nav className="flex flex-col gap-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-primary text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="space-y-6">
        <Outlet />
      </section>
    </div>
  );
}
