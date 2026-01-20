// Web stub for @react-native-google-signin/google-signin

export type User = {
  user: {
    id: string
    name: string | null
    email: string
    photo: string | null
    familyName: string | null
    givenName: string | null
  }
  scopes: string[]
  idToken: string | null
  serverAuthCode: string | null
}

export type ConfigureParams = {
  webClientId?: string
  offlineAccess?: boolean
  hostedDomain?: string
  forceCodeForRefreshToken?: boolean
  accountName?: string
  scopes?: string[]
}

export enum statusCodes {
  SIGN_IN_CANCELLED = 'SIGN_IN_CANCELLED',
  IN_PROGRESS = 'IN_PROGRESS',
  PLAY_SERVICES_NOT_AVAILABLE = 'PLAY_SERVICES_NOT_AVAILABLE',
  SIGN_IN_REQUIRED = 'SIGN_IN_REQUIRED',
}

class GoogleSignInClass {
  private configured = false

  configure(params?: ConfigureParams): void {
    console.log('[Web Stub] GoogleSignIn.configure')
    this.configured = true
  }

  async hasPlayServices(params?: { showPlayServicesUpdateDialog?: boolean }): Promise<boolean> {
    // Web doesn't have Play Services
    return false
  }

  async signIn(): Promise<User> {
    console.warn('[Web Stub] GoogleSignIn.signIn - Use web OAuth flow instead')
    throw { code: statusCodes.PLAY_SERVICES_NOT_AVAILABLE }
  }

  async signInSilently(): Promise<User> {
    console.warn('[Web Stub] GoogleSignIn.signInSilently')
    throw { code: statusCodes.SIGN_IN_REQUIRED }
  }

  async signOut(): Promise<null> {
    console.log('[Web Stub] GoogleSignIn.signOut')
    return null
  }

  async revokeAccess(): Promise<null> {
    console.log('[Web Stub] GoogleSignIn.revokeAccess')
    return null
  }

  async getCurrentUser(): Promise<User | null> {
    return null
  }

  async getTokens(): Promise<{ idToken: string; accessToken: string }> {
    throw new Error('Not signed in')
  }

  async clearCachedAccessToken(accessToken: string): Promise<null> {
    return null
  }
}

export const GoogleSignin = new GoogleSignInClass()

export default { GoogleSignin, statusCodes }
