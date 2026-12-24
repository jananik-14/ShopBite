import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { clearTokens, getAccessToken, setTokens } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/api/auth/me/');
      setUser(res.data);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();

    const handleExpired = () => {
      clearTokens();
      setUser(null);
    };
    window.addEventListener('shopbite:auth-expired', handleExpired);
    return () => window.removeEventListener('shopbite:auth-expired', handleExpired);
  }, [fetchCurrentUser]);

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login/', { email, password });
    setTokens(res.data.access, res.data.refresh);
    const meRes = await api.get('/api/auth/me/');
    setUser(meRes.data);
    return meRes.data;
  };

  const register = async (fullName, email, password) => {
    const res = await api.post('/api/auth/register/', {
      full_name: fullName,
      email,
      password,
    });
    setTokens(res.data.access, res.data.refresh);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
