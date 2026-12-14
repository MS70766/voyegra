import { createContext, useContext, useState, useEffect } from 'react';
import { coreApi } from '../lib/apiClient';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('voyagera_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem('voyagera_user');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signIn = (userData) => {
    const normalized = {
      ...userData,
      name: userData?.name || userData?.fullName || (userData?.email ? userData.email.split('@')[0] : 'Traveler'),
      fullName: userData?.fullName || userData?.name || (userData?.email ? userData.email.split('@')[0] : 'Traveler'),
      avatar: userData?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userData?.email || 'voyegra')}`
    };
    setUser(normalized);
    localStorage.setItem('voyagera_user', JSON.stringify(normalized));
  };

  const loginWithApi = async (email, password) => {
    const res = await coreApi.post('/auth/login', {
      email: email.trim(),
      password
    });
    const userObj = res.user || { email: email.trim() };
    signIn(userObj);
    return userObj;
  };

  const registerWithApi = async (fullName, email, password) => {
    const res = await coreApi.post('/auth/register', {
      fullName: fullName.trim(),
      email: email.trim(),
      password
    });
    const userObj = res.user || { fullName: fullName.trim(), email: email.trim() };
    signIn(userObj);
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
    setUser(null);
    localStorage.removeItem('voyagera_user');
  };

  const value = {
    user,
    isAuthenticated: !!user,
    signIn,
    loginWithApi,
    registerWithApi,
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