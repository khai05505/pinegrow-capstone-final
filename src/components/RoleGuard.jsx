import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, LogOut, LayoutDashboard } from 'lucide-react';

/**
 * Blocks a route group for users whose permanent role does not match.
 * `allow` is 'farmer' or 'buyer'. Admins always pass.
 */
export default function RoleGuard({ allow }) {
  const { user } = useAuth();
  const effectiveRole = user?.user_role || (user?.role === 'admin' ? 'farmer' : user?.role);
  const isAdmin = user?.role === 'admin';

  if (isAdmin || effectiveRole === allow) {
    return <Outlet />;
  }

  const label = allow === 'farmer' ? 'Farmer' : 'Buyer';

  return (
    <div className="flex items-center justify-center py-10">
      <Card className="max-w-md w-full p-6 rounded-2xl glass-card text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7 text-destructive" />
        </div>
        <div>
          <h2 className="font-display font-bold text-lg">Access Restricted</h2>
          <p className="text-sm text-muted-foreground mt-1.5">
            This area is for <span className="font-semibold text-foreground">{label}</span> accounts only.
            Your email is permanently registered as a{' '}
            <span className="font-semibold text-foreground capitalize">{effectiveRole || 'unknown'}</span>.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            To use {label} features, register a new account with a different email address.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Link to="/">
            <Button className="w-full h-11 rounded-xl font-semibold">
              <LayoutDashboard className="w-4 h-4 mr-2" /> Go to my dashboard
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => base44.auth.logout('/login')}
            className="w-full h-11 rounded-xl font-semibold text-destructive border-destructive/20 hover:bg-destructive/5"
          >
            <LogOut className="w-4 h-4 mr-2" /> Sign out
          </Button>
        </div>
      </Card>
    </div>
  );
}