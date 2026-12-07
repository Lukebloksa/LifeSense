import { useEffect } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
    AUTH_EXPIRED_EVENT,
    clearToken,
    getTokenExpirationMs,
    getValidToken,
} from '../utils/auth';

// max timeout limit in browser
const MAX_TIMEOUT_MS = 2_147_483_647;

export function ProtectedRoute() {
    const navigate = useNavigate();
    const token = getValidToken();

    useEffect(() => {
        if (!token) {
            return;
        }

        let timeoutId: number | undefined;

        const redirectToLogin = () => {
            clearToken();
            navigate('/login', { replace: true });
        };

        const scheduleExpirationCheck = () => {
            const currentToken = getValidToken();
            if (!currentToken) {
                redirectToLogin();
                return;
            }

            const expMs = getTokenExpirationMs(currentToken);
            if (expMs === null) {
                redirectToLogin();
                return;
            }

            const remainingMs = expMs - Date.now();
            if (remainingMs <= 0) {
                redirectToLogin();
                return;
            }

            const delay = Math.min(remainingMs, MAX_TIMEOUT_MS);
            timeoutId = window.setTimeout(scheduleExpirationCheck, delay);
        };

        const handleAuthSync = () => {
            if (!getValidToken()) {
                redirectToLogin();
            }
        };

        scheduleExpirationCheck();
        window.addEventListener('storage', handleAuthSync);
        window.addEventListener('focus', handleAuthSync);
        window.addEventListener(AUTH_EXPIRED_EVENT, redirectToLogin);
        document.addEventListener('visibilitychange', handleAuthSync);

        return () => {
            if (timeoutId !== undefined) {
                window.clearTimeout(timeoutId);
            }
            window.removeEventListener('storage', handleAuthSync);
            window.removeEventListener('focus', handleAuthSync);
            window.removeEventListener(AUTH_EXPIRED_EVENT, redirectToLogin);
            document.removeEventListener('visibilitychange', handleAuthSync);
        };
    }, [token, navigate]);

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
