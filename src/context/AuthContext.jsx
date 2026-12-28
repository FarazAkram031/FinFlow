import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  STORAGE_KEYS,
  getData,
  saveData,
  updateData,
  deleteData,
  generateId,
} from '../services/storage';

const AuthContext = createContext(null);

const DEFAULT_SETTINGS = {
  theme: 'light',
  currency: 'INR',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = getData(STORAGE_KEYS.CURRENT_USER, null);
    return stored && typeof stored === 'object' && stored.id ? stored : null;
  });

  const [settings, setSettings] = useState(() => {
    const allSettings = getData(STORAGE_KEYS.SETTINGS, {});
    if (allSettings && typeof allSettings === 'object' && !Array.isArray(allSettings)) {
      return { ...DEFAULT_SETTINGS, ...allSettings };
    }
    return DEFAULT_SETTINGS;
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveData(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const updateSettings = useCallback((updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const register = useCallback(({ name, email, password }) => {
    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      return { success: false, error: 'All fields are required.' };
    }
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    const users = getData(STORAGE_KEYS.USERS, []);
    const exists = users.some(
      (u) => u && u.email && u.email.toLowerCase() === normalizedEmail
    );
    if (exists) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: generateId('usr'),
      name: trimmedName,
      email: normalizedEmail,
      password, // Demo-only local storage authentication
      phone: '',
      role: 'Student / Personal Account',
      createdAt: new Date().toISOString(),
    };

    saveData(STORAGE_KEYS.USERS, [...users, newUser]);

    const sessionUser = { ...newUser };
    delete sessionUser.password;
    saveData(STORAGE_KEYS.CURRENT_USER, sessionUser);
    setUser(sessionUser);

    return { success: true, user: sessionUser };
  }, []);

  const login = useCallback(({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { success: false, error: 'Please enter both email and password.' };
    }

    const users = getData(STORAGE_KEYS.USERS, []);
    const found = users.find(
      (u) =>
        u &&
        u.email &&
        u.email.toLowerCase() === normalizedEmail &&
        u.password === password
    );

    if (!found) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const sessionUser = { ...found };
    delete sessionUser.password;
    saveData(STORAGE_KEYS.CURRENT_USER, sessionUser);
    setUser(sessionUser);

    return { success: true, user: sessionUser };
  }, []);

  const logout = useCallback(() => {
    deleteData(STORAGE_KEYS.CURRENT_USER);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    ({ name, email, phone, role }) => {
      if (!user) return { success: false, error: 'No active user session.' };
      const normalizedEmail = email.trim().toLowerCase();
      const users = getData(STORAGE_KEYS.USERS, []);

      const duplicate = users.some(
        (u) =>
          u &&
          u.id !== user.id &&
          u.email &&
          u.email.toLowerCase() === normalizedEmail
      );
      if (duplicate) {
        return { success: false, error: 'That email is already used by another account.' };
      }

      const updates = {
        name: name.trim(),
        email: normalizedEmail,
        phone: (phone || '').trim(),
        role: (role || '').trim(),
      };

      updateData(STORAGE_KEYS.USERS, user.id, updates);
      const nextSession = { ...user, ...updates };
      saveData(STORAGE_KEYS.CURRENT_USER, nextSession);
      setUser(nextSession);

      return { success: true, user: nextSession };
    },
    [user]
  );

  const changePassword = useCallback(
    ({ currentPassword, newPassword }) => {
      if (!user) return { success: false, error: 'No active user session.' };
      if (!currentPassword || !newPassword) {
        return { success: false, error: 'Please fill in all password fields.' };
      }
      if (newPassword.length < 6) {
        return { success: false, error: 'New password must be at least 6 characters.' };
      }

      const users = getData(STORAGE_KEYS.USERS, []);
      const record = users.find((u) => u && u.id === user.id);
      if (!record || record.password !== currentPassword) {
        return { success: false, error: 'Current password is incorrect.' };
      }

      updateData(STORAGE_KEYS.USERS, user.id, { password: newPassword });
      return { success: true };
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        settings,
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
