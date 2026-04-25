import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const link = ({ isActive }) =>
    `block px-4 py-2 rounded-lg ${
      isActive ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-200'
    }`;

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-white border-r p-4 flex flex-col">
        <h1 className="text-xl font-bold mb-6 text-indigo-600">AffiliateAI</h1>
        <nav className="space-y-1 flex-1">
          <NavLink to="/" end className={link}>
            Dashboard
          </NavLink>
          {user.role !== 'influencer' && (
            <NavLink to="/influencers" className={link}>
              Influencers
            </NavLink>
          )}
          <NavLink to="/sales" className={link}>
            Sales
          </NavLink>
          <NavLink to="/payments" className={link}>
            Payments
          </NavLink>
          {user.role !== 'influencer' && (
            <NavLink to="/ai" className={link}>
              AI Insights
            </NavLink>
          )}
        </nav>
        <div className="border-t pt-3 text-sm">
          <p className="font-medium">{user.name}</p>
          <p className="text-slate-500 capitalize">{user.role}</p>
          <button
            onClick={() => {
              logout();
              nav('/login');
            }}
            className="mt-2 text-red-600 hover:underline"
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
