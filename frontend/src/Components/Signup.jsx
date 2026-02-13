import { useState } from "react";
import { toast } from "react-toastify";
import {
    Truck,
    HardHat,
    UserPlus,
    Mail,
    Lock,
    User,
    CheckCircle,
    Shield
} from "lucide-react";
import "./css/Signup.css"; // Создадим отдельный CSS файл

function Signup() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);

    const checkPasswordStrength = (pass) => {
        let strength = 0;
        if (pass.length >= 8) strength += 25;
        if (/[A-Z]/.test(pass)) strength += 25;
        if (/[0-9]/.test(pass)) strength += 25;
        if (/[^A-Za-z0-9]/.test(pass)) strength += 25;
        return strength;
    };

    const handlePasswordChange = (e) => {
        const pass = e.target.value;
        setPassword(pass);
        setPasswordStrength(checkPasswordStrength(pass));
    };

    const handleSignup = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error("Пароли не совпадают!");
            return;
        }

        if (passwordStrength < 75) {
            toast.warning("Пожалуйста, используйте более надежный пароль");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("http://localhost:8080/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await res.text();

            if (res.ok) {
                toast.success(data);
                setUsername("");
                setEmail("");
                setPassword("");
                setConfirmPassword("");
                setPasswordStrength(0);
            } else {
                toast.error(data);
            }
        } catch (err) {
            console.error(err);
            toast.error("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const features = [
        { icon: <Truck />, text: "Отслеживайте свои заказы на транспортировку" },
        { icon: <HardHat />, text: "Проекты строительства подъездных путей" },
        { icon: <CheckCircle />, text: "Обновления в режиме реального времени" },
        { icon: <Shield />, text: "Безопасная платформа" }
    ];

    return (
        <div className="signup-page">
            <div className="signup-container">
                {/* Левая часть с информацией о компании */}
                <div className="signup-hero">
                    <div className="company-logo">
                        <Truck size={40} />
                        <h1>Build<span>Trans</span>Logistics</h1>
                    </div>
                    <h2>Строительные транспортные услуги</h2>
                    <p className="company-tagline">
                        Профессиональные большегрузные транспортные и логистические решения для строительной отрасли
                    </p>

                    <div className="features-list">
                        {features.map((feature, index) => (
                            <div key={index} className="feature-item">
                                <div className="feature-icon">
                                    {feature.icon}
                                </div>
                                <span>{feature.text}</span>
                            </div>
                        ))}
                    </div>

                    <div className="testimonial">
                        <p>"Эффективные транспортные решения, позволяющие выполнять наши проекты в соответствии с графиком"</p>
                        <small>- Менеджер по строительству, Злата Владиславовна</small>
                    </div>
                </div>

                {/* Правая часть с формой */}
                <div className="signup-form-section">
                    <div className="form-header">
                        <UserPlus size={28} />
                        <h2>Создайте аккаунт</h2>
                        <p>Присоединяйтесь к нашей профессиональной транспортной сети</p>
                    </div>

                    <form onSubmit={handleSignup}>
                        <div className="input-group">
                            <div className="input-icon">
                                <User size={20} />
                            </div>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                required
                            />
                            <label>Username</label>
                        </div>

                        <div className="input-group">
                            <div className="input-icon">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="company@email.com"
                                required
                            />
                            <label>Company Email</label>
                        </div>

                        <div className="input-group">
                            <div className="input-icon">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={handlePasswordChange}
                                placeholder="Create a strong password"
                                required
                            />
                            <label>Password</label>

                            {password && (
                                <div className="password-strength">
                                    <div
                                        className="strength-bar"
                                        style={{ width: `${passwordStrength}%` }}
                                        data-strength={passwordStrength}
                                    ></div>
                                    <small>
                                        {passwordStrength < 50 ? "Weak" :
                                            passwordStrength < 75 ? "Medium" :
                                                "Strong"}
                                    </small>
                                </div>
                            )}
                        </div>

                        <div className="input-group">
                            <div className="input-icon">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm your password"
                                required
                            />
                            <label>Confirm Password</label>

                            {confirmPassword && password !== confirmPassword && (
                                <small className="error-message">Passwords do not match</small>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="signup-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="spinner"></span>
                            ) : (
                                <>
                                    <UserPlus size={20} />
                                    Create Professional Account
                                </>
                            )}
                        </button>

                        <div className="terms-agreement">
                            <input type="checkbox" id="terms" required />
                            <label htmlFor="terms">
                                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
                            </label>
                        </div>

                        <div className="divider">
                            <span>Already have an account?</span>
                        </div>

                        <button type="button" className="login-link">
                            Sign in to your account
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Signup;