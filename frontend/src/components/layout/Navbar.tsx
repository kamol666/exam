import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-primary text-white' : 'text-slate-700 hover:bg-slate-200'
  }`;

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="text-lg font-semibold text-primary">
          My Airways
        </Link>
        <nav className="flex items-center gap-2">
          <NavLink to="/flights" className={linkClass}>
            Reyslar
          </NavLink>
          <NavLink to="/news" className={linkClass}>
            Yangiliklar
          </NavLink>
          {user && (
            <NavLink to="/bookings" className={linkClass}>
              Chiptalarim
            </NavLink>
          )}
          {user && (
            <NavLink to="/loyalty" className={linkClass}>
              Sodiqlik
            </NavLink>
          )}
          {user?.role !== 'USER' && user && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-slate-600">
                {user.firstName} {user.lastName}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
              >
                Chiqish
              </button>
            </>
          ) : (
            <NavLink to="/auth/login" className={linkClass}>
              Kirish
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}
