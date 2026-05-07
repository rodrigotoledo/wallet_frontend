import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';
import { AuthContext } from './auth-context';

function readStoredUser() {
  const token = localStorage.getItem('auth_token');
  const userData = localStorage.getItem('user_data');

  return token && userData ? JSON.parse(userData) : null;
}

function readStoredTenant() {
  const token = localStorage.getItem('auth_token');
  const tenantData = localStorage.getItem('tenant_data');

  return token && tenantData ? JSON.parse(tenantData) : null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [tenant, setTenant] = useState(readStoredTenant);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('auth_token')) return;

    let active = true;

    api.profile()
      .then((response) => {
        if (!active) return;

        setUser(response.user);
        setTenant(response.tenant);
        localStorage.setItem('user_data', JSON.stringify(response.user));
        localStorage.setItem('tenant_data', JSON.stringify(response.tenant));
      })
      .catch(() => {
        api.clearToken();
        localStorage.removeItem('user_data');
        localStorage.removeItem('tenant_data');

        if (!active) return;

        setUser(null);
        setTenant(null);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.login(email, password);
      api.setToken(response.token);
      setUser(response.user);
      setTenant(response.tenant);
      localStorage.setItem('user_data', JSON.stringify(response.user));
      localStorage.setItem('tenant_data', JSON.stringify(response.tenant));
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (email, password, passwordConfirm, tenantName) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.signup(email, password, passwordConfirm, tenantName);
      api.setToken(response.token);
      setUser(response.user);
      setTenant(response.tenant);
      localStorage.setItem('user_data', JSON.stringify(response.user));
      localStorage.setItem('tenant_data', JSON.stringify(response.tenant));
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await api.logout();
      api.clearToken();
      setUser(null);
      setTenant(null);
      localStorage.removeItem('user_data');
      localStorage.removeItem('tenant_data');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;

      const nextUser = { ...currentUser, ...updates };
      localStorage.setItem('user_data', JSON.stringify(nextUser));
      return nextUser;
    });
  }, []);

  const value = {
    user,
    tenant,
    loading,
    error,
    login,
    signup,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
