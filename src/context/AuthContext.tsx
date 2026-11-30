import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { UserProfile, UsageStatus } from '../types/index.js';
import { apiFetch, setAuthToken, getAuthToken } from '../lib/api.js';

interface AuthStats {
  totalAnalyses: number;
  averageScore: number;
  usage: UsageStatus;
}

interface AuthContextType {
  user: UserProfile | null;
  stats: AuthStats | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ success: boolean; error?: string; verificationToken?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  quickDemoLogin: () => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<AuthStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch<{ user: UserProfile; stats: AuthStats; token?: string }>('/api/auth/me');
      if (res.ok && res.data?.user) {
        setUser(res.data.user);
        setStats(res.data.stats);
        if (res.data.token) {
          setAuthToken(res.data.token);
        }
      } else {
        setUser(null);
        setStats(null);
      }
    } catch (err) {
      console.error('Failed to fetch current user session:', err);
      setUser(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    try {
      const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      if (!res.ok) {
        return { success: false, error: res.error || 'Failed to sign in.' };
      }

      if (res.data?.token) {
        setAuthToken(res.data.token);
      }

      if (res.data?.user) {
        setUser(res.data.user);
      }

      await refreshUser();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network communication error.' };
    }
  };

  const register = async (email: string, password: string, displayName: string) => {
    try {
      const res = await apiFetch<{
        token: string;
        user: UserProfile;
        verificationToken?: string;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          displayName: displayName.trim(),
        }),
      });

      if (!res.ok) {
        return { success: false, error: res.error || 'Failed to create account.' };
      }

      if (res.data?.token) {
        setAuthToken(res.data.token);
      }

      if (res.data?.user) {
        setUser(res.data.user);
      }

      await refreshUser();
      return { success: true, verificationToken: res.data?.verificationToken };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network communication error.' };
    }
  };

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setAuthToken(null);
      setUser(null);
      setStats(null);
    }
  };

  const quickDemoLogin = async () => {
    setLoading(true);
    const res = await login('demo@roastmycode.dev', 'DevPass123!');
    setLoading(false);
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        loading,
        login,
        register,
        logout,
        refreshUser,
        quickDemoLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
