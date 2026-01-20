import { Storage } from 'redux-persist'

// Web localStorage-based storage implementation
export const storage = {
  set: (key: string, value: string | number | boolean) => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, String(value))
    }
  },
  getString: (key: string): string | undefined => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key) ?? undefined
    }
    return undefined
  },
  getBoolean: (key: string): boolean | undefined => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const value = window.localStorage.getItem(key)
      if (value === 'true') return true
      if (value === 'false') return false
      return undefined
    }
    return undefined
  },
  remove: (key: string) => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key)
    }
  },
  clearAll: () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear()
    }
  },
}

// No migrations needed for web-only
export const hasMigratedFromAsyncStorage = true
export const hasMigratedFromFileSystem = true
export const hasMigratedToLanguageFolders = true

// Migration functions - no-ops for web
export async function migrateFromAsyncStorage(): Promise<void> {}
export async function migrateFromFileSystemStorage(): Promise<void> {}

export const useMigrateFromAsyncStorage = () => true
export const useMigrateFromFileSystemStorage = () => true
export const useMigrateToLanguageFolders = () => true

// Redux persist compatible storage
export const mmkvStorage: Storage = {
  setItem: (key, value) => {
    storage.set(key, value)
    return Promise.resolve(true)
  },
  getItem: key => {
    const value = storage.getString(key)
    return Promise.resolve(value)
  },
  removeItem: key => {
    storage.remove(key)
    return Promise.resolve()
  },
}
