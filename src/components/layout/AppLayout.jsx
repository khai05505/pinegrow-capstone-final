import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import ActivityButton from '@/components/layout/ActivityButton';
import BuyerActivityButton from '@/components/buyer/BuyerActivityButton';
import {
  LayoutDashboard, Sprout, Package, BarChart3, ScanLine,
  User, ShoppingBag
} from 'lucide-react';

const farmerNav = [
  { path: '/',                  icon: LayoutDashboard, label: 'Home' },
  { path: '/farmer/harvest',    icon: Sprout,          label: 'Harvest' },
  { path: '/farmer/batches',    icon: Package,         label: 'Batches' },
  { path: '/farmer/analytics',  icon: BarChart3,       label: 'Analytics' },
  { path: '/profile',           icon: User,            label: 'Profile' },
];

const buyerNav = [
  { path: '/',                  icon: LayoutDashboard, label: 'Home' },
  { path: '/buyer/farms',       icon: Sprout,          label: 'Farms' },
  { path: '/buyer/catalog',     icon: ShoppingBag,     label: 'Catalog' },
  { path: '/scan',              icon: ScanLine,        label: 'Scan QR' },
  { path: '/profile',           icon: User,            label: 'Profile' },
];

export default function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const effectiveRole = user?.user_role || (user?.role === 'admin' ? 'farmer' : user?.role);
  const isFarmer = effectiveRole === 'farmer';
  const nav = isFarmer ? farmerNav : buyerNav;

  const isActive = (item) => {
    if (item.path === '/') {
      return location.pathname === '/' || location.pathname === '/farmer/home';
    }
    return location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#e8eaed]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl gradient-pine flex items-center justify-center shadow-glow-green">
              <span className="text-white text-sm font-bold">P</span>
            </div>
            <div>
              <span className="text-base font-display font-bold text-foreground tracking-tight">PineGrow</span>
              <span className="ml-1.5 text-[10px] font-semibold text-primary/70 bg-primary/8 px-1.5 py-0.5 rounded-md">AgriTech</span>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            {isFarmer ? <ActivityButton /> : <BuyerActivityButton />}
            <Link to="/profile" aria-label="Profile" className="w-11 h-11 rounded-xl gradient-pine flex items-center justify-center shadow-sm">
              <User className="w-[18px] h-[18px] text-white" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 pb-28">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-pb">
        <div className="max-w-lg mx-auto px-3 sm:px-4 pb-3">
          <div className="bg-white/95 backdrop-blur-xl border border-[#e8eaed] rounded-2xl shadow-premium flex items-stretch justify-around px-1.5 py-1.5">
            {nav.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[52px] px-1 rounded-xl"
                >
                  <div className={`w-11 h-7 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                    active ? 'bg-primary/10' : ''
                  }`}>
                    <item.icon className={`transition-colors ${active ? 'text-primary' : 'text-muted-foreground'}`} style={{ width: '19px', height: '19px' }} />
                  </div>
                  <span className={`text-[10px] font-semibold transition-colors ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}