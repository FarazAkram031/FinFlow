export const STORAGE_KEYS = {
  USERS: 'finance_users',
  CURRENT_USER: 'finance_current_user',
  TRANSACTIONS: 'finance_transactions',
  BUDGETS: 'finance_budgets',
  SAVINGS_GOALS: 'finance_savings_goals',
  SETTINGS: 'finance_settings',
};

/**
 * Generate a unique identifier for records.
 */
export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Safely read and parse JSON data from LocalStorage.
 * Handles missing keys and corrupted JSON gracefully.
 */
export function getData(key, fallback = []) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined || raw === '') {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) {
      return fallback;
    }
    // Ensure array fallback stays array if corrupted to non-array
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      return fallback;
    }
    return parsed;
  } catch (error) {
    console.warn(`LocalStorage read error for "${key}", returning fallback.`, error);
    return fallback;
  }
}

/**
 * Safely save JSON-serialized data to LocalStorage.
 * Returns true if successful, false otherwise.
 */
export function saveData(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`LocalStorage save error for "${key}".`, error);
    return false;
  }
}

/**
 * Update an existing record inside a LocalStorage array by its id.
 * If the stored value is an object and no id is matched, merges updates.
 */
export function updateData(key, id, updates) {
  try {
    const current = getData(key, []);
    if (Array.isArray(current)) {
      const next = current.map((item) =>
        item && item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
      );
      saveData(key, next);
      return next;
    }
    if (typeof current === 'object' && current !== null) {
      const next = { ...current, ...updates };
      saveData(key, next);
      return next;
    }
    return current;
  } catch (error) {
    console.error(`LocalStorage update error for "${key}".`, error);
    return getData(key, []);
  }
}

/**
 * Delete a record from a LocalStorage array by its id.
 * If id is omitted, removes the entire key from LocalStorage.
 */
export function deleteData(key, id) {
  try {
    if (id === undefined) {
      window.localStorage.removeItem(key);
      return true;
    }
    const current = getData(key, []);
    if (Array.isArray(current)) {
      const next = current.filter((item) => item && item.id !== id);
      saveData(key, next);
      return next;
    }
    return current;
  } catch (error) {
    console.error(`LocalStorage delete error for "${key}".`, error);
    return false;
  }
}

/**
 * Clear all financial records for a specific user (leaves user account intact).
 */
export function clearUserFinancialData(userId) {
  const keys = [
    STORAGE_KEYS.TRANSACTIONS,
    STORAGE_KEYS.BUDGETS,
    STORAGE_KEYS.SAVINGS_GOALS,
  ];
  keys.forEach((key) => {
    const list = getData(key, []);
    const filtered = list.filter((item) => item && item.userId !== userId);
    saveData(key, filtered);
  });
}
