import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import FarmerDashboard from './FarmerDashboard';
import BuyerDashboard from './BuyerDashboard';
import { Navigate } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();

  const effectiveRole = user?.user_role || (user?.role === 'admin' ? 'farmer' : user?.role);
  if (effectiveRole === 'farmer') {
    return <FarmerDashboard />;
  }

  return <BuyerDashboard />;
}