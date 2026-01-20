// Web stub for @react-native-firebase/storage

export type Reference = {
  bucket: string
  fullPath: string
  name: string
  parent: Reference | null
  root: Reference
  storage: any
  child: (path: string) => Reference
  delete: () => Promise<void>
  getDownloadURL: () => Promise<string>
  getMetadata: () => Promise<any>
  list: (options?: any) => Promise<{ items: Reference[]; prefixes: Reference[] }>
  listAll: () => Promise<{ items: Reference[]; prefixes: Reference[] }>
  put: (data: any, metadata?: any) => UploadTask
  putFile: (localPath: string, metadata?: any) => UploadTask
  putString: (data: string, format?: string, metadata?: any) => UploadTask
  updateMetadata: (metadata: any) => Promise<any>
  writeToFile: (localPath: string) => Task
}

export type UploadTask = {
  cancel: () => boolean
  catch: (onRejected: (error: any) => any) => Promise<any>
  on: (event: string, ...args: any[]) => () => void
  pause: () => boolean
  resume: () => boolean
  then: (onFulfilled?: any, onRejected?: any) => Promise<any>
  snapshot: any
}

export type Task = {
  cancel: () => boolean
  catch: (onRejected: (error: any) => any) => Promise<any>
  on: (event: string, ...args: any[]) => () => void
  pause: () => boolean
  resume: () => boolean
  then: (onFulfilled?: any, onRejected?: any) => Promise<any>
  snapshot: any
}

const createMockTask = (): UploadTask => ({
  cancel: () => true,
  catch: (fn) => Promise.reject(new Error('Not implemented')).catch(fn),
  on: () => () => {},
  pause: () => true,
  resume: () => true,
  then: (onFulfilled) => Promise.resolve({ ref: createMockRef('') }).then(onFulfilled),
  snapshot: { bytesTransferred: 0, totalBytes: 0, state: 'success' },
})

const createMockRef = (path: string): Reference => ({
  bucket: 'mock-bucket',
  fullPath: path,
  name: path.split('/').pop() || '',
  parent: null,
  root: null as any,
  storage: null,
  child: (childPath) => createMockRef(`${path}/${childPath}`),
  delete: async () => { console.warn('[Web Stub] Storage: delete') },
  getDownloadURL: async () => {
    console.warn('[Web Stub] Storage: getDownloadURL')
    return `https://storage.example.com/${path}`
  },
  getMetadata: async () => ({ name: path, size: 0, contentType: 'application/octet-stream' }),
  list: async () => ({ items: [], prefixes: [] }),
  listAll: async () => ({ items: [], prefixes: [] }),
  put: () => createMockTask(),
  putFile: () => createMockTask(),
  putString: () => createMockTask(),
  updateMetadata: async (metadata) => metadata,
  writeToFile: () => createMockTask(),
})

const storage = () => ({
  ref: (path?: string) => createMockRef(path || ''),
  refFromURL: (url: string) => createMockRef(url),
  setMaxDownloadRetryTime: (time: number) => {},
  setMaxOperationRetryTime: (time: number) => {},
  setMaxUploadRetryTime: (time: number) => {},
})

export function getStorage() {
  return storage()
}

export function ref(storage: any, path?: string) {
  return createMockRef(path || '')
}

export function getDownloadURL(ref: Reference) {
  return ref.getDownloadURL()
}

export function uploadBytes(ref: Reference, data: any, metadata?: any) {
  return ref.put(data, metadata)
}

export function uploadBytesResumable(ref: Reference, data: any, metadata?: any) {
  return ref.put(data, metadata)
}

export function deleteObject(ref: Reference) {
  return ref.delete()
}

export default storage
