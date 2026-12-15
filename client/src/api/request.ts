import { authFetch } from '../utils/auth';

// sends request with token and json body, throws readable error by status code
export async function sendJson<T>(
    path: string,
    method: string,
    body?: unknown,
    errors: Record<number, string> = {},
): Promise<T | null> {
    let res: Response;
    try {
        res = await authFetch(path, {
            method,
            headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new Error('Cannot reach the server. Please try again later.');
    }

    if (!res.ok) {
        throw new Error(errors[res.status] ?? `Request failed (${res.status}).`);
    }
    if (res.status === 204) {
        return null;
    }

    return (await res.json()) as T;
}
