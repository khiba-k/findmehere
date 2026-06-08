export type AuthProvider = 'google' | 'microsoft';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  provider: AuthProvider;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
}
