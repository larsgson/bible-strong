// Web stub for @react-native-firebase/analytics

export type FirebaseAnalyticsTypes = {
  Module: any
}

const analytics = () => ({
  logEvent: async (name: string, params?: Record<string, any>) => {
    console.log('[Web Analytics]', name, params)
  },
  logScreenView: async (params: { screen_name: string; screen_class?: string }) => {
    console.log('[Web Analytics] Screen View:', params.screen_name)
  },
  setUserId: async (id: string | null) => {},
  setUserProperty: async (name: string, value: string | null) => {},
  setUserProperties: async (properties: Record<string, string | null>) => {},
  setAnalyticsCollectionEnabled: async (enabled: boolean) => {},
  resetAnalyticsData: async () => {},
})

export function getAnalytics() {
  return analytics()
}

export function logEvent(analytics: any, name: string, params?: Record<string, any>) {
  console.log('[Web Analytics]', name, params)
}

export function logScreenView(analytics: any, params: { screen_name: string; screen_class?: string }) {
  console.log('[Web Analytics] Screen View:', params.screen_name)
}

export function setUserId(analytics: any, id: string | null) {}

export function setUserProperty(analytics: any, name: string, value: string | null) {}

export default analytics
