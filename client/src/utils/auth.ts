export const TOKEN_STORAGE_KEY = 'token';
export const AUTH_EXPIRED_EVENT = 'lifesense:auth-expired';

const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
export const API_BASE_URL = env?.VITE_API_BASE_URL || 'http://localhost:8080';

export interface JwtPayload {
    sub?: string;
    iat?: number;
    exp?: number;
    [key: string]: unknown;
}

// gets payload from jwt token
export function parseJwtPayload(token: string): JwtPayload | null {
    if (!token || typeof token !== 'string') {
        return null;
    }

    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) {
        return null;
    }

    try {
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        const json = new TextDecoder().decode(bytes);
        const parsed: unknown = JSON.parse(json);

        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return null;
        }

        return parsed as JwtPayload;
    } catch {
        return null;
    }
}

// gets expiration time in ms or null
export function getTokenExpirationMs(token: string): number | null {
    const payload = parseJwtPayload(token);
    if (!payload || typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
        return null;
    }

    return payload.exp * 1000;
}

// returns true if token is expired or broken
export function isTokenExpired(token: string, clockSkewMs = 0): boolean {
    const expMs = getTokenExpirationMs(token);
    if (expMs === null) {
        return true;
    }

    return Date.now() + clockSkewMs >= expMs;
}

// gets token and if token is expired it gets deleted
export function getValidToken(): string | null {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
        return null;
    }

    if (isTokenExpired(token)) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        return null;
    }

    return token;
}

export function isAuthenticated(): boolean {
    return getValidToken() !== null;
}

export function setToken(token: string): void {
    const trimmed = token.trim();
    if (!trimmed || isTokenExpired(trimmed)) {
        throw new Error('Received invalid or expired token');
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, trimmed);
}

export function clearToken(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function notifyAuthExpired(): void {
    clearToken();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}

// fetch with bearer token and logout on 401
export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
    const token = getValidToken();
    if (!token) {
        notifyAuthExpired();
        throw new Error('Authentication token is missing or expired');
    }

    const url = typeof input === 'string' && input.startsWith('/')
        ? `${API_BASE_URL}${input}`
        : input;

    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);

    const response = await fetch(url, { ...init, headers });
    if (response.status === 401) {
        notifyAuthExpired();
    }

    return response;
}
