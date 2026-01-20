// Web stub for @invertase/react-native-apple-authentication

export enum AppleAuthRequestOperation {
  IMPLICIT = 0,
  LOGIN = 1,
  REFRESH = 2,
  LOGOUT = 3,
}

export enum AppleAuthRequestScope {
  EMAIL = 0,
  FULL_NAME = 1,
}

export enum AppleAuthCredentialState {
  REVOKED = 0,
  AUTHORIZED = 1,
  NOT_FOUND = 2,
  TRANSFERRED = 3,
}

export enum AppleAuthRealUserStatus {
  UNSUPPORTED = 0,
  UNKNOWN = 1,
  LIKELY_REAL = 2,
}

export type AppleAuthRequestResponse = {
  nonce: string
  user: string
  fullName: {
    namePrefix: string | null
    givenName: string | null
    middleName: string | null
    familyName: string | null
    nameSuffix: string | null
    nickname: string | null
  } | null
  realUserStatus: AppleAuthRealUserStatus
  authorizedScopes: AppleAuthRequestScope[]
  identityToken: string | null
  email: string | null
  state: string | null
  authorizationCode: string | null
}

export type AppleRequestOptions = {
  requestedOperation?: AppleAuthRequestOperation
  requestedScopes?: AppleAuthRequestScope[]
  user?: string
  state?: string
  nonce?: string
}

const appleAuth = {
  isSupported: false, // Apple Sign-In on web requires different setup

  performRequest: async (options: AppleRequestOptions): Promise<AppleAuthRequestResponse> => {
    console.warn('[Web Stub] Apple Auth not supported on web via this library')
    throw new Error('Apple Sign-In not available on web')
  },

  getCredentialStateForUser: async (user: string): Promise<AppleAuthCredentialState> => {
    return AppleAuthCredentialState.NOT_FOUND
  },

  onCredentialRevoked: (listener: () => void): () => void => {
    return () => {}
  },

  Operation: AppleAuthRequestOperation,
  Scope: AppleAuthRequestScope,
  CredentialState: AppleAuthCredentialState,
  RealUserStatus: AppleAuthRealUserStatus,
}

export const AppleButton = () => {
  console.warn('[Web Stub] AppleButton not available on web')
  return null
}

AppleButton.Style = {
  WHITE: 'white',
  WHITE_OUTLINE: 'white-outline',
  BLACK: 'black',
}

AppleButton.Type = {
  SIGN_IN: 'sign-in',
  CONTINUE: 'continue',
  SIGN_UP: 'sign-up',
}

export default appleAuth
