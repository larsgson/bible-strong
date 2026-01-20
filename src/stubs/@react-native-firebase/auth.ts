// Web stub for @react-native-firebase/auth

export type FirebaseAuthTypes = {
  User: User
  UserCredential: UserCredential
}

export type User = {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  emailVerified: boolean
  isAnonymous: boolean
  phoneNumber: string | null
  providerId: string
  metadata: {
    creationTime?: string
    lastSignInTime?: string
  }
  providerData: any[]
  refreshToken: string
  tenantId: string | null
  delete: () => Promise<void>
  getIdToken: (forceRefresh?: boolean) => Promise<string>
  getIdTokenResult: (forceRefresh?: boolean) => Promise<any>
  reload: () => Promise<void>
  toJSON: () => object
}

export type UserCredential = {
  user: User
  additionalUserInfo?: any
  credential?: any
}

type AuthStateCallback = (user: User | null) => void
const authStateListeners: AuthStateCallback[] = []
let currentUser: User | null = null

const mockUser: User = {
  uid: '',
  email: null,
  displayName: null,
  photoURL: null,
  emailVerified: false,
  isAnonymous: false,
  phoneNumber: null,
  providerId: 'firebase',
  metadata: {},
  providerData: [],
  refreshToken: '',
  tenantId: null,
  delete: async () => {},
  getIdToken: async () => '',
  getIdTokenResult: async () => ({}),
  reload: async () => {},
  toJSON: () => ({}),
}

const auth = () => ({
  currentUser,

  signInWithEmailAndPassword: async (email: string, password: string): Promise<UserCredential> => {
    console.warn('[Web Stub] Firebase Auth: signInWithEmailAndPassword')
    return { user: { ...mockUser, uid: 'web-stub-user', email } }
  },

  createUserWithEmailAndPassword: async (email: string, password: string): Promise<UserCredential> => {
    console.warn('[Web Stub] Firebase Auth: createUserWithEmailAndPassword')
    return { user: { ...mockUser, uid: 'web-stub-user', email } }
  },

  signInAnonymously: async (): Promise<UserCredential> => {
    console.warn('[Web Stub] Firebase Auth: signInAnonymously')
    return { user: { ...mockUser, uid: 'anonymous-user', isAnonymous: true } }
  },

  signInWithCredential: async (credential: any): Promise<UserCredential> => {
    console.warn('[Web Stub] Firebase Auth: signInWithCredential')
    return { user: { ...mockUser, uid: 'credential-user' } }
  },

  signInWithCustomToken: async (token: string): Promise<UserCredential> => {
    console.warn('[Web Stub] Firebase Auth: signInWithCustomToken')
    return { user: { ...mockUser, uid: 'custom-token-user' } }
  },

  signOut: async () => {
    currentUser = null
    authStateListeners.forEach(cb => cb(null))
  },

  sendPasswordResetEmail: async (email: string) => {
    console.warn('[Web Stub] Firebase Auth: sendPasswordResetEmail')
  },

  onAuthStateChanged: (callback: AuthStateCallback) => {
    authStateListeners.push(callback)
    callback(currentUser)
    return () => {
      const idx = authStateListeners.indexOf(callback)
      if (idx > -1) authStateListeners.splice(idx, 1)
    }
  },

  onIdTokenChanged: (callback: AuthStateCallback) => {
    authStateListeners.push(callback)
    callback(currentUser)
    return () => {
      const idx = authStateListeners.indexOf(callback)
      if (idx > -1) authStateListeners.splice(idx, 1)
    }
  },
})

export function getAuth() {
  return auth()
}

export class GoogleAuthProvider {
  static PROVIDER_ID = 'google.com'
  static credential(idToken?: string, accessToken?: string) {
    return { providerId: 'google.com', token: idToken || accessToken }
  }
}

export class AppleAuthProvider {
  static PROVIDER_ID = 'apple.com'
  static credential(params: { idToken: string; nonce: string }) {
    return { providerId: 'apple.com', ...params }
  }
}

export default auth
