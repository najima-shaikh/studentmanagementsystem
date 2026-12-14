import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/portalService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('eduresult_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eduresult_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('eduresult_token')));

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authService.getProfile();
        const profile = res.data?.user || res.data?.admin;
        if (active && profile) {
          setAdmin(profile);
          localStorage.setItem('eduresult_admin', JSON.stringify(profile));
        }
      } catch {
        if (active) {
          localStorage.removeItem('eduresult_token');
          localStorage.removeItem('eduresult_admin');
          setToken(null);
          setAdmin(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (email, password, role) => {
    const res = await authService.login({ email, password, role });
    const { token: newToken } = res.data;
    const userData = res.data.user || res.data.admin;
    localStorage.setItem('eduresult_token', newToken);
    localStorage.setItem('eduresult_admin', JSON.stringify(userData));
    setToken(newToken);
    setAdmin(userData);
    return userData;
  };

  const registerStudent = async (payload) => {
    const res = await authService.register(payload);
    const { token: newToken } = res.data;
    const userData = res.data.user || res.data.admin;
    localStorage.setItem('eduresult_token', newToken);
    localStorage.setItem('eduresult_admin', JSON.stringify(userData));
    setToken(newToken);
    setAdmin(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('eduresult_token');
    localStorage.removeItem('eduresult_admin');
    setToken(null);
    setAdmin(null);
  };

  const updateAdminState = (updatedAdmin) => {
    setAdmin(updatedAdmin);
    localStorage.setItem('eduresult_admin', JSON.stringify(updatedAdmin));
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        user: admin,
        accountType: admin?.accountType || 'admin',
        token,
        loading,
        isAuthenticated: Boolean(token && admin),
        login,
        registerStudent,
        logout,
        updateAdminState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
