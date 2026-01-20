// Web stub for @react-native-firebase/remote-config

export type ConfigValue = {
  asBoolean: () => boolean
  asNumber: () => number
  asString: () => string
  getSource: () => 'default' | 'remote' | 'static'
}

export type ConfigValues = Record<string, ConfigValue>

const createConfigValue = (value: any): ConfigValue => ({
  asBoolean: () => Boolean(value),
  asNumber: () => Number(value) || 0,
  asString: () => String(value ?? ''),
  getSource: () => 'default',
})

const defaultConfig: Record<string, any> = {}

const remoteConfig = () => ({
  setDefaults: async (defaults: Record<string, any>) => {
    Object.assign(defaultConfig, defaults)
  },

  setDefaultsFromResource: async (resourceName: string) => {},

  fetch: async (expirationDuration?: number) => {
    console.warn('[Web Stub] Remote Config: fetch')
  },

  fetchAndActivate: async () => {
    console.warn('[Web Stub] Remote Config: fetchAndActivate')
    return true
  },

  activate: async () => true,

  ensureInitialized: async () => {},

  getValue: (key: string): ConfigValue => {
    return createConfigValue(defaultConfig[key])
  },

  getAll: (): ConfigValues => {
    const result: ConfigValues = {}
    for (const key of Object.keys(defaultConfig)) {
      result[key] = createConfigValue(defaultConfig[key])
    }
    return result
  },

  getBoolean: (key: string) => Boolean(defaultConfig[key]),
  getNumber: (key: string) => Number(defaultConfig[key]) || 0,
  getString: (key: string) => String(defaultConfig[key] ?? ''),

  settings: {
    fetchTimeMillis: 0,
    lastFetchStatus: 'success',
    minimumFetchIntervalMillis: 43200000,
  },

  setConfigSettings: (settings: any) => {},
})

export function getRemoteConfig() {
  return remoteConfig()
}

export default remoteConfig
