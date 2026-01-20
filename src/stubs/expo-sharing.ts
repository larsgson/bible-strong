// Web stub for expo-sharing
export async function shareAsync(url: string, options?: any): Promise<void> {
  console.warn('[Web Stub] expo-sharing.shareAsync not available on web')
  // Try native Web Share API if available
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ url })
    } catch (e) {
      console.log('Web share cancelled or failed:', e)
    }
  }
}

export async function isAvailableAsync(): Promise<boolean> {
  return typeof navigator !== 'undefined' && !!navigator.share
}

export default { shareAsync, isAvailableAsync }
