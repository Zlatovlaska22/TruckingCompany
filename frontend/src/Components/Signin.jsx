import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Добавьте этот импорт
import { toast } from "react-toastify";
import {
    Truck,
    HardHat,
    LogIn,
    Lock,
    Shield,
    Clock,
    Users,
    User // Добавил User для иконки
} from "lucide-react";
import "./css/Signin.css";

function Signin() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState(""); // Добавил состояние для ошибки
    const navigate = useNavigate(); // Инициализация navigate

    const handleSignin = async (e) => {
        e.preventDefault();

        if (!username || !password) {
            toast.error("Пожалуйста, заполните все поля");
            return;
        }

        setLoading(true);
        setError(""); // Сбрасываем ошибку

        try {
            const res = await fetch("http://localhost:8080/auth/signin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (res.ok) {
                const data = await res.json();
                const jwtToken = data.token;
                const role = data.role; // Получаем redirectUrl из ответа

                localStorage.setItem("jwtToken", jwtToken);

                toast.success("Вход выполнен успешно!");

                // Перенаправляем в зависимости от redirectUrl
                if (role === "USER") {
                    navigate("/clientDashboard");
                } else if (role === "ADMIN"){
                    navigate("/adminDashboard"); // Переход на главную по умолчанию
                } else {
                    navigate("/driverDashboard")
                }
            } else if (res.status === 401) {
                setError("Неверное имя пользователя или пароль");
                toast.error("Неверное имя пользователя или пароль");
            } else {
                const errorData = await res.json();
                setError(errorData.message || "Произошла ошибка при входе");
                toast.error("Ошибка при входе");
            }
        } catch (err) {
            console.error(err);
            setError("Произошла ошибка при подключении к серверу");
            toast.error("Ошибка сети. Попробуйте позже.");
        } finally {
            setLoading(false);
        }
    };

    const features = [
        { icon: <Truck />, text: "Управление транспортным парком" },
        { icon: <HardHat />, text: "Мониторинг строительных проектов" },
        { icon: <Clock />, text: "Отслеживание графиков доставки" },
        { icon: <Users />, text: "Координация действий с командами" }
    ];

    const demoAccounts = [
        { role: "Менеджер по транспорту", username: "manager", access: "Полный доступ" },
        { role: "Водитель", username: "driver01", access: "Просмотр рейсов" },
        { role: "Клиент", username: "client01", access: "Ограниченный доступ" }
    ];

    return (
        <div className="signin-page">
            <div className="signin-container">
                {/* Левая часть с информацией */}
                <div className="signin-hero">
                    <div className="company-logo">
                        <Truck size={40} />
                        <h1>Build<span>Trans</span>Logistics</h1>
                    </div>
                    <h2>С возвращением</h2>
                    <p className="welcome-message">
                        Получите доступ к панели управления строительным транспортом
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

                    <div className="demo-accounts">
                        <h3>Тестовые доступы</h3>
                        {demoAccounts.map((account, index) => (
                            <div key={index} className="demo-account">
                                <div className="demo-role">
                                    <Shield size={16} />
                                    <strong>{account.role}</strong>
                                </div>
                                <small>Логин: {account.username}</small>
                                <span className="access-badge">{account.access}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Правая часть с формой */}
                <div className="signin-form-section">
                    <div className="form-header">
                        <LogIn size={28} />
                        <h2>Вход в систему</h2>
                        <p>Доступ к вашей профессиональной учетной записи</p>
                    </div>

                    {/* Отображение ошибки */}
                    {error && (
                        <div className="error-message">
                            <Shield size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSignin}>
                        <div className="input-group">
                            <div className="input-icon">
                                <User size={20} /> {/* Исправил иконку */}
                            </div>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Введите имя пользователя"
                                required
                                disabled={loading}
                            />
                            <label>Имя пользователя</label>
                        </div>

                        <div className="input-group">
                            <div className="input-icon">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Введите свой пароль"
                                required
                                disabled={loading}
                            />
                            <label>Пароль</label>

                            <button
                                type="button"
                                className="forgot-password"
                                onClick={() => toast.info("Скоро появится функция сброса пароля!")}
                                disabled={loading}
                            >
                                Забыли пароль?
                            </button>
                        </div>

                        <div className="remember-forgot">
                            <div className="remember-me">
                                <input
                                    type="checkbox"
                                    id="remember"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    disabled={loading}
                                />
                                <label htmlFor="remember">Запомнить меня</label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="signin-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner"></span>
                                    Вход...
                                </>
                            ) : (
                                <>
                                    <LogIn size={20} />
                                    Войти в систему
                                </>
                            )}
                        </button>

                        <div className="security-notice">
                            <Shield size={16} />
                            <span>Ваш логин защищен корпоративным шифрованием</span>
                        </div>

                        <div className="divider">
                            <span>Новичок в BuildTrans?</span>
                        </div>

                        <button
                            type="button"
                            className="signup-link"
                            onClick={() => navigate("/signup")} // Используем navigate вместо window.location
                            disabled={loading}
                        >
                            <User size={20} />
                            Создать учетную запись
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Signin;