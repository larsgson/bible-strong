// Web stub for react-native-track-player

export enum State {
  None = 'none',
  Ready = 'ready',
  Playing = 'playing',
  Paused = 'paused',
  Stopped = 'stopped',
  Buffering = 'buffering',
  Loading = 'loading',
}

export enum Event {
  PlaybackState = 'playback-state',
  PlaybackError = 'playback-error',
  PlaybackQueueEnded = 'playback-queue-ended',
  PlaybackTrackChanged = 'playback-track-changed',
  PlaybackProgressUpdated = 'playback-progress-updated',
  RemotePlay = 'remote-play',
  RemotePause = 'remote-pause',
  RemoteStop = 'remote-stop',
  RemoteSkip = 'remote-skip',
  RemoteNext = 'remote-next',
  RemotePrevious = 'remote-previous',
  RemoteSeek = 'remote-seek',
}

export enum Capability {
  Play = 'play',
  Pause = 'pause',
  Stop = 'stop',
  SeekTo = 'seek-to',
  Skip = 'skip',
  SkipToNext = 'skip-to-next',
  SkipToPrevious = 'skip-to-previous',
}

export enum RepeatMode {
  Off = 0,
  Track = 1,
  Queue = 2,
}

export type Track = {
  id?: string
  url: string
  title?: string
  artist?: string
  album?: string
  artwork?: string
  duration?: number
}

export type Progress = {
  position: number
  duration: number
  buffered: number
}

export type PlaybackState = {
  state: State
}

let currentTrack: Track | null = null
let queue: Track[] = []
let audio: HTMLAudioElement | null = null
const listeners: Map<string, Function[]> = new Map()

const emit = (event: string, data?: any) => {
  const eventListeners = listeners.get(event) || []
  eventListeners.forEach(fn => fn(data))
}

const TrackPlayer = {
  setupPlayer: async () => {
    if (typeof window !== 'undefined') {
      audio = new Audio()
      audio.addEventListener('ended', () => emit(Event.PlaybackQueueEnded))
      audio.addEventListener('playing', () => emit(Event.PlaybackState, { state: State.Playing }))
      audio.addEventListener('pause', () => emit(Event.PlaybackState, { state: State.Paused }))
    }
  },

  updateOptions: async (options: any) => {},

  add: async (tracks: Track | Track[]) => {
    const tracksArray = Array.isArray(tracks) ? tracks : [tracks]
    queue.push(...tracksArray)
  },

  remove: async (indices: number[]) => {
    indices.sort((a, b) => b - a).forEach(i => queue.splice(i, 1))
  },

  skip: async (index: number) => {
    if (queue[index]) {
      currentTrack = queue[index]
      if (audio) {
        audio.src = currentTrack.url
        await audio.play()
      }
    }
  },

  skipToNext: async () => {
    const currentIndex = queue.findIndex(t => t === currentTrack)
    if (currentIndex < queue.length - 1) {
      await TrackPlayer.skip(currentIndex + 1)
    }
  },

  skipToPrevious: async () => {
    const currentIndex = queue.findIndex(t => t === currentTrack)
    if (currentIndex > 0) {
      await TrackPlayer.skip(currentIndex - 1)
    }
  },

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

  seekTo: async (position: number) => {
    if (audio) audio.currentTime = position
  },

  setRate: async (rate: number) => {
    if (audio) audio.playbackRate = rate
  },

  setVolume: async (volume: number) => {
    if (audio) audio.volume = volume
  },

  setRepeatMode: async (mode: RepeatMode) => {},

  getQueue: async () => queue,

  getActiveTrack: async () => currentTrack,

  getActiveTrackIndex: async () => queue.findIndex(t => t === currentTrack),

  getProgress: async (): Promise<Progress> => ({
    position: audio?.currentTime || 0,
    duration: audio?.duration || 0,
    buffered: 0,
  }),

  getPlaybackState: async (): Promise<PlaybackState> => ({
    state: audio?.paused ? State.Paused : audio ? State.Playing : State.None,
  }),

  reset: async () => {
    queue = []
    currentTrack = null
    if (audio) {
      audio.pause()
      audio.src = ''
    }
  },

  registerPlaybackService: (factory: () => any) => {},

  addEventListener: (event: string, listener: Function) => {
    if (!listeners.has(event)) listeners.set(event, [])
    listeners.get(event)!.push(listener)
    return { remove: () => {
      const arr = listeners.get(event) || []
      const idx = arr.indexOf(listener)
      if (idx > -1) arr.splice(idx, 1)
    }}
  },
}

export function usePlaybackState(): PlaybackState {
  return { state: audio?.paused ? State.Paused : audio ? State.Playing : State.None }
}

export function useProgress(interval?: number): Progress {
  return {
    position: audio?.currentTime || 0,
    duration: audio?.duration || 0,
    buffered: 0,
  }
}

export function useActiveTrack(): Track | undefined {
  return currentTrack || undefined
}

export default TrackPlayer
