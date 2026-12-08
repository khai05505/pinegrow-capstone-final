import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';
import RoleGuard from '@/components/RoleGuard';
import BatchPassport from '@/pages/BatchPassport';
import ScrollToTop from './components/ScrollToTop';

// Landing
import Landing from '@/pages/Landing';

// Auth pages
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

// Shared app pages
import Home from '@/pages/Home';
import Profile from '@/pages/Profile';

// Farmer tabs
import HarvestManagement from '@/pages/farmer/HarvestManagement';
import MyFarmDetail from '@/pages/farmer/MyFarmDetail';
import MyFarms from '@/pages/farmer/MyFarms';
import Batches from '@/pages/Batches';
import BatchDetail from '@/pages/BatchDetail';
import Analytics from '@/pages/Analytics';
import QRManagement from '@/pages/farmer/QRManagement';

// Buyer tabs
import BuyerDashboard from '@/pages/BuyerDashboard';
import BuyerFarms from '@/pages/buyer/BuyerFarms';
import BuyerMarketplace from '@/pages/buyer/BuyerMarketplace';
import BuyerNotifications from '@/pages/buyer/BuyerNotifications';
import QRScanner from '@/pages/QRScanner';

// Layout
import AppLayout from '@/components/layout/AppLayout';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location = useLocation();

  // Public digital passport — resolved before any auth check, for logged-in and public scanners alike.
  // `/?batch=PG-…` is the QR-safe root form; `/batch/PG-…` keeps working for in-app links.
  const qrBatch = new URLSearchParams(location.search).get('batch');

  if (qrBatch || location.pathname.startsWith('/batch/')) {
    return <BatchPassport />;
  }

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <span className="text-sm text-muted-foreground font-medium">Loading PineGrow...</span>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/landing" replace />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/farmer/home" element={<Home />} />
          <Route path="/profile" element={<Profile />} />

          {/* ── Farmer-only routes ─────────────────────────── */}
          <Route element={<RoleGuard allow="farmer" />}>
            <Route path="/farmer/harvest" element={<HarvestManagement />} />
            <Route path="/farmer/farms" element={<MyFarms />} />
            <Route path="/farmer/farms/:id" element={<MyFarmDetail />} />
            <Route path="/farmer/batches" element={<Batches />} />
            <Route path="/farmer/batches/:id" element={<BatchDetail />} />
            <Route path="/farmer/analytics" element={<Analytics />} />
            <Route path="/farmer/qr-codes" element={<QRManagement />} />
          </Route>

          {/* ── Buyer-only routes ──────────────────────────── */}
          <Route element={<RoleGuard allow="buyer" />}>
            <Route path="/buyer" element={<BuyerDashboard />} />
            <Route path="/buyer/farms" element={<BuyerFarms />} />
            <Route path="/buyer/catalog" element={<BuyerMarketplace />} />
            <Route path="/scan" element={<QRScanner />} />
            <Route path="/buyer/notifications" element={<BuyerNotifications />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <SonnerToaster position="top-center" richColors />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App