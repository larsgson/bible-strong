// Web stub for expo-sqlite
// TODO: Could be replaced with sql.js (SQLite compiled to WebAssembly) for real functionality

export type SQLiteDatabase = {
  execAsync: (sql: string) => Promise<void>
  runAsync: (sql: string, params?: any[]) => Promise<{ lastInsertRowId: number; changes: number }>
  getFirstAsync: <T = any>(sql: string, params?: any[]) => Promise<T | null>
  getAllAsync: <T = any>(sql: string, params?: any[]) => Promise<T[]>
  closeAsync: () => Promise<void>
  transaction: (callback: (tx: SQLTransaction) => void) => void
  exec: (queries: { sql: string; args?: any[] }[], readOnly: boolean, callback: (err: any, results: any) => void) => void
}

export type SQLTransaction = {
  executeSql: (
    sql: string,
    args?: any[],
    success?: (tx: SQLTransaction, result: SQLResultSet) => void,
    error?: (tx: SQLTransaction, error: any) => boolean
  ) => void
}

export type SQLResultSet = {
  insertId?: number
  rowsAffected: number
  rows: {
    length: number
    item: (index: number) => any
    _array: any[]
  }
}

const createMockResultSet = (): SQLResultSet => ({
  rowsAffected: 0,
  rows: {
    length: 0,
    item: () => null,
    _array: [],
  },
})

const createMockTransaction = (): SQLTransaction => ({
  executeSql: (sql, args, success, error) => {
    console.warn('[Web Stub] expo-sqlite.executeSql called:', sql)
    if (success) {
      success(createMockTransaction(), createMockResultSet())
    }
  },
})

const createMockDatabase = (name: string): SQLiteDatabase => ({
  execAsync: async (sql) => {
    console.warn('[Web Stub] expo-sqlite.execAsync called:', sql)
  },
  runAsync: async (sql, params) => {
    console.warn('[Web Stub] expo-sqlite.runAsync called:', sql)
    return { lastInsertRowId: 0, changes: 0 }
  },
  getFirstAsync: async (sql, params) => {
    console.warn('[Web Stub] expo-sqlite.getFirstAsync called:', sql)
    return null
  },
  getAllAsync: async (sql, params) => {
    console.warn('[Web Stub] expo-sqlite.getAllAsync called:', sql)
    return []
  },
  closeAsync: async () => {
    console.warn('[Web Stub] expo-sqlite.closeAsync called')
  },
  transaction: (callback) => {
    console.warn('[Web Stub] expo-sqlite.transaction called')
    callback(createMockTransaction())
  },
  exec: (queries, readOnly, callback) => {
    console.warn('[Web Stub] expo-sqlite.exec called')
    callback(null, queries.map(() => createMockResultSet()))
  },
})

export function openDatabaseSync(name: string): SQLiteDatabase {
  console.warn('[Web Stub] expo-sqlite.openDatabaseSync called for:', name)
  return createMockDatabase(name)
}

export async function openDatabaseAsync(name: string): Promise<SQLiteDatabase> {
  console.warn('[Web Stub] expo-sqlite.openDatabaseAsync called for:', name)
  return createMockDatabase(name)
}

export function openDatabase(
  name: string,
  version?: string,
  description?: string,
  size?: number,
  callback?: (db: SQLiteDatabase) => void
): SQLiteDatabase {
  console.warn('[Web Stub] expo-sqlite.openDatabase called for:', name)
  const db = createMockDatabase(name)
  if (callback) callback(db)
  return db
}

export default { openDatabaseSync, openDatabaseAsync, openDatabase }
