// Web stub for expo-updates

export type UpdateCheckResult = {
  isAvailable: boolean
  manifest?: any
  isRollBackToEmbedded?: boolean
}

export type UpdateFetchResult = {
  isNew: boolean
  manifest?: any
  isRollBackToEmbedded?: boolean
}

export type UpdatesInfo = {
  currentlyRunning: {
    updateId?: string
    channel?: string
    createdAt?: Date
    isEmbeddedLaunch: boolean
    isEmergencyLaunch: boolean
    manifest?: any
    runtimeVersion?: string
  }
  availableUpdate?: {
    updateId?: string
    createdAt?: Date
    manifest?: any
  }
  downloadedUpdate?: {
    updateId?: string
    createdAt?: Date
    manifest?: any
  }
  isUpdateAvailable: boolean
  isUpdatePending: boolean
}

export const isEnabled = false
export const isEmbeddedLaunch = true
export const isEmergencyLaunch = false
export const channel = 'default'
export const runtimeVersion = '1.0.0'
export const updateId = null
export const createdAt = null
export const manifest = null

export async function checkForUpdateAsync(): Promise<UpdateCheckResult> {
  console.log('[Web Stub] expo-updates.checkForUpdateAsync - not available on web')
  return { isAvailable: false }
}

export async function fetchUpdateAsync(): Promise<UpdateFetchResult> {
  console.log('[Web Stub] expo-updates.fetchUpdateAsync - not available on web')
  return { isNew: false }
}

export async function reloadAsync(): Promise<void> {
  console.log('[Web Stub] expo-updates.reloadAsync - reloading page')
  if (typeof window !== 'undefined') {
    window.location.reload()
  }
}

export async function readLogEntriesAsync(maxAge?: number): Promise<any[]> {
  return []
}

export async function clearLogEntriesAsync(): Promise<void> {}

export function useUpdates(): UpdatesInfo {
  return {
    currentlyRunning: {
      isEmbeddedLaunch: true,
      isEmergencyLaunch: false,
    },
    isUpdateAvailable: false,
    isUpdatePending: false,
  }
}

export function addListener(listener: (event: any) => void): { remove: () => void } {
  return { remove: () => {} }
}

export default {
  isEnabled,
  isEmbeddedLaunch,
  isEmergencyLaunch,
  channel,
  runtimeVersion,
  updateId,
  createdAt,
  manifest,
  checkForUpdateAsync,
  fetchUpdateAsync,
  reloadAsync,
  readLogEntriesAsync,
  clearLogEntriesAsync,
  useUpdates,
  addListener,
}
