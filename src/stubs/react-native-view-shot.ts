// Web stub for react-native-view-shot
import { RefObject } from 'react'

export type CaptureOptions = {
  width?: number
  height?: number
  format?: 'png' | 'jpg' | 'webm' | 'raw'
  quality?: number
  result?: 'tmpfile' | 'base64' | 'data-uri' | 'zip-base64'
  snapshotContentContainer?: boolean
}

export async function captureRef(
  ref: RefObject<any> | number,
  options?: CaptureOptions
): Promise<string> {
  console.warn('[Web Stub] react-native-view-shot.captureRef not fully supported on web')
  // Would need html2canvas or similar library for real implementation
  return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
}

export async function captureScreen(options?: CaptureOptions): Promise<string> {
  console.warn('[Web Stub] react-native-view-shot.captureScreen not supported on web')
  return ''
}

export function releaseCapture(uri: string): void {}

export default { captureRef, captureScreen, releaseCapture }
