import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Three independent portal sessions: Customer, Chicken Corner, Super Admin
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [corner, setCorner] = useState(null);
  const [cornerLoading, setCornerLoading] = useState(true);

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
      if (data.user?.role === 'admin' || data.user?.role === 'corner') {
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

  const loadCorner = useCallback(async () => {
    const token = localStorage.getItem('lc_corner_token');
    if (!token) {
      setCorner(null);
      setCornerLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/corner/me');
      setCorner(data.corner);
    } catch {
      localStorage.removeItem('lc_corner_token');
      setCorner(null);
    } finally {
      setCornerLoading(false);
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
    loadCorner();
    loadAdmin();
  }, [loadUser, loadCorner, loadAdmin]);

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

  const googleLogin = async (credential) => {
    const data = await apiRequest('/api/auth/google', {
      method: 'POST',
      body: { credential },
    });
    localStorage.setItem('lc_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('lc_token');
    setUser(null);
  };

  // Chicken Corner Auth
  const cornerLogin = async (email, password) => {
    const data = await apiRequest('/api/auth/corner/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('lc_corner_token', data.token);
    setCorner(data.corner);
    return data.corner;
  };

  const cornerLogout = () => {
    localStorage.removeItem('lc_corner_token');
    setCorner(null);
  };

  // Super Admin Auth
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
        googleLogin,
        logout,
        setUser,
        refreshUser,
        corner,
        cornerLoading,
        isCorner: Boolean(corner && ['corner', 'admin'].includes(corner.role)),
        cornerLogin,
        cornerLogout,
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
