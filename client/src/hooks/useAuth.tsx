import {
    API_BASE_URL,
    clearToken,
    getValidToken,
    isAuthenticated,
    setToken,
} from '../utils/auth';

// Sends a POST request; when the server is unreachable, throws a readable error
async function postJson(path: string, body: unknown): Promise<Response> {
    try {
        return await fetch(`${API_BASE_URL}${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
    } catch {
        throw new Error('Cannot reach the server. Please try again later.');
    }
}

export function useAuth() {
    const login = async (email: string, password: string) => {
        const res = await postJson('/api/auth/login', { email, password });

        if (!res.ok) {
            if (res.status === 401) throw new Error('Wrong email or password.');
            if (res.status === 400) throw new Error('Please fill in all fields.');
            throw new Error('Login failed. Please try again.');
        }

        const token = await res.text();
        setToken(token);
    };

    const logout = () => {
        clearToken();
    };

    const register = async (username: string, email: string, password: string) => {
        const res = await postJson('/api/auth/registration', { username, email, password });

        if (!res.ok) {
            if (res.status === 409) throw new Error('This email is already registered.');
            if (res.status === 400) throw new Error('Please fill in all fields.');
            throw new Error('Registration failed. Please try again.');
        }

        const token = await res.text();
        setToken(token);
    };

    return {
        login,
        logout,
        register,
        getToken: getValidToken,
        isAuthenticated,
    };
}
