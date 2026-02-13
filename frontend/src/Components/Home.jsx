import { useState, useEffect } from "react";
import axios from "axios";
import emailjs from 'emailjs-com';
import {
    Truck,
    HardHat,
    ArrowRight,
    Shield,
    Clock,
    Users,
    MapPin,
    CheckCircle,
    BarChart,
    Phone,
    Mail,
    ChevronRight,
    Menu,
    X,
    Loader2,
    AlertCircle,
    Check
} from "lucide-react";
import "./css/Home.css";

function Home() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);
    const [formStatus, setFormStatus] = useState({
        success: false,
        error: false,
        message: ''
    });

    const slides = [
        {
            title: "Профессиональные транспортные услуги",
            subtitle: "Для строительной индустрии",
            description: "Надежные логистические решения для ваших строительных проектов",
            image: "construction-bg-1"
        },
        {
            title: "Своевременные доставки",
            subtitle: "Строго по графику",
            description: "Гарантируем поставку материалов точно в срок",
            image: "construction-bg-2"
        },
        {
            title: "Специализированный транспорт",
            subtitle: "Для любых задач",
            description: "От грузовиков до спецтехники - все для строительства",
            image: "construction-bg-3"
        }
    ];

    const services = [
        {
            icon: <Truck size={32} />,
            title: "Перевозка стройматериалов",
            description: "Безопасная доставка материалов на объекты строительства"
        },
        {
            icon: <HardHat size={32} />,
            title: "Спецтехника",
            description: "Аренда и управление строительной техникой"
        },
        {
            icon: <MapPin size={32} />,
            title: "Логистика объектов",
            description: "Координация поставок на несколько строительных площадок"
        },
        {
            icon: <Clock size={32} />,
            title: "24/7 Мониторинг",
            description: "Круглосуточный контроль движения транспорта"
        }
    ];

    const features = [
        { icon: <CheckCircle />, text: "Прозрачное ценообразование" },
        { icon: <CheckCircle />, text: "Опытные водители" },
        { icon: <CheckCircle />, text: "Страхование грузов" },
        { icon: <CheckCircle />, text: "GPS-отслеживание" },
        { icon: <CheckCircle />, text: "Электронный документооборот" },
        { icon: <CheckCircle />, text: "Поддержка 24/7" }
    ];

    const stats = [
        { value: "500+", label: "Выполненных проектов" },
        { value: "24/7", label: "Круглосуточная поддержка" },
        { value: "99%", label: "Своевременных доставок" },
        { value: "50+", label: "Единиц техники" }
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [slides.length]);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setMobileMenuOpen(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Валидация
        if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
            setFormStatus({
                success: false,
                error: true,
                message: 'Пожалуйста, заполните обязательные поля'
            });
            return;
        }

        // Валидация email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setFormStatus({
                success: false,
                error: true,
                message: 'Пожалуйста, введите корректный email'
            });
            return;
        }

        setLoading(true);
        setFormStatus({ success: false, error: false, message: '' });

        try {
            // EmailJS настройки (получите на emailjs.com)
            const serviceID = 'service_xrfo4v5';
            const templateID = 'template_hen2d2l';
            const userID = 'uuLBrVrnvsGpBIJOE';

            // Отправка через EmailJS
            const result = await emailjs.send(
                serviceID,
                templateID,
                {
                    to_name: 'BuildTrans Team',
                    from_name: formData.name,
                    from_email: formData.email,
                    phone: formData.phone || 'Не указан',
                    message: formData.message,
                    to_email: 'zlatakozich04@gmail.com', // Ваш email для получения заявок
                    reply_to: formData.email,
                    date: new Date().toLocaleDateString('ru-RU'),
                    time: new Date().toLocaleTimeString('ru-RU')
                },
                userID
            );

            console.log('Email отправлен:', result.text);

            setFormStatus({
                success: true,
                error: false,
                message: 'Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.'
            });

            // Очистка формы
            setFormData({
                name: '',
                email: '',
                phone: '',
                message: ''
            });

            // Автоматическое скрытие
            setTimeout(() => {
                setFormStatus({ success: false, error: false, message: '' });
            }, 5000);

        } catch (error) {
            console.error('Ошибка отправки email:', error);

            let errorMessage = 'Произошла ошибка при отправке формы';

            if (error.text) {
                errorMessage = `Ошибка EmailJS: ${error.text}`;
            } else if (error.message) {
                errorMessage = error.message;
            }

            setFormStatus({
                success: false,
                error: true,
                message: errorMessage
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home-page">
            {/* Навигация */}
            <nav className="navbar">
                <div className="nav-container">
                    <div className="nav-logo">
                        <Truck size={32}/>
                        <span className="logo-text">Build<span>Trans</span></span>
                    </div>

                    <button
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24}/> : <Menu size={24}/>}
                    </button>

                    <div className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}>
                        <a href="#" onClick={() => scrollToSection('services')}>Услуги</a>
                        <a href="#" onClick={() => scrollToSection('features')}>Преимущества</a>
                        <a href="#" onClick={() => scrollToSection('about')}>О нас</a>
                        <a href="#" onClick={() => scrollToSection('contact')}>Контакты</a>
                        <div className="nav-actions">
                            <a href="/signin" className="btn-login">
                                <ArrowRight size={18}/>
                                Войти
                            </a>
                            <a href="/signup" className="btn-primary">
                                Регистрация
                            </a>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Герой секция */}
            <section className="hero-section">
                <div className="slider">
                    {slides.map((slide, index) => (
                        <div
                            key={index}
                            className={`slide ${index === currentSlide ? 'active' : ''}`}
                            style={{backgroundImage: `url('/api/placeholder/1920/800')`}}
                        >
                            <div className="slide-content">
                                <h1>{slide.title}</h1>
                                <h2>{slide.subtitle}</h2>
                                <p>{slide.description}</p>
                                <div className="hero-buttons">
                                    <a href="/signup" className="btn-primary btn-large">
                                        Начать работу
                                        <ArrowRight size={20}/>
                                    </a>
                                    <a href="#contact" className="btn-secondary btn-large">
                                        Связаться с нами
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}

                    <div className="slider-controls">
                        {slides.map((_, index) => (
                            <button
                                key={index}
                                className={`slider-dot ${index === currentSlide ? 'active' : ''}`}
                                onClick={() => setCurrentSlide(index)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Статистика */}
            <section className="stats-section">
                <div className="container">
                    <div className="stats-grid">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-card">
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Услуги */}
            <section id="services" className="services-section">
                <div className="container">
                    <div className="section-header">
                        <h2>Наши услуги</h2>
                        <p>Комплексные транспортные решения для строительной отрасли</p>
                    </div>

                    <div className="services-grid">
                        {services.map((service, index) => (
                            <div key={index} className="service-card">
                                <div className="service-icon">
                                    {service.icon}
                                </div>
                                <h3>{service.title}</h3>
                                <p>{service.description}</p>
                                <a href="/signup" className="service-link">
                                    Подробнее <ChevronRight size={16}/>
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Преимущества */}
            <section id="features" className="features-section">
                <div className="container">
                    <div className="features-content">
                        <div className="features-text">
                            <h2>Почему выбирают нас</h2>
                            <p>Мы предоставляем надежные и эффективные транспортные услуги, специализируясь на
                                строительной отрасли.</p>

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

                            <a href="/signup" className="btn-primary">
                                Присоединиться к системе
                                <ArrowRight size={18}/>
                            </a>
                        </div>

                        <div className="features-image">
                            <div className="image-placeholder">
                                <Truck size={80}/>
                                <p>Прозрачная система управления транспортом</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA секция */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Готовы оптимизировать вашу логистику?</h2>
                        <p>Присоединяйтесь к ведущей системе управления строительным транспортом</p>
                        <div className="cta-buttons">
                            <a href="/signup" className="btn-primary btn-large">
                                Начать бесплатно
                            </a>
                            <a href="#contact" className="btn-outline btn-large">
                                Демо-тур
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Контакты */}
            <section id="contact" className="contact-section">
                <div className="container">
                    <div className="section-header">
                        <h2>Свяжитесь с нами</h2>
                        <p>Есть вопросы? Мы всегда готовы помочь</p>
                    </div>

                    <div className="contact-grid">
                        <div className="contact-info">
                            <div className="contact-item">
                                <Phone size={24}/>
                                <div>
                                    <h4>Телефон</h4>
                                    <p>+7 (999) 123-45-67</p>
                                </div>
                            </div>

                            <div className="contact-item">
                                <Mail size={24}/>
                                <div>
                                    <h4>Email</h4>
                                    <p>info@buildtrans.ru</p>
                                </div>
                            </div>

                            <div className="contact-item">
                                <MapPin size={24}/>
                                <div>
                                    <h4>Адрес</h4>
                                    <p>Москва, ул. Строителей, 15</p>
                                </div>
                            </div>
                        </div>

                        <div className="contact-form">
                            {/* Сообщение об успехе/ошибке */}
                            {formStatus.message && (
                                <div className={`form-message ${formStatus.success ? 'success' : 'error'}`}>
                                    {formStatus.success ? <Check size={18}/> : <AlertCircle size={18}/>}
                                    <span>{formStatus.message}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Ваше имя *"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Email *"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="Телефон"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="form-group">
                                    <textarea
                                        name="message"
                                        placeholder="Сообщение *"
                                        rows="4"
                                        value={formData.message}
                                        onChange={handleInputChange}
                                        required
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={18} className="spinning"/>
                                            Отправка...
                                        </>
                                    ) : (
                                        'Отправить сообщение'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Футер */}
            <footer className="footer">
                <div className="container">
                    <div className="footer-content">
                        <div className="footer-logo">
                            <Truck size={32}/>
                            <div>
                                <span className="logo-text">Build<span>Trans</span></span>
                                <p>Профессиональные транспортные услуги для строительства</p>
                            </div>
                        </div>

                        <div className="footer-links">
                            <div className="link-group">
                                <h4>Компания</h4>
                                <a href="#about">О нас</a>
                                <a href="#services">Услуги</a>
                                <a href="#features">Преимущества</a>
                                <a href="#contact">Контакты</a>
                            </div>

                            <div className="link-group">
                                <h4>Ресурсы</h4>
                                <a href="/signin">Войти в систему</a>
                                <a href="/signup">Регистрация</a>
                                <a href="#">Документация</a>
                                <a href="#">Поддержка</a>
                            </div>

                            <div className="link-group">
                                <h4>Контакты</h4>
                                <p>+7 (999) 123-45-67</p>
                                <p>info@buildtrans.ru</p>
                                <p>Москва, ул. Строителей, 15</p>
                            </div>
                        </div>
                    </div>

                    <div className="footer-bottom">
                        <p>&copy; 2024 BuildTrans Logistics. Все права защищены.</p>
                        <div className="footer-social">
                            <a href="#" className="social-link">
                                <Users size={18}/>
                            </a>
                            <a href="#" className="social-link">
                                <BarChart size={18}/>
                            </a>
                            <a href="#" className="social-link">
                                <Shield size={18}/>
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Home;