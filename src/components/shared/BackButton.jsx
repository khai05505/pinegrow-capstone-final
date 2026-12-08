import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Back button used on every sub-view, detail page and routed tab.
 * Goes one step back in history, falling back to a safe route when
 * there is no in-app history to return to.
 */
export default function BackButton({ fallback = '/farmer/home', label = 'Back', className = '' }) {
  const navigate = useNavigate();

  const goBack = () => {
    const idx = window.history.state?.idx;
    if (typeof idx === 'number' && idx > 0) {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={goBack} className={`rounded-xl ${className}`}>
      <ArrowLeft className="w-4 h-4 mr-1.5" />
      {label}
    </Button>
  );
}