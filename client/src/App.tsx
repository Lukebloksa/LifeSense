import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import './App.css'
import Dashboard from "./pages/dashboard/Dashboard";
import ExplanationPage from "./pages/explanation/ExplanationPage";
import SensorsPage from "./pages/sensors/SensorsPage";
import SettingsPage from "./pages/settings/SettingsPage";
import LoginPage from './pages/auth/login/LoginPage'
import RegisterPage from './pages/auth/register/RegisterPage'
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ThemeProvider } from "./hooks/useTheme";

function App() {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/explanation" element={<Navigate to="/explanation/humidity" replace />} />
                        <Route path="/explanation/:metric" element={<ExplanationPage />} />
                        <Route path="/sensors" element={<SensorsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    )
}

export default App
