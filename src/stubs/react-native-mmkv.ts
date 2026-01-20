// Web stub for react-native-mmkv
// Uses localStorage as backend

export type MMKVConfiguration = {
  id?: string
  path?: string
  encryptionKey?: string
}

export interface MMKVInterface {
  set(key: string, value: string | number | boolean): void
  getString(key: string): string | undefined
  getNumber(key: string): number | undefined
  getBoolean(key: string): boolean | undefined
  contains(key: string): boolean
  delete(key: string): void
  clearAll(): void
  getAllKeys(): string[]
  recrypt(encryptionKey: string | undefined): void
  remove(key: string): void
}

const createStorage = (id: string = 'default'): MMKVInterface => {
  const prefix = `mmkv_${id}_`

  const getKey = (key: string) => `${prefix}${key}`

  return {
    set(key: string, value: string | number | boolean): void {
      if (typeof localStorage !== 'undefined') {
        const storageKey = getKey(key)
        const type = typeof value
        localStorage.setItem(storageKey, JSON.stringify({ type, value }))
      }
    },

    getString(key: string): string | undefined {
      if (typeof localStorage !== 'undefined') {
        const item = localStorage.getItem(getKey(key))
        if (item) {
          try {
            const parsed = JSON.parse(item)
            return typeof parsed.value === 'string' ? parsed.value : String(parsed.value)
          } catch {
            return item
          }
        }
      }
      return undefined
    },

    getNumber(key: string): number | undefined {
      if (typeof localStorage !== 'undefined') {
        const item = localStorage.getItem(getKey(key))
        if (item) {
          try {
            const parsed = JSON.parse(item)
            return Number(parsed.value)
          } catch {
            return Number(item)
          }
        }
      }
      return undefined
    },

    getBoolean(key: string): boolean | undefined {
      if (typeof localStorage !== 'undefined') {
        const item = localStorage.getItem(getKey(key))
        if (item) {
          try {
            const parsed = JSON.parse(item)
            return Boolean(parsed.value)
          } catch {
            return item === 'true'
          }
        }
      }
      return undefined
    },

    contains(key: string): boolean {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(getKey(key)) !== null
      }
      return false
    },

    delete(key: string): void {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(getKey(key))
      }
    },

    remove(key: string): void {
      this.delete(key)
    },

    clearAll(): void {
      if (typeof localStorage !== 'undefined') {
        const keysToRemove: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key?.startsWith(prefix)) {
            keysToRemove.push(key)
          }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key))
      }
    },

    getAllKeys(): string[] {
      if (typeof localStorage !== 'undefined') {
        const keys: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key?.startsWith(prefix)) {
            keys.push(key.slice(prefix.length))
          }
        }
        return keys
      }
      return []
    },

    recrypt(encryptionKey: string | undefined): void {
      console.warn('[Web Stub] MMKV.recrypt not supported on web')
    },
  }
}

export class MMKV implements MMKVInterface {
  private storage: MMKVInterface

  constructor(configuration?: MMKVConfiguration) {
    this.storage = createStorage(configuration?.id)
  }

  set(key: string, value: string | number | boolean): void {
    this.storage.set(key, value)
  }

  getString(key: string): string | undefined {
    return this.storage.getString(key)
  }

  getNumber(key: string): number | undefined {
    return this.storage.getNumber(key)
  }

  getBoolean(key: string): boolean | undefined {
    return this.storage.getBoolean(key)
  }

  contains(key: string): boolean {
    return this.storage.contains(key)
  }

  delete(key: string): void {
    this.storage.delete(key)
  }

  remove(key: string): void {
    this.storage.remove(key)
  }

  clearAll(): void {
    this.storage.clearAll()
  }

  getAllKeys(): string[] {
    return this.storage.getAllKeys()
  }

  recrypt(encryptionKey: string | undefined): void {
    this.storage.recrypt(encryptionKey)
  }
}

export function createMMKV(configuration?: MMKVConfiguration): MMKVInterface {
  return new MMKV(configuration)
}

export default { MMKV, createMMKV }
