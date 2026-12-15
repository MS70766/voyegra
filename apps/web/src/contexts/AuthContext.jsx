import { createContext, useContext, useState, useEffect } from 'react';
import { coreApi, getStoredAuthToken, setStoredAuthToken } from '../lib/apiClient';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const normalizeUser = (userData) => ({
    ...userData,
    name: userData?.name || userData?.fullName || (userData?.email ? userData.email.split('@')[0] : 'Traveler'),
    fullName: userData?.fullName || userData?.name || (userData?.email ? userData.email.split('@')[0] : 'Traveler'),
    avatar: userData?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userData?.email || 'voyegra')}`
  });

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('voyagera_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem('voyagera_user');
    }

    if (getStoredAuthToken()) {
      coreApi.get('/auth/me')
        .then((res) => {
          if (res?.user) {
            const norm = normalizeUser(res.user);
            setUser(norm);
            localStorage.setItem('voyagera_user', JSON.stringify(norm));
          }
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const signIn = (userData, token = '') => {
    if (token) {
      setStoredAuthToken(token);
    }
    const normalized = normalizeUser(userData);
    setUser(normalized);
    localStorage.setItem('voyagera_user', JSON.stringify(normalized));
  };

  const loginWithApi = async (email, password) => {
    const res = await coreApi.post('/auth/login', {
      email: email.trim(),
      password
    });
    const userObj = res.user || { email: email.trim() };
    signIn(userObj, res.token || '');
    return userObj;
  };

  const registerWithApi = async (fullName, email, password) => {
    const res = await coreApi.post('/auth/register', {
      fullName: fullName.trim(),
      email: email.trim(),
      password
    });
    const userObj = res.user || { fullName: fullName.trim(), email: email.trim() };
    signIn(userObj, res.token || '');
    return userObj;
  };

  const resetPasswordWithApi = async (email, newPassword) => {
    const res = await coreApi.post('/auth/reset-password', {
      email: email.trim(),
      newPassword
    });
    const userObj = res.user || { email: email.trim() };
    signIn(userObj, res.token || '');
    return userObj;
  };

  const updateProfile = (updates) => {
    setUser((currentUser) => {
      if (!currentUser) return currentUser;
      const updatedUser = { ...currentUser, ...updates };
      localStorage.setItem('voyagera_user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  };

  const signOut = async () => {
    await coreApi.post('/auth/logout', {}).catch(() => {});
    setStoredAuthToken('');
    setUser(null);
    localStorage.removeItem('voyagera_user');
  };

  const value = {
    user,
    isAuthenticated: !!user,
    signIn,
    loginWithApi,
    registerWithApi,
    resetPasswordWithApi,
    updateProfile,
    signOut,
    isLoading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}