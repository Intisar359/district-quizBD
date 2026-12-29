import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'district_quiz_token';

export interface DecodedToken {
  sub: string;
  email: string;
  name: string;
  exp?: number;
}

export function login(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event('auth-change'));
}

export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event('auth-change'));
}

export function bearerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser(): DecodedToken | null {
  const token = bearerToken();
  if (!token) return null;
  try {
    const decoded = jwtDecode<DecodedToken>(token);
    if (decoded.exp && decoded.exp * 1000 < Date.now()) {
      logout();
      return null;
    }
    return decoded;
  } catch {
    logout();
    return null;
  }
}