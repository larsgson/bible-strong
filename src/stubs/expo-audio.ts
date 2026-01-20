// Web stub for expo-audio

export type AudioSource = {
  uri?: string
  headers?: Record<string, string>
}

export type AudioStatus = {
  isLoaded: boolean
  isPlaying: boolean
  isBuffering: boolean
  durationMillis?: number
  positionMillis: number
  rate: number
  volume: number
  isMuted: boolean
  shouldPlay: boolean
  didJustFinish?: boolean
}

export type AudioPlayer = {
  play: () => Promise<void>
  pause: () => Promise<void>
  stop: () => Promise<void>
  seekTo: (positionMillis: number) => Promise<void>
  setRate: (rate: number) => Promise<void>
  setVolume: (volume: number) => Promise<void>
  setMuted: (muted: boolean) => Promise<void>
  getStatusAsync: () => Promise<AudioStatus>
  unloadAsync: () => Promise<void>
  release: () => void
  currentStatus: AudioStatus
  id: number
}

let playerIdCounter = 0

export function useAudioPlayer(source?: AudioSource | null): AudioPlayer {
  const audio = typeof window !== 'undefined' ? new Audio(source?.uri) : null
  const id = ++playerIdCounter

  const defaultStatus: AudioStatus = {
    isLoaded: false,
    isPlaying: false,
    isBuffering: false,
    positionMillis: 0,
    rate: 1,
    volume: 1,
    isMuted: false,
    shouldPlay: false,
  }

  return {
    id,
    currentStatus: defaultStatus,
    play: async () => {
      if (audio) await audio.play()
    },
    pause: async () => {
      if (audio) audio.pause()
    },
    stop: async () => {
      if (audio) {
        audio.pause()
        audio.currentTime = 0
      }
    },
    seekTo: async (positionMillis) => {
      if (audio) audio.currentTime = positionMillis / 1000
    },
    setRate: async (rate) => {
      if (audio) audio.playbackRate = rate
    },
    setVolume: async (volume) => {
      if (audio) audio.volume = volume
    },
    setMuted: async (muted) => {
      if (audio) audio.muted = muted
    },
    getStatusAsync: async () => {
      if (!audio) return defaultStatus
      return {
        isLoaded: audio.readyState >= 2,
        isPlaying: !audio.paused,
        isBuffering: audio.readyState < 3,
        durationMillis: (audio.duration || 0) * 1000,
        positionMillis: (audio.currentTime || 0) * 1000,
        rate: audio.playbackRate,
        volume: audio.volume,
        isMuted: audio.muted,
        shouldPlay: !audio.paused,
      }
    },
    unloadAsync: async () => {
      if (audio) {
        audio.pause()
        audio.src = ''
      }
    },
    release: () => {
      if (audio) {
        audio.pause()
        audio.src = ''
      }
    },
  }
}

export function useAudioPlayerStatus(player: AudioPlayer): AudioStatus {
  return player.currentStatus
}

export async function setAudioModeAsync(mode: any): Promise<void> {
  console.warn('[Web Stub] expo-audio.setAudioModeAsync not fully supported on web')
}

export default { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync }
