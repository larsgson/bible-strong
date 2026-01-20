// Web stub for @react-native-firebase/firestore

export type DocumentData = Record<string, any>
export type WhereFilterOp = '<' | '<=' | '==' | '!=' | '>=' | '>' | 'array-contains' | 'array-contains-any' | 'in' | 'not-in'
export type OrderByDirection = 'asc' | 'desc'

export type DocumentSnapshot<T = DocumentData> = {
  id: string
  ref: DocumentReference<T>
  exists: boolean
  data: () => T | undefined
  get: (fieldPath: string) => any
  metadata: { hasPendingWrites: boolean; fromCache: boolean }
}

export type QuerySnapshot<T = DocumentData> = {
  docs: DocumentSnapshot<T>[]
  empty: boolean
  size: number
  forEach: (callback: (doc: DocumentSnapshot<T>) => void) => void
  metadata: { hasPendingWrites: boolean; fromCache: boolean }
}

export type DocumentReference<T = DocumentData> = {
  id: string
  path: string
  parent: CollectionReference<T>
  get: () => Promise<DocumentSnapshot<T>>
  set: (data: T, options?: { merge?: boolean }) => Promise<void>
  update: (data: Partial<T>) => Promise<void>
  delete: () => Promise<void>
  onSnapshot: (callback: (snapshot: DocumentSnapshot<T>) => void) => () => void
  collection: (path: string) => CollectionReference
}

export type CollectionReference<T = DocumentData> = {
  id: string
  path: string
  parent: DocumentReference | null
  doc: (path?: string) => DocumentReference<T>
  add: (data: T) => Promise<DocumentReference<T>>
  get: () => Promise<QuerySnapshot<T>>
  where: (field: string, op: WhereFilterOp, value: any) => Query<T>
  orderBy: (field: string, direction?: OrderByDirection) => Query<T>
  limit: (limit: number) => Query<T>
  onSnapshot: (callback: (snapshot: QuerySnapshot<T>) => void) => () => void
}

export type Query<T = DocumentData> = {
  get: () => Promise<QuerySnapshot<T>>
  where: (field: string, op: WhereFilterOp, value: any) => Query<T>
  orderBy: (field: string, direction?: OrderByDirection) => Query<T>
  limit: (limit: number) => Query<T>
  onSnapshot: (callback: (snapshot: QuerySnapshot<T>) => void) => () => void
}

const createMockDocSnapshot = <T>(id: string, data?: T): DocumentSnapshot<T> => ({
  id,
  ref: createMockDocRef(id),
  exists: !!data,
  data: () => data,
  get: (field) => data ? (data as any)[field] : undefined,
  metadata: { hasPendingWrites: false, fromCache: true },
})

const createMockQuerySnapshot = <T>(docs: DocumentSnapshot<T>[] = []): QuerySnapshot<T> => ({
  docs,
  empty: docs.length === 0,
  size: docs.length,
  forEach: (cb) => docs.forEach(cb),
  metadata: { hasPendingWrites: false, fromCache: true },
})

const createMockDocRef = <T>(id: string, path: string = ''): DocumentReference<T> => ({
  id,
  path: path || `collection/${id}`,
  parent: createMockCollectionRef('collection'),
  get: async () => createMockDocSnapshot<T>(id),
  set: async () => { console.warn('[Web Stub] Firestore: set') },
  update: async () => { console.warn('[Web Stub] Firestore: update') },
  delete: async () => { console.warn('[Web Stub] Firestore: delete') },
  onSnapshot: (cb) => { cb(createMockDocSnapshot<T>(id)); return () => {} },
  collection: (subPath) => createMockCollectionRef(`${path}/${subPath}`),
})

const createMockQuery = <T>(): Query<T> => ({
  get: async () => createMockQuerySnapshot<T>(),
  where: () => createMockQuery<T>(),
  orderBy: () => createMockQuery<T>(),
  limit: () => createMockQuery<T>(),
  onSnapshot: (cb) => { cb(createMockQuerySnapshot<T>()); return () => {} },
})

const createMockCollectionRef = <T>(path: string): CollectionReference<T> => ({
  id: path.split('/').pop() || '',
  path,
  parent: null,
  doc: (id = Math.random().toString(36).substr(2, 9)) => createMockDocRef<T>(id, `${path}/${id}`),
  add: async (data) => {
    console.warn('[Web Stub] Firestore: add')
    return createMockDocRef<T>('new-doc', `${path}/new-doc`)
  },
  get: async () => createMockQuerySnapshot<T>(),
  where: () => createMockQuery<T>(),
  orderBy: () => createMockQuery<T>(),
  limit: () => createMockQuery<T>(),
  onSnapshot: (cb) => { cb(createMockQuerySnapshot<T>()); return () => {} },
})

const firestore = () => ({
  collection: (path: string) => createMockCollectionRef(path),
  doc: (path: string) => {
    const parts = path.split('/')
    const id = parts.pop() || ''
    return createMockDocRef(id, path)
  },
  batch: () => ({
    set: () => {},
    update: () => {},
    delete: () => {},
    commit: async () => { console.warn('[Web Stub] Firestore: batch commit') },
  }),
  runTransaction: async (fn: any) => {
    console.warn('[Web Stub] Firestore: runTransaction')
    return fn({
      get: async (ref: any) => createMockDocSnapshot(ref.id),
      set: () => {},
      update: () => {},
      delete: () => {},
    })
  },
  settings: (settings: any) => {},
  enablePersistence: async () => {},
  clearPersistence: async () => {},
})

export function getFirestore() {
  return firestore()
}

export function collection(firestore: any, path: string) {
  return createMockCollectionRef(path)
}

export function doc(firestore: any, path: string, ...pathSegments: string[]) {
  const fullPath = [path, ...pathSegments].join('/')
  const parts = fullPath.split('/')
  const id = parts.pop() || ''
  return createMockDocRef(id, fullPath)
}

export function getDoc(ref: DocumentReference) {
  return ref.get()
}

export function getDocs(query: Query | CollectionReference) {
  return query.get()
}

export function setDoc(ref: DocumentReference, data: any, options?: any) {
  return ref.set(data, options)
}

export function updateDoc(ref: DocumentReference, data: any) {
  return ref.update(data)
}

export function deleteDoc(ref: DocumentReference) {
  return ref.delete()
}

export function addDoc(collectionRef: CollectionReference, data: any) {
  return collectionRef.add(data)
}

export function query(ref: CollectionReference, ...queryConstraints: any[]) {
  return createMockQuery()
}

export function where(field: string, op: WhereFilterOp, value: any) {
  return { type: 'where', field, op, value }
}

export function orderBy(field: string, direction?: OrderByDirection) {
  return { type: 'orderBy', field, direction }
}

export function limit(n: number) {
  return { type: 'limit', n }
}

export function onSnapshot(ref: any, callback: any) {
  if (ref.onSnapshot) {
    return ref.onSnapshot(callback)
  }
  return () => {}
}

export function serverTimestamp() {
  return new Date()
}

export function Timestamp(seconds: number, nanoseconds: number) {
  return { seconds, nanoseconds, toDate: () => new Date(seconds * 1000) }
}

Timestamp.now = () => ({ seconds: Date.now() / 1000, nanoseconds: 0, toDate: () => new Date() })
Timestamp.fromDate = (date: Date) => ({ seconds: date.getTime() / 1000, nanoseconds: 0, toDate: () => date })

export const FieldValue = {
  serverTimestamp: () => new Date(),
  increment: (n: number) => ({ _increment: n }),
  arrayUnion: (...elements: any[]) => ({ _arrayUnion: elements }),
  arrayRemove: (...elements: any[]) => ({ _arrayRemove: elements }),
  delete: () => ({ _delete: true }),
}

export default firestore
