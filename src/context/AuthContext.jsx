import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getToken, setToken, clearToken } from '../services/api';

const AuthContext = createContext(null);

const DEFAULT_SETTINGS = {
  theme: 'light',
  currency: 'INR',
};

function readCachedTheme() {
  try {
    const raw = window.localStorage.getItem('finance_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(readCachedTheme);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // Sync dark mode class on <html> and cache theme locally for fast reload
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('finance_settings', JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Verify existing JWT session on initial mount
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    apiRequest('/auth/me')
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setSettings({
          theme: data.user.theme || 'light',
          currency: data.user.currency || 'INR',
        });
      })
      .catch(() => {
        if (!active) return;
        clearToken();
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistSettingsToServer = useCallback(async (nextSettings) => {
    if (!getToken()) return;
    try {
      const data = await apiRequest('/auth/settings', {
        method: 'PUT',
        body: JSON.stringify(nextSettings),
      });
      if (data?.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.warn('Could not sync settings to server:', err.message);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' };
      persistSettingsToServer(next);
      return next;
    });
  }, [persistSettingsToServer]);

  const updateSettings = useCallback(
    (updates) => {
      setSettings((prev) => {
        const next = { ...prev, ...updates };
        persistSettingsToServer(next);
        return next;
      });
    },
    [persistSettingsToServer]
  );

  const register = useCallback(async ({ name, email, password }) => {
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      setSettings({
        theme: data.user.theme || 'light',
        currency: data.user.currency || 'INR',
      });
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      setSettings({
        theme: data.user.theme || 'light',
        currency: data.user.currency || 'INR',
      });
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async ({ name, email, phone, role }) => {
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, email, phone, role }),
      });
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    try {
      await apiRequest('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        toggleTheme,
        updateSettings,
      }}
    >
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
