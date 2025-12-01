'use client';

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { adminAuthAPI } from '@/lib/auth/api';
import { tokenStorage } from '@/lib/auth/storage';
import toast from 'react-hot-toast';

interface User {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isVerified: boolean;
}

interface AdminAuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signin: (email: string, password: string) => Promise<void>;
  signout: () => Promise<void>;
}

export const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

interface AdminProviderProps {
  children: React.ReactNode;
}

export function AdminProvider({ children }: AdminProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = tokenStorage.getUser();
    const accessToken = tokenStorage.getAccessToken();

    if (storedUser && accessToken && storedUser.role === 'ADMIN') {
      setUser(storedUser);
      adminAuthAPI
        .getCurrentUser()
        .then((currentUser) => {
          if (currentUser.role === 'ADMIN') {
            setUser(currentUser);
            tokenStorage.setUser(currentUser);
          } else {
            tokenStorage.clearTokens();
            setUser(null);
          }
        })
        .catch(() => {
          tokenStorage.clearTokens();
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const signin = useCallback(
    async (email: string, password: string) => {
      try {
        const response = await adminAuthAPI.adminSignin(email, password);
        if (response.user.role !== 'ADMIN') {
          throw new Error('Admin access required');
        }
        tokenStorage.setTokens(response.accessToken, response.refreshToken);
        tokenStorage.setUser(response.user);
        setUser(response.user);
        toast.success('Signed in successfully!');
        router.push('/admin/dashboard');
      } catch (error: any) {
        const message = error.response?.data?.message || error.message || 'Failed to sign in';
        toast.error(message);
        throw error;
      }
    },
    [router],
  );

  const signout = useCallback(async () => {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken) {
        await adminAuthAPI.logout(refreshToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenStorage.clearTokens();
      setUser(null);
      router.push('/admin/auth/signin');
      toast.success('Signed out successfully');
    }
  }, [router]);

  const value: AdminAuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user && user.role === 'ADMIN',
    signin,
    signout,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

