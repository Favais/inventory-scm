const ACCESS_TOKEN_KEY = 'accessToken';
const REMEMBER_ME_KEY = 'rememberMe';

export class TokenStorage {
  // Check if tokens should persist (localStorage) or be session-only (sessionStorage)
  isRememberMe(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(REMEMBER_ME_KEY) === 'true';
  }

  // Get appropriate storage based on rememberMe setting
  private getStorage(): Storage | null {
    if (typeof window === 'undefined') return null;
    return this.isRememberMe() ? localStorage : sessionStorage;
  }

  setTokens(accessToken: string, rememberMe: boolean = false) {
    if (typeof window === 'undefined') return;

    this.clearTokens();

    if (rememberMe) {
      // Persist across browser restarts
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      localStorage.setItem(REMEMBER_ME_KEY, 'true');
    } else {
      // Clear on browser close
      sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    }
  }

  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return (
      localStorage.getItem(ACCESS_TOKEN_KEY) ||
      sessionStorage.getItem(ACCESS_TOKEN_KEY)
    );
  }

  clearTokens() {
    if (typeof window === 'undefined') return;

    localStorage.removeItem('accessToken');
    localStorage.removeItem('rememberMe');
    sessionStorage.removeItem('accessToken');
  }
}
