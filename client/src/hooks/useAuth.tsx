import {
    API_BASE_URL,
    clearToken,
    getValidToken,
    isAuthenticated,
    setToken,
} from '../utils/auth';

export function useAuth() {
    const login = async (email: string, password: string) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (!res.ok) {
            throw new Error('Invalid email or password');
        }

        const token = await res.text();
        setToken(token);
    };

    const logout = () => {
        clearToken();
    };

    const register = async (username: string, email: string, password: string) => {
        const res = await fetch(`${API_BASE_URL}/api/auth/registration`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
        });

        if (!res.ok) {
            throw new Error('Registration failed');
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
