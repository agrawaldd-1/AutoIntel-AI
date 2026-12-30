import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Car, Calculator, Sparkles, Layers, BarChart3, History, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const navItems = [
  { to: '/', label: 'Overview', icon: Car },
  { to: '/valuation', label: 'Valuation', icon: Calculator },
  { to: '/recommend', label: 'Recommender', icon: Sparkles },
  { to: '/segments', label: 'Segments', icon: Layers },
  { to: '/analytics', label: 'Model Analytics', icon: BarChart3 },
  { to: '/history', label: 'History', icon: History },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#070b14] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#070b14]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-base tracking-tight text-white">
            <span className="p-2 rounded-lg bg-blue-600/15 text-blue-400 border border-blue-500/30">
              <Car className="w-4 h-4" />
            </span>
            <span>
              AutoIntel <span className="text-blue-400">AI</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="hidden sm:flex items-center gap-3">
                <span className="text-xs text-slate-300">Signed in as <strong className="text-white">{user.name}</strong></span>
                <button onClick={logout} className="btn-secondary py-1.5 px-3 text-xs">
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            ) : (
              <Link to="/auth" className="hidden sm:inline-flex btn-secondary py-1.5 px-3.5 text-xs">
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </Link>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Mobile navigation" className="lg:hidden border-t border-slate-800 bg-[#0a101d] px-4 py-3 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-800">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="w-full btn-secondary text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out ({user.name})
                </button>
              ) : (
                <Link to="/auth" onClick={() => setMobileOpen(false)} className="w-full btn-secondary text-xs">
                  <LogIn className="w-3.5 h-3.5" /> Sign In / Register
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500 px-4">
        AutoIntel AI — Used Car Valuation, Conformal Uncertainty, SHAP Explainability, Hybrid Recommender &amp; K-Means Segmentation
      </footer>
    </div>
  );
}
