import { AppState, StorageEnvelope, CurrencySettings } from '../types';

const APP_STORAGE_KEY = 'globalpath_app_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;

/**
 * Gracefully migrate state between versions if structure changes.
 */
const migrateState = (oldState: any, oldVersion: number, newVersion: number): AppState => {
  let migrated = { ...oldState };

  // 1. Auth and Onboarding migration
  if (!migrated.auth) {
    migrated.auth = { isLoggedIn: false };
  }
  
  if (!migrated.onboarding) {
    migrated.onboarding = { hasCompleted: (migrated.subjects?.length > 0) };
    if (migrated.onboarding.hasCompleted) {
       migrated.auth.isLoggedIn = true;
       // If legacy user is logged in but has no userId, we assign a fallback
       if (!migrated.auth.userId) migrated.auth.userId = 'legacy_user_id';
    }
  }

  // 2. Per-user currency migration
  if (!migrated.currencyByUserId) {
    migrated.currencyByUserId = {};
  }

  // If user is logged in, ensure they have an entry in currencyByUserId
  if (migrated.auth.isLoggedIn && migrated.auth.userId) {
    if (!migrated.currencyByUserId[migrated.auth.userId]) {
      // Prioritize legacy global currency, then USD default
      const legacyCurrency: CurrencySettings = migrated.currency ?? { code: 'USD', symbol: '$' };
      migrated.currencyByUserId[migrated.auth.userId] = legacyCurrency;
    }
  }

  // Final global fallback
  if (!migrated.currency) {
    migrated.currency = { code: 'USD', symbol: '$' };
  }

  return migrated as AppState;
};

/**
 * Loads the application state from local storage.
 */
export const loadAppState = (): AppState | null => {
  try {
    const serialized = localStorage.getItem(APP_STORAGE_KEY);
    
    if (!serialized || serialized === "undefined" || serialized === "null") {
      return null;
    }

    const envelope: StorageEnvelope = JSON.parse(serialized);

    // Basic migration and default value ensuring
    const dataWithDefaults = migrateState(envelope.data, envelope.version, CURRENT_SCHEMA_VERSION);

    return dataWithDefaults;
  } catch (error) {
    console.error("GlobalPath: Failed to load app state from storage.", error);
    return null;
  }
};

/**
 * Saves the application state to local storage with versioning.
 */
export const saveAppState = (data: AppState): void => {
  try {
    const envelope: StorageEnvelope = {
      version: CURRENT_SCHEMA_VERSION,
      lastUpdated: new Date().toISOString(),
      data
    };
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(envelope));
  } catch (error) {
    console.error("GlobalPath: Persistence failure.", error);
  }
};

/**
 * Clears the application state from local storage.
 */
export const clearAppState = (): void => {
  localStorage.removeItem(APP_STORAGE_KEY);
};