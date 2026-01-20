// Web stub for rn-fetch-blob

export type FetchBlobResponse = {
  info: () => { status: number; headers: Record<string, string> }
  text: () => string
  json: () => any
  base64: () => string
  path: () => string
  flush: () => void
}

export type StatResult = {
  filename: string
  path: string
  size: number
  type: 'file' | 'directory'
  lastModified: number
}

const fs = {
  dirs: {
    DocumentDir: '/documents',
    CacheDir: '/cache',
    MainBundleDir: '/bundle',
    LibraryDir: '/library',
    DownloadDir: '/downloads',
  },

  writeFile: async (path: string, data: string, encoding?: string): Promise<void> => {
    console.warn('[Web Stub] RNFetchBlob.fs.writeFile - using localStorage fallback')
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`rnfb_${path}`, data)
    }
  },

  readFile: async (path: string, encoding?: string): Promise<string> => {
    console.warn('[Web Stub] RNFetchBlob.fs.readFile - using localStorage fallback')
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(`rnfb_${path}`) || ''
    }
    return ''
  },

  exists: async (path: string): Promise<boolean> => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(`rnfb_${path}`) !== null
    }
    return false
  },

  unlink: async (path: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(`rnfb_${path}`)
    }
  },

  mkdir: async (path: string): Promise<void> => {
    // No-op on web
  },

  ls: async (path: string): Promise<string[]> => {
    console.warn('[Web Stub] RNFetchBlob.fs.ls not fully supported')
    return []
  },

  stat: async (path: string): Promise<StatResult> => {
    const content = typeof localStorage !== 'undefined' ? localStorage.getItem(`rnfb_${path}`) : null
    return {
      filename: path.split('/').pop() || '',
      path,
      size: content?.length || 0,
      type: 'file',
      lastModified: Date.now(),
    }
  },

  cp: async (src: string, dest: string): Promise<void> => {
    const content = await fs.readFile(src)
    await fs.writeFile(dest, content)
  },

  mv: async (src: string, dest: string): Promise<void> => {
    const content = await fs.readFile(src)
    await fs.writeFile(dest, content)
    await fs.unlink(src)
  },

  isDir: async (path: string): Promise<boolean> => {
    return false
  },

  hash: async (path: string, algorithm: string): Promise<string> => {
    console.warn('[Web Stub] RNFetchBlob.fs.hash not implemented')
    return ''
  },

  appendFile: async (path: string, data: string, encoding?: string): Promise<void> => {
    const existing = await fs.readFile(path)
    await fs.writeFile(path, existing + data)
  },
}

const RNFetchBlob = {
  fs,

  fetch: async (method: string, url: string, headers?: Record<string, string>, body?: any): Promise<FetchBlobResponse> => {
    const response = await fetch(url, { method, headers, body })
    const text = await response.text()

    return {
      info: () => ({
        status: response.status,
        headers: Object.fromEntries(response.headers.entries()),
      }),
      text: () => text,
      json: () => JSON.parse(text),
      base64: () => btoa(text),
      path: () => '',
      flush: () => {},
    }
  },

  config: (options: any) => ({
    fetch: RNFetchBlob.fetch,
  }),

  base64: {
    encode: (input: string) => btoa(input),
    decode: (input: string) => atob(input),
  },

  wrap: (path: string) => `RNFetchBlob-file://${path}`,
}

export default RNFetchBlob
