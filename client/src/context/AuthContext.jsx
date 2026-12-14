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
        if (active && res.data?.admin) {
          setAdmin(res.data.admin);
          localStorage.setItem('eduresult_admin', JSON.stringify(res.data.admin));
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

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const { token: newToken, admin: adminData } = res.data;
    localStorage.setItem('eduresult_token', newToken);
    localStorage.setItem('eduresult_admin', JSON.stringify(adminData));
    setToken(newToken);
    setAdmin(adminData);
    return adminData;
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
        token,
        loading,
        isAuthenticated: Boolean(token && admin),
        login,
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
