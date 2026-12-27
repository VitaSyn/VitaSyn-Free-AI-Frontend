import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth as useClerkAuth } from '@clerk/react';
import { useThemeLanguage } from './ThemeLanguageContext';
import { useToast } from './useToast';
import { authenticatedFetch, API_ACTIVITY_EVENT, SESSION_EXPIRED_EVENT } from '../api/authenticatedFetch';
import { logClientError } from '../utils/errorHandling';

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
  const { apiUrl, t } = useThemeLanguage();
  const { notify } = useToast();
  const sessionExpiredHandled = useRef(false);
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
    if (!token) return;
    void authenticatedFetch(apiUrl, `${apiUrl}/api/auth/session`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((response) => {
      if (!response.ok && response.status !== 401) {
        logClientError('Session check failed', { status: response.status });
      }
    }).catch((error) => logClientError('Session check failed', error));
  }, [apiUrl, token]);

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
    sessionExpiredHandled.current = false;
    setUser(userData);
    setToken(tok);
    setHasAcceptedAgeNotice(false);
    sessionStorage.removeItem('vitasyn_age_notice_accepted');
  }, []);

  const logout = useCallback(() => {
    sessionExpiredHandled.current = true;
    if (token) {
      void authenticatedFetch(apiUrl, `${apiUrl}/api/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).then((response) => {
        if (!response.ok && response.status !== 401) {
          logClientError('Server session sign-out failed', { status: response.status });
        }
      }).catch((error) => logClientError('Server session sign-out failed', error));
    }
    setUser(null);
    setToken(null);
    setHasAcceptedAgeNotice(false);
    sessionStorage.removeItem('vitasyn_age_notice_accepted');
    if (isClerkSignedIn) void signOut();
  }, [apiUrl, isClerkSignedIn, signOut, token]);

  const acceptAgeNotice = useCallback(() => {
    setHasAcceptedAgeNotice(true);
    sessionStorage.setItem('vitasyn_age_notice_accepted', 'true');
  }, []);

  useEffect(() => {
    if (!token) return;
    let timeoutId: number;
    const expireSession = () => {
      if (sessionExpiredHandled.current) return;
      sessionExpiredHandled.current = true;
      logout();
      notify(t.sessionExpired, 'info');
    };
    const resetIdleTimer = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(
        () => window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT)),
        30 * 60 * 1000
      );
    };
    window.addEventListener(API_ACTIVITY_EVENT, resetIdleTimer);
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession);
    resetIdleTimer();
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(API_ACTIVITY_EVENT, resetIdleTimer);
      window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession);
    };
  }, [logout, notify, t.sessionExpired, token]);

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
