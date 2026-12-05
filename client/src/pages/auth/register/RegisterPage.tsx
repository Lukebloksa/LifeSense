import Button from "../../../components/ui/button/Button";
import Input from "../../../components/ui/input/Input";
import ThemeSwitch from "../../../components/ui/themeSwitch/ThemeSwitch";
import darkLogo from "../../../assets/logo/lifesense_logo_dark.png";
import lightLogo from "../../../assets/logo/lifesense_logo_light-removebg-preview.png";
import styles from "./RegisterPage.module.css";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { useTheme } from "../../../hooks/useTheme";

export function RegisterPage() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const { register } = useAuth();
    const { isDark } = useTheme();
    void register;

    const handleRegister = async () => {
        try {
            const res = await fetch('http://localhost:8080/api/auth/registration', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });

            if (!res.ok) {
                throw new Error('Registration failed');
            }

            const token = await res.text();
            localStorage.setItem('token', token);
            navigate('/dashboard');
        } catch (error) {
            console.error('Registration failed:', error);
        }
    };

    return (
        <div className={styles.wrapper}>
            <header className={styles.topBar}>
                <img
                    src={isDark ? darkLogo : lightLogo}
                    alt="LifeSense Logo"
                    className={styles.logo}
                />
                <ThemeSwitch />
            </header>

            <div className={styles.cardWrap}>
                <div className={styles.card}>
                    <h2 className={styles.title}>Register</h2>
                    <div className={styles.form}>
                        <Input
                            label="Username"
                            placeholder="Enter your username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <Input
                            label="Email"
                            placeholder="Enter your email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <Input
                            label="Password"
                            placeholder="Enter your password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <div className={styles.actions}>
                            <Button onClick={handleRegister}>Register</Button>
                            <p className={styles.authPrompt}>
                                Already have an account?{' '}
                                <Link className={styles.link} to="/login">
                                    Sign in here
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default RegisterPage;
