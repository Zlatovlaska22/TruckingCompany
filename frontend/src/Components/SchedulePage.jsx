import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    Calendar as CalendarIcon,
    Truck,
    MapPin,
    Clock,
    Package,
    CheckCircle,
    XCircle,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Home,
    Bell,
    Search,
    User,
    Settings,
    LogOut,
    Filter,
    Download,
    Printer,
    Eye,
    RefreshCw,
    BarChart,
    FileText,
    MessageSquare,
    HelpCircle,
    CalendarDays,
    List,
    Grid,
    Sun,
    Moon,
    TrendingUp,
    TrendingDown,
    Check,
    X,
    Plus, Route, Calendar
} from 'lucide-react';
import './css/SchedulePage.css';
import { useNavigate } from "react-router-dom";

const SchedulePage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [deliveries, setDeliveries] = useState([]);
    const [filteredDeliveries, setFilteredDeliveries] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('month'); // 'month', 'week', 'day'
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [userData, setUserData] = useState(null);
    const [userName, setUserName] = useState("Загрузка...");
    const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'pending', 'in_progress', 'completed', 'cancelled'
    const [notifications, setNotifications] = useState(2);
    const [darkMode, setDarkMode] = useState(false);

    // Цветовая схема из вашего стиля
    const colors = {
        primary: '#f0b429',
        primaryLight: '#fdf6e3',
        primaryDark: '#d69e2e',
        secondary: '#2d3748',
        dark: '#1a202c',
        light: '#f8fafc',
        gray: '#718096',
        lightGray: '#e2e8f0',
        border: '#edf2f7',
        success: '#38a169',
        warning: '#d69e2e',
        error: '#e53e3e',
        info: '#3182ce',
        pending: '#f0b429',
        inProgress: '#3182ce',
        completed: '#38a169',
        cancelled: '#e53e3e',
        assigned: '#9C27B0',
        approved: '#2196F3'
    };

    // Функция для декодирования JWT токена
    const decodeJWT = (token) => {
        try {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
                const payload = JSON.parse(atob(tokenParts[1]));
                return payload;
            }
        } catch (error) {
            console.error("Ошибка декодирования JWT:", error);
        }
        return null;
    };

    // Получение данных пользователя из токена (по аналогии с ClientDashboard)
    useEffect(() => {
        const fetchUserData = async () => {
            setLoading(true);
            try {
                const token = localStorage.getItem('jwtToken');
                console.log("Токен из localStorage:", token);

                if (!token) {
                    console.log("Токен не найден! Перенаправление на вход...");
                    navigate('/');
                    return;
                }

                // Декодируем JWT для получения данных
                const decodedData = decodeJWT(token);

                if (decodedData) {
                    console.log("Данные из токена:", decodedData);
                    setUserData(decodedData);

                    // Устанавливаем имя пользователя из токена (ТАК ЖЕ КАК В ClientDashboard)
                    if (decodedData.username) {
                        setUserName(decodedData.username);
                    } else if (decodedData.sub) {
                        setUserName(decodedData.sub);
                    } else if (decodedData.email) {
                        setUserName(decodedData.email.split('@')[0]);
                    }

                    // Если есть clientId в токене, загружаем заявки
                    if (decodedData.userId || decodedData.id) {
                        const clientId = decodedData.userId || decodedData.id;
                        // Сохраняем userId в localStorage для совместимости
                        localStorage.setItem('userId', clientId);
                        await fetchDeliveries(token, clientId);
                    } else {
                        // Если нет clientId в токене, пытаемся получить из профиля
                        await fetchUserProfile(token);
                    }
                } else {
                    // Если не удалось декодировать, запрашиваем данные с сервера
                    await fetchUserProfile(token);
                }
            } catch (error) {
                console.error("Ошибка получения данных пользователя:", error);
                setUserName("Пользователь");
            } finally {
                setLoading(false);
            }
        };

        // Функция для запроса профиля пользователя
        const fetchUserProfile = async (token) => {
            try {
                const response = await fetch('http://localhost:8080/api/user/profile', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const userDetails = await response.json();
                    console.log("Данные пользователя с сервера:", userDetails);

                    if (userDetails.fullName || userDetails.name) {
                        setUserName(userDetails.fullName || userDetails.name);
                    }

                    // Сохраняем полные данные
                    setUserData(prev => ({ ...prev, ...userDetails }));

                    // Загружаем заявки клиента
                    if (userDetails.id) {
                        localStorage.setItem('userId', userDetails.id);
                        await fetchDeliveries(token, userDetails.id);
                    }
                }
            } catch (error) {
                console.error("Ошибка запроса данных с сервера:", error);
            }
        };

        fetchUserData();
    }, [navigate]);

    // Получаем clientId
    const getClientId = () => {
        if (userData) {
            return userData.userId || userData.id;
        }
        return localStorage.getItem('userId') || null;
    };

    const clientId = getClientId();

    // Загрузка расписания доставок
    const fetchDeliveries = async (token, clientIdParam = null) => {
        try {
            setLoading(true);
            const currentToken = token || localStorage.getItem('jwtToken');
            const currentClientId = clientIdParam || clientId;

            if (!currentToken) {
                toast.error('Токен не найден. Пожалуйста, войдите снова.');
                navigate('/');
                return;
            }

            if (!currentClientId) {
                toast.error('ID клиента не найден.');
                return;
            }

            // Пробуем загрузить заявки клиента
            let allRequests = [];
            try {
                const response = await axios.get(`http://localhost:8080/api/transport-request/client/${currentClientId}`, {
                    headers: {
                        Authorization: `Bearer ${currentToken}`,
                        'Content-Type': 'application/json'
                    }
                });
                allRequests = response.data;
            } catch (error) {
                // Если endpoint не найден, загружаем все и фильтруем
                if (error.response?.status === 404) {
                    const allResponse = await axios.get('http://localhost:8080/api/transport-request', {
                        headers: {
                            Authorization: `Bearer ${currentToken}`,
                            'Content-Type': 'application/json'
                        }
                    });
                    allRequests = allResponse.data.filter(request =>
                        String(request.clientId) === String(currentClientId)
                    );
                } else {
                    throw error;
                }
            }

            // Форматируем данные для расписания
            const formattedDeliveries = allRequests.map(request => ({
                id: request.id,
                requestNumber: request.requestNumber,
                title: request.title,
                description: request.description,
                cargoType: request.cargoType,
                cargoWeight: request.cargoWeight,
                pickupAddress: request.pickupAddress,
                deliveryAddress: request.deliveryAddress,
                pickupDate: new Date(request.pickupDate),
                deliveryDate: new Date(request.deliveryDate),
                status: request.status,
                budget: request.budget,
                priority: getPriority(request.status),
                color: getStatusColor(request.status),
                bgColor: getStatusBgColor(request.status)
            }));

            setDeliveries(formattedDeliveries);
            setFilteredDeliveries(formattedDeliveries);
            console.log("Загруженные доставки:", formattedDeliveries);

        } catch (error) {
            console.error('Ошибка загрузки расписания:', error);
            toast.error('Ошибка загрузки расписания доставок');

            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    };

    const getPriority = (status) => {
        const priorities = {
            'PENDING': 3,
            'APPROVED': 2,
            'ASSIGNED': 2,
            'IN_PROGRESS': 1,
            'COMPLETED': 4,
            'CANCELLED': 4
        };
        return priorities[status] || 3;
    };

    const getStatusColor = (status) => {
        const colorMap = {
            'PENDING': colors.pending, // Желтый
            'APPROVED': colors.approved, // Синий
            'ASSIGNED': colors.assigned, // Фиолетовый
            'IN_PROGRESS': colors.inProgress, // Синий
            'COMPLETED': colors.completed, // Зеленый
            'CANCELLED': colors.cancelled // Красный
        };
        return colorMap[status] || colors.gray;
    };

    const getStatusBgColor = (status) => {
        const bgColorMap = {
            'PENDING': 'rgba(240, 180, 41, 0.1)',
            'APPROVED': 'rgba(33, 150, 243, 0.1)',
            'ASSIGNED': 'rgba(156, 39, 176, 0.1)',
            'IN_PROGRESS': 'rgba(49, 130, 206, 0.1)',
            'COMPLETED': 'rgba(56, 161, 105, 0.1)',
            'CANCELLED': 'rgba(229, 62, 62, 0.1)'
        };
        return bgColorMap[status] || 'rgba(113, 128, 150, 0.1)';
    };

    const getStatusText = (status) => {
        const statusMap = {
            'PENDING': 'Ожидает',
            'APPROVED': 'Подтверждена',
            'ASSIGNED': 'Назначена',
            'IN_PROGRESS': 'В пути',
            'COMPLETED': 'Доставлено',
            'CANCELLED': 'Отменено'
        };
        return statusMap[status] || status;
    };

    const getStatusIcon = (status) => {
        switch(status) {
            case 'COMPLETED': return <CheckCircle size={16} />;
            case 'CANCELLED': return <XCircle size={16} />;
            case 'IN_PROGRESS': return <Truck size={16} />;
            case 'ASSIGNED': return <CheckCircle size={16} />;
            case 'APPROVED': return <Check size={16} />;
            default: return <AlertCircle size={16} />;
        }
    };

    // Фильтрация доставок
    useEffect(() => {
        let filtered = deliveries;

        if (activeFilter !== 'all') {
            filtered = deliveries.filter(delivery => {
                if (activeFilter === 'pending') return delivery.status === 'PENDING';
                if (activeFilter === 'in_progress') return ['ASSIGNED', 'IN_PROGRESS', 'APPROVED'].includes(delivery.status);
                if (activeFilter === 'completed') return delivery.status === 'COMPLETED';
                if (activeFilter === 'cancelled') return delivery.status === 'CANCELLED';
                return true;
            });
        }

        setFilteredDeliveries(filtered);
    }, [activeFilter, deliveries]);

    // Функции для работы с календарем
    const navigateMonth = (direction) => {
        const newDate = new Date(currentDate);
        if (viewMode === 'month') {
            newDate.setMonth(newDate.getMonth() + direction);
        } else if (viewMode === 'week') {
            newDate.setDate(newDate.getDate() + (direction * 7));
        } else if (viewMode === 'day') {
            newDate.setDate(newDate.getDate() + direction);
        }
        setCurrentDate(newDate);
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();

        const days = [];
        const prevMonthDays = new Date(year, month, 0).getDate();

        // Дни предыдущего месяца
        for (let i = firstDay === 0 ? 6 : firstDay - 1; i >= 0; i--) {
            days.unshift({
                date: new Date(year, month - 1, prevMonthDays - i),
                isCurrentMonth: false,
                isToday: false
            });
        }

        // Дни текущего месяца
        const today = new Date();
        for (let i = 1; i <= daysInMonth; i++) {
            const dayDate = new Date(year, month, i);
            days.push({
                date: dayDate,
                isCurrentMonth: true,
                isToday: dayDate.toDateString() === today.toDateString()
            });
        }

        // Дни следующего месяца
        const totalCells = 42; // 6 недель по 7 дней
        const remainingDays = totalCells - days.length;
        for (let i = 1; i <= remainingDays; i++) {
            days.push({
                date: new Date(year, month + 1, i),
                isCurrentMonth: false,
                isToday: false
            });
        }

        return days;
    };

    const getDeliveriesForDate = (date) => {
        return filteredDeliveries.filter(delivery => {
            const deliveryDate = new Date(delivery.deliveryDate);
            return deliveryDate.toDateString() === date.toDateString();
        });
    };

    // Форматирование даты
    const formatDate = (date, format = 'short') => {
        if (!date) return '';

        const options = {
            short: { day: 'numeric', month: 'short' },
            long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
            time: { hour: '2-digit', minute: '2-digit' }
        }[format] || { day: 'numeric', month: 'short' };

        return date.toLocaleDateString('ru-RU', options);
    };

    const handleDateClick = (date) => {
        setSelectedDate(date);
        if (viewMode === 'month') {
            setViewMode('day');
        }
    };

    const handleDeliveryClick = (delivery) => {
        toast.info(`Заявка #${delivery.requestNumber}: ${delivery.title}`);
    };

    const handleRefresh = () => {
        const token = localStorage.getItem('jwtToken');
        const clientId = getClientId();
        if (token && clientId) {
            fetchDeliveries(token, clientId);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        window.location.href = '/login';
    };

    const handleExport = () => {
        const dataStr = JSON.stringify(deliveries, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        const exportFileDefaultName = `расписание_доставок_${formatDate(new Date(), 'short')}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();

        toast.success('Расписание экспортировано');
    };

    // Получение статистики
    const getStats = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = deliveries.filter(d => {
            const deliveryDate = new Date(d.deliveryDate);
            deliveryDate.setHours(0, 0, 0, 0);
            return deliveryDate >= today && d.status !== 'COMPLETED' && d.status !== 'CANCELLED';
        }).length;

        const todayDeliveries = deliveries.filter(d => {
            const deliveryDate = new Date(d.deliveryDate);
            return deliveryDate.toDateString() === today.toDateString();
        }).length;

        const completed = deliveries.filter(d => d.status === 'COMPLETED').length;
        const pending = deliveries.filter(d => d.status === 'PENDING').length;

        return { upcoming, today: todayDeliveries, completed, pending };
    };

    const stats = getStats();

    // Статистика для карточек
    const clientStats = [
        {
            label: "На сегодня",
            value: stats.today,
            change: "+2",
            trend: "up",
            icon: <CalendarIcon size={20} />
        },
        {
            label: "Предстоит",
            value: stats.upcoming,
            change: "+1",
            trend: "up",
            icon: <Clock size={20} />
        },
        {
            label: "Выполнено",
            value: stats.completed,
            change: "+18%",
            trend: "up",
            icon: <CheckCircle size={20} />
        },
        {
            label: "Ожидает",
            value: stats.pending,
            change: "+3",
            trend: "up",
            icon: <AlertCircle size={20} />
        }
    ];

    const handleQuickAction = (action) => {
        switch(action) {
            case 'create-request':
                navigate('/createTransportRequestPage');
                break;
            case 'refresh':
                handleRefresh();
                break;
            case 'export':
                handleExport();
                break;
            default:
                console.log('Action:', action);
        }
    };

    // Если идет загрузка, показываем индикатор (как в ClientDashboard)
    if (loading && !deliveries.length) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Загрузка данных пользователя...</p>
            </div>
        );
    }

    return (
        <div className={`schedule-page ${darkMode ? 'dark-mode' : ''}`}>
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="company-logo">
                        <Truck size={32} />
                        <div>
                            <h2>Build<span>Trans</span></h2>
                            <p className="company-subtitle">Расписание доставок</p>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <h3>Навигация</h3>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/clientDashboard')}
                        >
                            <Home size={20}/>
                            <span>Обзор</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/createTransportRequestPage')}
                        >
                            <Package size={20}/>
                            <span>Оставить заявку</span>
                            <span className="badge">{deliveries.length}</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/clientTripsPage')}
                        >
                            <Route size={20}/>
                            <span>Мои услуги</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Управление</h3>
                        <button
                            className="nav-item active"
                            onClick={() => navigate('/schedule')}
                        >
                            <CalendarDays size={20}/>
                            <span>Расписание</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Вид расписания</h3>
                        <button
                            className={`nav-item ${viewMode === 'month' ? 'active' : ''}`}
                            onClick={() => setViewMode('month')}
                        >
                            <CalendarIcon size={20}/>
                            <span>Месяц</span>
                        </button>
                        <button
                            className={`nav-item ${viewMode === 'week' ? 'active' : ''}`}
                            onClick={() => setViewMode('week')}
                        >
                            <CalendarIcon size={20}/>
                            <span>Неделя</span>
                        </button>
                        <button
                            className={`nav-item ${viewMode === 'day' ? 'active' : ''}`}
                            onClick={() => setViewMode('day')}
                        >
                            <CalendarIcon size={20}/>
                            <span>День</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Фильтры</h3>
                        <button
                            className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('all')}
                            style={{
                                backgroundColor: activeFilter === 'all' ? colors.primaryLight : 'transparent',
                                borderLeftColor: activeFilter === 'all' ? colors.primary : 'transparent'
                            }}
                        >
                            Все доставки ({deliveries.length})
                        </button>
                        <button
                            className={`filter-btn ${activeFilter === 'pending' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('pending')}
                            style={{
                                backgroundColor: activeFilter === 'pending' ? getStatusBgColor('PENDING') : 'transparent',
                                borderLeftColor: activeFilter === 'pending' ? colors.pending : 'transparent'
                            }}
                        >
                            Ожидающие ({deliveries.filter(d => d.status === 'PENDING').length})
                        </button>
                        <button
                            className={`filter-btn ${activeFilter === 'in_progress' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('in_progress')}
                            style={{
                                backgroundColor: activeFilter === 'in_progress' ? getStatusBgColor('IN_PROGRESS') : 'transparent',
                                borderLeftColor: activeFilter === 'in_progress' ? colors.inProgress : 'transparent'
                            }}
                        >
                            В процессе
                            ({deliveries.filter(d => ['ASSIGNED', 'IN_PROGRESS', 'APPROVED'].includes(d.status)).length})
                        </button>
                        <button
                            className={`filter-btn ${activeFilter === 'completed' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('completed')}
                            style={{
                                backgroundColor: activeFilter === 'completed' ? getStatusBgColor('COMPLETED') : 'transparent',
                                borderLeftColor: activeFilter === 'completed' ? colors.completed : 'transparent'
                            }}
                        >
                            Завершенные ({deliveries.filter(d => d.status === 'COMPLETED').length})
                        </button>
                        <button
                            className={`filter-btn ${activeFilter === 'cancelled' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('cancelled')}
                            style={{
                                backgroundColor: activeFilter === 'cancelled' ? getStatusBgColor('CANCELLED') : 'transparent',
                                borderLeftColor: activeFilter === 'cancelled' ? colors.cancelled : 'transparent'
                            }}
                        >
                            Отмененные ({deliveries.filter(d => d.status === 'CANCELLED').length})
                        </button>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <button
                        className="theme-toggle"
                        onClick={() => setDarkMode(!darkMode)}
                    >
                        {darkMode ? <Sun size={16}/> : <Moon size={16}/>}
                        <span>{darkMode ? 'Светлая тема' : 'Темная тема'}</span>
                    </button>

                    <div className="support-info">
                    <HelpCircle size={16} />
                        <div>
                            <strong>Поддержка</strong>
                            <small>+7 (999) 123-45-67</small>
                        </div>
                    </div>
                    <button className="nav-item logout" onClick={handleLogout}>
                        <LogOut size={20} />
                        <span>Выйти</span>
                    </button>
                </div>
            </aside>

            {/* Основной контент */}
            <main className="main-content">
                {/* Верхняя панель */}
                <header className="top-bar">
                    <div className="search-bar">
                        <Search size={20} />
                        <input type="text" placeholder="Поиск заявок, грузов..." />
                    </div>

                    <div className="top-bar-actions">
                        <button className="notification-btn">
                            <Bell size={20} />
                            {notifications > 0 && <span className="notification-badge">{notifications}</span>}
                        </button>

                        <div className="user-profile">
                            <div className="user-avatar">
                                {userData && (userName !== "Загрузка...") ? (
                                    <div className="avatar-initials">
                                        {userName.charAt(0).toUpperCase()}
                                    </div>
                                ) : (
                                    <User size={20} />
                                )}
                            </div>
                            <div className="user-info">
                                <strong>{userName}</strong>
                                {userData && userData.role && (
                                    <span className="role-badge">{userData.role}</span>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="content-wrapper">
                    {/* Приветствие */}
                    <div className="welcome-section">
                        <div>
                            <h1>Расписание доставок</h1>
                            <p>Планируйте и отслеживайте ваши грузоперевозки</p>
                        </div>
                        <div className="date-info">
                            <CalendarIcon size={20} />
                            <span>{new Date().toLocaleDateString('ru-RU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>

                    {/* Статистика */}
                    <div className="stats-grid">
                        {clientStats.map((stat, index) => (
                            <div key={index} className="stat-card">
                                <div className="stat-header">
                                    <div className="stat-icon">
                                        {stat.icon}
                                    </div>
                                    <div className={`stat-change ${stat.trend}`}>
                                        {stat.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                        <span>{stat.change}</span>
                                    </div>
                                </div>
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>


                    {/* Навигация календаря */}
                    <div className="calendar-navigation">
                        <div className="date-controls">
                            <button className="btn-icon" onClick={() => navigateMonth(-1)}>
                                <ChevronLeft size={20} />
                            </button>
                            <h2 className="current-period">
                                {viewMode === 'month' &&
                                    currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}
                                {viewMode === 'week' &&
                                    `Неделя ${formatDate(currentDate, 'short')}`}
                                {viewMode === 'day' &&
                                    formatDate(currentDate, 'long')}
                            </h2>
                            <button className="btn-icon" onClick={() => navigateMonth(1)}>
                                <ChevronRight size={20} />
                            </button>
                            <button
                                className="btn-secondary"
                                onClick={() => setCurrentDate(new Date())}
                                style={{
                                    backgroundColor: colors.primary,
                                    color: colors.dark,
                                    borderColor: colors.primary
                                }}
                            >
                                Сегодня
                            </button>
                        </div>

                        <div className="view-controls">
                            <button
                                className={`view-btn ${viewMode === 'month' ? 'active' : ''}`}
                                onClick={() => setViewMode('month')}
                                style={{
                                    backgroundColor: viewMode === 'month' ? colors.primary : 'white',
                                    color: viewMode === 'month' ? colors.dark : colors.secondary,
                                    borderColor: viewMode === 'month' ? colors.primary : colors.lightGray
                                }}
                            >
                                <CalendarIcon size={16} />
                                Месяц
                            </button>
                            <button
                                className={`view-btn ${viewMode === 'week' ? 'active' : ''}`}
                                onClick={() => setViewMode('week')}
                                style={{
                                    backgroundColor: viewMode === 'week' ? colors.primary : 'white',
                                    color: viewMode === 'week' ? colors.dark : colors.secondary,
                                    borderColor: viewMode === 'week' ? colors.primary : colors.lightGray
                                }}
                            >
                                <CalendarIcon size={16} />
                                Неделя
                            </button>
                            <button
                                className={`view-btn ${viewMode === 'day' ? 'active' : ''}`}
                                onClick={() => setViewMode('day')}
                                style={{
                                    backgroundColor: viewMode === 'day' ? colors.primary : 'white',
                                    color: viewMode === 'day' ? colors.dark : colors.secondary,
                                    borderColor: viewMode === 'day' ? colors.primary : colors.lightGray
                                }}
                            >
                                <CalendarIcon size={16} />
                                День
                            </button>
                        </div>
                    </div>

                    {/* Календарь */}
                    <div className="calendar-container">
                        {viewMode === 'month' && (
                            <div className="month-view">
                                {/* Заголовки дней недели */}
                                <div className="weekdays-header">
                                    {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, index) => (
                                        <div key={index} className="weekday-cell">
                                            {day}
                                        </div>
                                    ))}
                                </div>

                                {/* Ячейки календаря */}
                                <div className="calendar-grid">
                                    {getDaysInMonth(currentDate).map((day, index) => {
                                        const dayDeliveries = getDeliveriesForDate(day.date);
                                        const hasDeliveries = dayDeliveries.length > 0;
                                        const isToday = day.date.toDateString() === new Date().toDateString();
                                        const isSelected = selectedDate.toDateString() === day.date.toDateString();

                                        return (
                                            <div
                                                key={index}
                                                className={`calendar-cell ${day.isCurrentMonth ? 'current-month' : 'other-month'} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                                                onClick={() => handleDateClick(day.date)}
                                                style={{
                                                    borderColor: isToday ? colors.primary :
                                                        isSelected ? colors.success : colors.border,
                                                    backgroundColor: isToday ? colors.primaryLight :
                                                        isSelected ? getStatusBgColor('COMPLETED') : 'white'
                                                }}
                                            >
                                                <div className="cell-header">
                                                    <span
                                                        className="day-number"
                                                        style={{
                                                            color: isToday ? colors.primaryDark :
                                                                isSelected ? colors.success : colors.dark
                                                        }}
                                                    >
                                                        {day.date.getDate()}
                                                    </span>
                                                    {hasDeliveries && (
                                                        <span
                                                            className="delivery-count"
                                                            style={{
                                                                backgroundColor: colors.primary,
                                                                color: colors.dark
                                                            }}
                                                        >
                                                            {dayDeliveries.length}
                                                        </span>
                                                    )}
                                                </div>

                                                {hasDeliveries && (
                                                    <div className="delivery-markers">
                                                        {dayDeliveries.slice(0, 3).map((delivery, idx) => (
                                                            <div
                                                                key={idx}
                                                                className="delivery-marker"
                                                                style={{ backgroundColor: delivery.color }}
                                                                title={`${delivery.title} (${getStatusText(delivery.status)})`}
                                                            />
                                                        ))}
                                                        {dayDeliveries.length > 3 && (
                                                            <div className="more-deliveries">+{dayDeliveries.length - 3}</div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {viewMode === 'day' && (
                            <div className="day-view">
                                <div className="day-header">
                                    <h3>{formatDate(selectedDate, 'long')}</h3>
                                    <div className="day-stats">
                                        <span
                                            className="deliveries-count"
                                            style={{
                                                backgroundColor: colors.light,
                                                color: colors.dark,
                                                border: `1px solid ${colors.border}`
                                            }}
                                        >
                                            {getDeliveriesForDate(selectedDate).length} доставок
                                        </span>
                                    </div>
                                </div>

                                <div className="day-timeline">
                                    {getDeliveriesForDate(selectedDate).map((delivery, index) => (
                                        <div
                                            key={index}
                                            className="timeline-event"
                                            style={{
                                                borderLeftColor: delivery.color,
                                                backgroundColor: delivery.bgColor,
                                                border: `1px solid ${colors.border}`
                                            }}
                                            onClick={() => handleDeliveryClick(delivery)}
                                        >
                                            <div className="event-time">
                                                {formatDate(delivery.deliveryDate, 'time')}
                                            </div>
                                            <div className="event-content">
                                                <div className="event-header">
                                                    <h4>{delivery.title}</h4>
                                                    <span
                                                        className="event-badge"
                                                        style={{
                                                            backgroundColor: delivery.bgColor,
                                                            color: delivery.color,
                                                            border: `1px solid ${delivery.color}`
                                                        }}
                                                    >
                                                        {getStatusIcon(delivery.status)}
                                                        {getStatusText(delivery.status)}
                                                    </span>
                                                </div>
                                                <div className="event-details">
                                                    <div className="detail-item">
                                                        <MapPin size={14} />
                                                        <span>{delivery.deliveryAddress}</span>
                                                    </div>
                                                    <div className="detail-item">
                                                        <Package size={14} />
                                                        <span>{delivery.cargoType} • {delivery.cargoWeight} кг</span>
                                                    </div>
                                                    <div className="detail-item">
                                                        <Truck size={14} />
                                                        <span>Заявка #{delivery.requestNumber}</span>
                                                    </div>
                                                </div>
                                                {delivery.description && (
                                                    <p className="event-description">{delivery.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {getDeliveriesForDate(selectedDate).length === 0 && (
                                        <div className="no-events-day">
                                            <CalendarIcon size={48} style={{ color: colors.gray }} />
                                            <h4>Нет доставок на эту дату</h4>
                                            <p>На выбранную дату не запланировано доставок</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Список ближайших доставок */}
                    <div className="upcoming-deliveries">
                        <div className="card">
                            <div className="card-header">
                                <h3>
                                    <Clock size={20} />
                                    Ближайшие доставки
                                </h3>
                                <button
                                    className="btn-link"
                                    onClick={handleRefresh}
                                    style={{ color: colors.primary }}
                                >
                                    <RefreshCw size={16} />
                                    Обновить
                                </button>
                            </div>

                            <div className="deliveries-list">
                                {loading && deliveries.length === 0 ? (
                                    <div className="loading-deliveries">
                                        <div className="spinner" style={{ borderTopColor: colors.primary }}></div>
                                        <p>Загрузка расписания...</p>
                                    </div>
                                ) : filteredDeliveries
                                    .filter(d => {
                                        const deliveryDate = new Date(d.deliveryDate);
                                        return deliveryDate >= new Date() && d.status !== 'COMPLETED' && d.status !== 'CANCELLED';
                                    })
                                    .slice(0, 5)
                                    .map((delivery, index) => (
                                        <div key={index} className="delivery-item">
                                            <div
                                                className="delivery-date"
                                                style={{
                                                    backgroundColor: delivery.bgColor,
                                                    border: `1px solid ${delivery.color}`
                                                }}
                                            >
                                                <div
                                                    className="date-day"
                                                    style={{ color: delivery.color }}
                                                >
                                                    {delivery.deliveryDate.getDate()}
                                                </div>
                                                <div
                                                    className="date-month"
                                                    style={{ color: delivery.color }}
                                                >
                                                    {delivery.deliveryDate.toLocaleDateString('ru-RU', { month: 'short' })}
                                                </div>
                                            </div>
                                            <div className="delivery-info">
                                                <div className="delivery-header">
                                                    <h4>{delivery.title}</h4>
                                                    <span
                                                        className="status-badge"
                                                        style={{
                                                            backgroundColor: delivery.bgColor,
                                                            color: delivery.color,
                                                            border: `1px solid ${delivery.color}`
                                                        }}
                                                    >
                                                        {getStatusIcon(delivery.status)}
                                                        {getStatusText(delivery.status)}
                                                    </span>
                                                </div>
                                                <div className="delivery-address">
                                                    <MapPin size={12} style={{ color: colors.gray }} />
                                                    <span>{delivery.deliveryAddress}</span>
                                                </div>
                                                <div className="delivery-details">
                                                    <span className="detail">
                                                        <Package size={12} style={{ color: colors.gray }} />
                                                        {delivery.cargoWeight} кг
                                                    </span>
                                                    <span className="detail">
                                                        <Truck size={12} style={{ color: colors.gray }} />
                                                        #{delivery.requestNumber}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="delivery-actions">
                                                <button
                                                    className="btn-icon"
                                                    onClick={() => handleDeliveryClick(delivery)}
                                                    title="Подробнее"
                                                    style={{
                                                        backgroundColor: colors.light,
                                                        color: colors.dark
                                                    }}
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                {!loading && filteredDeliveries.filter(d => {
                                    const deliveryDate = new Date(d.deliveryDate);
                                    return deliveryDate >= new Date() && d.status !== 'COMPLETED' && d.status !== 'CANCELLED';
                                }).length === 0 && (
                                    <div className="no-upcoming-deliveries">
                                        <CheckCircle size={32} style={{ color: colors.success }} />
                                        <p>Нет предстоящих доставок</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SchedulePage;