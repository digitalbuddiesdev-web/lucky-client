import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Separate Customer & Admin sessions
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [admin, setAdmin] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('lc_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me');
      if (data.user?.role === 'admin') {
        localStorage.removeItem('lc_token');
        setUser(null);
      } else {
        setUser(data.user);
      }
    } catch {
      localStorage.removeItem('lc_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAdmin = useCallback(async () => {
    const token = localStorage.getItem('lc_admin_token');
    if (!token) {
      setAdmin(null);
      setAdminLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/admin/me');
      setAdmin(data.admin);
    } catch {
      localStorage.removeItem('lc_admin_token');
      setAdmin(null);
    } finally {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
    loadAdmin();
  }, [loadUser, loadAdmin]);

  // Customer Auth
  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('lc_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
    localStorage.setItem('lc_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('lc_token');
    setUser(null);
  };

  // Admin Auth (completely separate token & session)
  const adminLogin = async (email, password) => {
    const data = await apiRequest('/api/auth/admin/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('lc_admin_token', data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const adminLogout = () => {
    localStorage.removeItem('lc_admin_token');
    setAdmin(null);
  };

  const refreshUser = async () => {
    await loadUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        setUser,
        refreshUser,
        admin,
        adminLoading,
        isAdmin: Boolean(admin && admin.role === 'admin'),
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
