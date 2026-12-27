import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  sex: string;
  profileComplete?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (userData: AuthUser, token: string) => void;
  logout: () => void;
  hasAcceptedAgeNotice: boolean;
  acceptAgeNotice: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { signOut, isSignedIn: isClerkSignedIn } = useClerkAuth();
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = sessionStorage.getItem('vitasyn_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved) as AuthUser;
    } catch {
      sessionStorage.removeItem('vitasyn_user');
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => {
    return sessionStorage.getItem('vitasyn_token');
  });
  const [hasAcceptedAgeNotice, setHasAcceptedAgeNotice] = useState(
    () => sessionStorage.getItem('vitasyn_age_notice_accepted') === 'true'
  );

  useEffect(() => {
    localStorage.removeItem('vitasyn_user');
    localStorage.removeItem('vitasyn_token');
  }, []);

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('vitasyn_user', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('vitasyn_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      sessionStorage.setItem('vitasyn_token', token);
    } else {
      sessionStorage.removeItem('vitasyn_token');
    }
  }, [token]);

  const login = useCallback((userData: AuthUser, tok: string) => {
    setUser(userData);
    setToken(tok);
    setHasAcceptedAgeNotice(false);
    sessionStorage.removeItem('vitasyn_age_notice_accepted');
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setHasAcceptedAgeNotice(false);
    sessionStorage.removeItem('vitasyn_age_notice_accepted');
    if (isClerkSignedIn) void signOut();
  }, [isClerkSignedIn, signOut]);

  const acceptAgeNotice = useCallback(() => {
    setHasAcceptedAgeNotice(true);
    sessionStorage.setItem('vitasyn_age_notice_accepted', 'true');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        hasAcceptedAgeNotice,
        acceptAgeNotice,
        isAuthenticated: !!user && !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
