// Web stub for expo-speech using Web Speech API
export type Voice = {
  identifier: string
  name: string
  quality: string
  language: string
}

export type SpeechOptions = {
  language?: string
  pitch?: number
  rate?: number
  voice?: string
  volume?: number
  onStart?: () => void
  onDone?: () => void
  onStopped?: () => void
  onError?: (error: any) => void
}

export function speak(text: string, options?: SpeechOptions): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text)
    if (options?.language) utterance.lang = options.language
    if (options?.pitch) utterance.pitch = options.pitch
    if (options?.rate) utterance.rate = options.rate
    if (options?.volume) utterance.volume = options.volume
    if (options?.onStart) utterance.onstart = options.onStart
    if (options?.onDone) utterance.onend = options.onDone
    if (options?.onError) utterance.onerror = options.onError
    window.speechSynthesis.speak(utterance)
  } else {
    console.warn('[Web Stub] expo-speech.speak: Web Speech API not available')
  }
}

export function stop(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

export function pause(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause()
  }
}

export function resume(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume()
  }
}

export async function isSpeakingAsync(): Promise<boolean> {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return window.speechSynthesis.speaking
  }
  return false
}

export async function getAvailableVoicesAsync(): Promise<Voice[]> {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const voices = window.speechSynthesis.getVoices()
    return voices.map(v => ({
      identifier: v.voiceURI,
      name: v.name,
      quality: v.localService ? 'Default' : 'Enhanced',
      language: v.lang,
    }))
  }
  return []
}

export default { speak, stop, pause, resume, isSpeakingAsync, getAvailableVoicesAsync }
