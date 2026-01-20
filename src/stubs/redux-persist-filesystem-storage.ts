// Web stub for redux-persist-filesystem-storage
// Uses localStorage as backend

const FilesystemStorage = {
  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`redux_persist_${key}`, value)
    }
  },

  getItem: async (key: string): Promise<string | null> => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(`redux_persist_${key}`)
    }
    return null
  },

  removeItem: async (key: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(`redux_persist_${key}`)
    }
  },

  getAllKeys: async (): Promise<string[]> => {
    if (typeof localStorage !== 'undefined') {
      const keys: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key?.startsWith('redux_persist_')) {
          keys.push(key.replace('redux_persist_', ''))
        }
      }
      return keys
    }
    return []
  },

  clear: async (): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key?.startsWith('redux_persist_')) {
          keysToRemove.push(key)
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key))
    }
  },
}

export default FilesystemStorage
