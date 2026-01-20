// Web stub for @react-native-firebase/app

export type FirebaseApp = {
  name: string
  options: Record<string, any>
}

const defaultApp: FirebaseApp = {
  name: '[DEFAULT]',
  options: {},
}

const firebase = () => ({
  app: (name?: string) => defaultApp,
  apps: [defaultApp],
  initializeApp: (options: Record<string, any>, name?: string) => defaultApp,
})

export function getApp(name?: string): FirebaseApp {
  return defaultApp
}

export function getApps(): FirebaseApp[] {
  return [defaultApp]
}

export function initializeApp(options: Record<string, any>, name?: string): FirebaseApp {
  return defaultApp
}

export default firebase
