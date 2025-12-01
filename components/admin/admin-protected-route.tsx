'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminAuthContext } from './admin-provider';
import { useContext } from 'react';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const context = useContext(AdminAuthContext);
  const router = useRouter();

  if (!context) {
    throw new Error('AdminProtectedRoute must be used within AdminProvider');
  }

  const { user, isLoading, isAuthenticated } = context;

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || user?.role !== 'ADMIN') {
        router.push('/admin/auth/signin');
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return null;
  }

  return <>{children}</>;
}

