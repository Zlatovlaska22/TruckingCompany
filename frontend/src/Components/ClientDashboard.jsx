import React, { useState, useEffect } from "react";
import {
    Truck,
    Package,
    Clock,
    CheckCircle,
    AlertCircle,
    Calendar,
    MapPin,
    DollarSign,
    BarChart,
    Bell,
    Search,
    User,
    ChevronRight,
    Download,
    Eye,
    Filter,
    MoreVertical,
    TrendingUp,
    TrendingDown,
    Home as HomeIcon,
    FileText,
    MessageSquare,
    Settings,
    LogOut,
    Plus,
    RefreshCw,
    X,
    AlertTriangle,
    Check,
    Loader,
    Route,
    Trash2,
    Mail,
    CheckCheck
} from "lucide-react";
import "./css/ClientDashboard.css";
import {useNavigate} from "react-router-dom";

function ClientDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [notifications, setNotifications] = useState([]);
    const [userName, setUserName] = useState("Загрузка...");
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [clientRequests, setClientRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(true);
    const [showNotificationsModal, setShowNotificationsModal] = useState(false);
    const [notificationsLoading, setNotificationsLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [stats, setStats] = useState({
        totalRequests: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        cancelled: 0
    });

    const navigate = useNavigate();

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

    // Функция для загрузки уведомлений пользователя
    const fetchNotifications = async () => {
        const token = localStorage.getItem('jwtToken');
        const decodedData = decodeJWT(token);

        if (!decodedData || (!decodedData.userId && !decodedData.id)) {
            console.error("Не удалось получить ID пользователя из токена");
            return;
        }

        const userId = decodedData.userId || decodedData.id;
        setNotificationsLoading(true);

        try {
            const response = await fetch(`http://localhost:8080/api/notification/user/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const notificationsData = await response.json();
                setNotifications(notificationsData);

                // Считаем непрочитанные уведомления
                const unread = notificationsData.filter(notif =>
                    notif.status === 'UNREAD' || notif.status === 'Непрочитано'
                ).length;
                setUnreadCount(unread);
            } else {
                console.error("Ошибка загрузки уведомлений:", response.status);
            }
        } catch (error) {
            console.error("Ошибка загрузки уведомлений:", error);
        } finally {
            setNotificationsLoading(false);
        }
    };

    // Функция для пометки уведомления как прочитанного
    const markAsRead = async (notificationId) => {
        const token = localStorage.getItem('jwtToken');

        try {
            const response = await fetch(`http://localhost:8080/api/notification/${notificationId}/read`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                // Обновляем локальное состояние
                setNotifications(prev =>
                    prev.map(notif =>
                        notif.id === notificationId
                            ? { ...notif, status: 'READ' }
                            : notif
                    )
                );

                // Обновляем счетчик непрочитанных
                setUnreadCount(prev => Math.max(0, prev - 1));

                // Обновляем данные на сервере
                await fetchNotifications();
            }
        } catch (error) {
            console.error("Ошибка при пометке уведомления как прочитанного:", error);
        }
    };

    // Функция для удаления уведомления
    const deleteNotification = async (notificationId) => {
        const token = localStorage.getItem('jwtToken');

        try {
            const response = await fetch(`http://localhost:8080/api/notification/${notificationId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                // Обновляем локальное состояние
                setNotifications(prev => prev.filter(notif => notif.id !== notificationId));

                // Обновляем данные на сервере
                await fetchNotifications();
            }
        } catch (error) {
            console.error("Ошибка при удалении уведомления:", error);
        }
    };

    // Функция для пометки всех как прочитанных
    const markAllAsRead = async () => {
        const token = localStorage.getItem('jwtToken');

        // Помечаем все непрочитанные локально
        setNotifications(prev =>
            prev.map(notif => ({ ...notif, status: 'READ' }))
        );

        // Сбрасываем счетчик
        setUnreadCount(0);

        // Отправляем запрос на сервер для каждого уведомления
        const unreadNotifications = notifications.filter(notif =>
            notif.status === 'UNREAD' || notif.status === 'Непрочитано'
        );

        for (const notif of unreadNotifications) {
            try {
                await fetch(`http://localhost:8080/api/notification/${notif.id}/read`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
            } catch (error) {
                console.error("Ошибка при пометке уведомления как прочитанного:", error);
            }
        }
    };

    // Функция для загрузки заявок клиента
    const fetchClientRequests = async (token, clientId) => {
        setRequestsLoading(true);
        try {
            console.log(`Загрузка заявок для клиента ID: ${clientId}`);

            // Вариант 1: Если есть endpoint для получения заявок по clientId
            const response = await fetch(`http://localhost:8080/api/transport-request/client/${clientId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // Если endpoint не найден, пробуем получить все и отфильтровать
            if (response.status === 404) {
                console.log("Endpoint не найден, загружаем все заявки...");
                await fetchAllRequestsAndFilter(token, clientId);
            } else if (response.ok) {
                const requests = await response.json();
                console.log("Загруженные заявки:", requests);
                setClientRequests(requests);
                calculateStats(requests);
            } else {
                console.log("Ошибка загрузки заявок:", response.status);
                await fetchAllRequestsAndFilter(token, clientId);
            }
        } catch (error) {
            console.error("Ошибка загрузки заявок:", error);
            // Если возникает ошибка CORS или другие, пробуем альтернативный метод
            await fetchAllRequestsAndFilter(token, clientId);
        } finally {
            setRequestsLoading(false);
        }
    };

    // Альтернативный метод: загрузить все заявки и отфильтровать
    const fetchAllRequestsAndFilter = async (token, clientId) => {
        try {
            const response = await fetch('http://localhost:8080/api/transport-request', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const allRequests = await response.json();
                console.log("Все заявки:", allRequests);

                // Фильтруем по clientId (преобразуем к строке для сравнения)
                const clientRequests = allRequests.filter(request =>
                    String(request.clientId) === String(clientId)
                );

                console.log("Отфильтрованные заявки клиента:", clientRequests);
                setClientRequests(clientRequests);
                calculateStats(clientRequests);
            }
        } catch (error) {
            console.error("Ошибка загрузки всех заявок:", error);
        }
    };

    // Функция для расчета статистики
    const calculateStats = (requests) => {
        const stats = {
            totalRequests: requests.length,
            pending: requests.filter(r => r.status === 'PENDING' || r.status === 'Ожидает').length,
            inProgress: requests.filter(r => r.status === 'IN_PROGRESS' || r.status === 'ASSIGNED' || r.status === 'В процессе').length,
            completed: requests.filter(r => r.status === 'COMPLETED' || r.status === 'Завершено').length,
            cancelled: requests.filter(r => r.status === 'CANCELLED' || r.status === 'Отменено').length
        };
        setStats(stats);
    };

    // Получение данных пользователя из токена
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

                    // Устанавливаем имя пользователя из токена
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
                        await fetchClientRequests(token, clientId);
                        await fetchNotifications(); // Загружаем уведомления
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
                        await fetchClientRequests(token, userDetails.id);
                        await fetchNotifications(); // Загружаем уведомления
                    }
                }
            } catch (error) {
                console.error("Ошибка запроса данных с сервера:", error);
            }
        };

        fetchUserData();
    }, [navigate]);

    // Функция для получения перевода статуса
    const getStatusText = (status) => {
        const statusMap = {
            'PENDING': 'Ожидает',
            'APPROVED': 'Подтверждено',
            'ASSIGNED': 'Назначено',
            'IN_PROGRESS': 'В процессе',
            'COMPLETED': 'Завершено',
            'CANCELLED': 'Отменено'
        };
        return statusMap[status] || status;
    };

    // Функция для получения цвета статуса
    const getStatusColor = (status) => {
        const colorMap = {
            'PENDING': 'status-pending',
            'APPROVED': 'status-approved',
            'ASSIGNED': 'status-assigned',
            'IN_PROGRESS': 'status-in-progress',
            'COMPLETED': 'status-completed',
            'CANCELLED': 'status-cancelled'
        };
        return colorMap[status] || 'status-pending';
    };

    // Функция для получения цвета статуса уведомления
    const getNotificationStatusColor = (status) => {
        return status === 'UNREAD' || status === 'Непрочитано' ? 'status-unread' : 'status-read';
    };

    // Функция для получения текста статуса уведомления
    const getNotificationStatusText = (status) => {
        return status === 'UNREAD' || status === 'Непрочитано' ? 'Непрочитано' : 'Прочитано';
    };

    // Функция для форматирования даты
    const formatDate = (dateString) => {
        if (!dateString) return 'Не указано';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return dateString;
        }
    };

    // Функция для форматирования даты уведомления
    const formatNotificationDate = (dateString) => {
        if (!dateString) return 'Только что';

        try {
            const now = new Date();
            const date = new Date(dateString);
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffMins < 1) return 'Только что';
            if (diffMins < 60) return `${diffMins} мин. назад`;
            if (diffHours < 24) return `${diffHours} ч. назад`;
            if (diffDays < 7) return `${diffDays} дн. назад`;

            return date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    };

    // Функция для обновления заявок
    const handleRefreshRequests = async () => {
        if (userData && (userData.userId || userData.id)) {
            const token = localStorage.getItem('jwtToken');
            const clientId = userData.userId || userData.id;
            await fetchClientRequests(token, clientId);
            await fetchNotifications(); // Обновляем уведомления
        }
    };

    // Функция для создания новой заявки
    const handleCreateRequest = () => {
        navigate('/createTransportRequestPage');
    };

    // Функция для просмотра деталей заявки
    const handleViewRequest = (requestId) => {
        navigate(`/transport-request/${requestId}`);
    };

    // Функция для открытия модального окна уведомлений
    const handleOpenNotifications = async () => {
        await fetchNotifications(); // Обновляем уведомления перед открытием
        setShowNotificationsModal(true);
    };

    // Статистика клиента с реальными данными
    const clientStats = [
        {
            label: "Всего заявок",
            value: stats.totalRequests,
            change: "+2",
            trend: "up",
            icon: <FileText size={20} />
        },
        {
            label: "В обработке",
            value: stats.pending,
            change: "+1",
            trend: "up",
            icon: <Clock size={20} />
        },
        {
            label: "В процессе",
            value: stats.inProgress,
            change: "+3",
            trend: "up",
            icon: <Truck size={20} />
        },
        {
            label: "Завершено",
            value: stats.completed,
            change: "+18%",
            trend: "up",
            icon: <CheckCircle size={20} />
        }
    ];

    // Быстрые действия
    const quickActions = [
        { icon: <Plus />, label: "Новая заявка", action: "create-request", color: "primary" },
        { icon: <Calendar />, label: "Запланировать", action: "schedule", color: "secondary" },
        { icon: <RefreshCw />, label: "Обновить", action: "refresh", color: "success" },
        { icon: <MessageSquare />, label: "Поддержка", action: "support", color: "info" },
    ];

    const handleQuickAction = (action) => {
        switch(action) {
            case 'create-request':
                handleCreateRequest();
                break;
            case 'refresh':
                handleRefreshRequests();
                break;
            case 'support':
                alert('Открытие чата поддержки');
                break;
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        window.location.href = '/';
    };

    // Если идет загрузка, показываем индикатор
    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Загрузка данных пользователя...</p>
            </div>
        );
    }

    return (
        <div className="client-dashboard">
            {/* Боковая панель */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="company-logo">
                        <Truck size={32} />
                        <div>
                            <h2>Build<span>Trans</span></h2>
                            <p className="company-subtitle">Клиентский портал</p>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <h3>Главная</h3>
                        <button
                            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                        >
                            <HomeIcon size={20} />
                            <span>Обзор</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
                            onClick={handleCreateRequest}
                        >
                            <Package size={20} />
                            <span>Оставить заявку</span>
                            {stats.totalRequests > 0 && (
                                <span className="badge">{stats.totalRequests}</span>
                            )}
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'trips' ? 'active' : ''}`}
                            onClick={() => navigate('/clientTripsPage')}
                        >
                            <Route size={20} />
                            <span>Мои услуги</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Управление</h3>
                        <button
                            className={`nav-item ${activeTab === 'schedule' ? 'active' : ''}`}
                            onClick={() => window.location.href = '/schedulePage'}
                        >
                            <Calendar size={20} />
                            <span>Расписание</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Аккаунт</h3>
                        <button
                            className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                            onClick={() => setActiveTab('profile')}
                        >
                            <User size={20} />
                            <span>Профиль</span>
                            {userData && (
                                <span className="profile-badge">
                                    {userData.role || 'Клиент'}
                                </span>
                            )}
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                            onClick={() => setActiveTab('settings')}
                        >
                            <Settings size={20} />
                            <span>Настройки</span>
                        </button>
                        <button
                            className="nav-item logout"
                            onClick={handleLogout}
                        >
                            <LogOut size={20} />
                            <span>Выйти</span>
                        </button>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="support-info">
                        <MessageSquare size={16} />
                        <div>
                            <strong>Поддержка 24/7</strong>
                            <small>+7 (999) 123-45-67</small>
                        </div>
                    </div>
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
                        <button className="notification-btn" onClick={handleOpenNotifications}>
                            <Bell size={20} />
                            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                        </button>

                        <div className="user-profile">
                            <div className="user-avatar">
                                {userData && userData.username ? (
                                    <div className="avatar-initials">
                                        {userData.username.charAt(0).toUpperCase()}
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
                            <h1>Добро пожаловать, {userName}!</h1>
                            {userData && (
                                <div className="user-metadata">
                                    <span>ID: {userData.id || userData.sub || 'Не указан'}</span>
                                    {userData.email && <span>Email: {userData.email}</span>}
                                    {userData.role && <span>Роль: {userData.role}</span>}
                                </div>
                            )}
                        </div>
                        <div className="date-info">
                            <Calendar size={20} />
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

                    {/* Основные секции */}
                    <div className="main-grid">
                        {/* Левая колонка */}
                        <div className="left-column">

                            {/* Мои заявки */}
                            <div className="card active-orders-card">
                                <div className="card-header">
                                    <h3>Мои заявки</h3>
                                    <div className="card-header-actions">
                                        <button className="btn-link" onClick={handleCreateRequest}>
                                            <Plus size={16} />
                                            Создать
                                        </button>
                                        <button className="btn-link" onClick={handleRefreshRequests}>
                                            {requestsLoading ? (
                                                <Loader size={16} className="spinning" />
                                            ) : (
                                                <RefreshCw size={16} />
                                            )}
                                            Обновить
                                        </button>
                                    </div>
                                </div>

                                {requestsLoading ? (
                                    <div className="loading-requests">
                                        <Loader size={24} className="spinning" />
                                        <p>Загрузка заявок...</p>
                                    </div>
                                ) : clientRequests.length === 0 ? (
                                    <div className="empty-requests">
                                        <Package size={48} />
                                        <h4>У вас нет заявок</h4>
                                        <p>Создайте свою первую транспортную заявку</p>
                                        <button className="btn-primary" onClick={handleCreateRequest}>
                                            <Plus size={16} />
                                            Создать заявку
                                        </button>
                                    </div>
                                ) : (
                                    <div className="requests-list">
                                        {clientRequests.map((request) => (
                                            <div key={request.id} className="request-item">
                                                <div className="request-header">
                                                    <div>
                                                        <h4>{request.requestNumber || `Заявка #${request.id}`}</h4>
                                                        <span className={`status-badge ${getStatusColor(request.status)}`}>
                                                            {getStatusText(request.status)}
                                                        </span>
                                                    </div>
                                                    <div className="request-actions">
                                                        <button
                                                            className="icon-btn"
                                                            onClick={() => handleViewRequest(request.id)}
                                                            title="Просмотреть детали"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        <button className="icon-btn">
                                                            <MoreVertical size={16} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="request-body">
                                                    <h5>{request.title || 'Транспортная заявка'}</h5>
                                                    <p className="request-description">
                                                        {request.description || 'Описание отсутствует'}
                                                    </p>
                                                </div>

                                                <div className="request-details">
                                                    <div className="detail">
                                                        <Truck size={14} />
                                                        <span>{request.cargoType || 'Тип груза не указан'}</span>
                                                    </div>
                                                    <div className="detail">
                                                        <Package size={14} />
                                                        <span>{request.cargoWeight ? `${request.cargoWeight} кг` : 'Вес не указан'}</span>
                                                    </div>
                                                </div>

                                                <div className="request-route">
                                                    <div className="route-point">
                                                        <div className="point-dot start"></div>
                                                        <div>
                                                            <small>Откуда</small>
                                                            <span>{request.pickupAddress || 'Адрес не указан'}</span>
                                                        </div>
                                                    </div>
                                                    <div className="route-line"></div>
                                                    <div className="route-point">
                                                        <div className="point-dot end"></div>
                                                        <div>
                                                            <small>Куда</small>
                                                            <span>{request.deliveryAddress || 'Адрес не указан'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="request-footer">
                                                    <div className="request-dates">
                                                        <div className="date-info">
                                                            <Calendar size={12} />
                                                            <small>Забор: {formatDate(request.pickupDate)}</small>
                                                        </div>
                                                        <div className="date-info">
                                                            <Calendar size={12} />
                                                            <small>Доставка: {formatDate(request.deliveryDate)}</small>
                                                        </div>
                                                    </div>
                                                    {request.budget && (
                                                        <div className="request-budget">
                                                            <DollarSign size={14} />
                                                            <strong>{request.budget} BYN</strong>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Правая колонка */}
                        <div className="right-column">
                            {/* Статусы заявок */}
                            <div className="card status-card">
                                <div className="card-header">
                                    <h3>Статусы заявок</h3>
                                </div>
                                <div className="status-list">
                                    <div className="status-item pending">
                                        <div className="status-indicator"></div>
                                        <div className="status-info">
                                            <strong>Ожидает</strong>
                                            <span>{stats.pending} заявок</span>
                                        </div>
                                    </div>
                                    <div className="status-item in-progress">
                                        <div className="status-indicator"></div>
                                        <div className="status-info">
                                            <strong>В процессе</strong>
                                            <span>{stats.inProgress} заявок</span>
                                        </div>
                                    </div>
                                    <div className="status-item completed">
                                        <div className="status-indicator"></div>
                                        <div className="status-info">
                                            <strong>Завершено</strong>
                                            <span>{stats.completed} заявок</span>
                                        </div>
                                    </div>
                                    <div className="status-item cancelled">
                                        <div className="status-indicator"></div>
                                        <div className="status-info">
                                            <strong>Отменено</strong>
                                            <span>{stats.cancelled} заявок</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Последние активности */}
                            <div className="card activity-card">
                                <div className="card-header">
                                    <h3>Последние активности</h3>
                                </div>
                                <div className="activity-list">
                                    {clientRequests.slice(0, 3).map((request) => (
                                        <div key={request.id} className="activity-item">
                                            <div className="activity-icon">
                                                {request.status === 'COMPLETED' ? <CheckCircle size={16} /> :
                                                    request.status === 'CANCELLED' ? <X size={16} /> :
                                                        request.status === 'IN_PROGRESS' ? <Truck size={16} /> :
                                                            <Clock size={16} />}
                                            </div>
                                            <div className="activity-content">
                                                <p>
                                                    <strong>{request.requestNumber || `Заявка #${request.id}`}</strong>
                                                    <span className={`activity-status ${getStatusColor(request.status)}`}>
                                                        {getStatusText(request.status)}
                                                    </span>
                                                </p>
                                                <small>{formatDate(request.updatedAt || request.createdAt || request.pickupDate)}</small>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Быстрые ссылки */}
                            <div className="card links-card">
                                <div className="card-header">
                                    <h3>Быстрые ссылки</h3>
                                </div>
                                <div className="links-list">
                                    <button className="link-item" onClick={handleCreateRequest}>
                                        <Plus size={16} />
                                        <span>Создать заявку</span>
                                        <ChevronRight size={16} />
                                    </button>
                                    <button className="link-item" onClick={() => navigate('/transportation-rules')}>
                                        <FileText size={16} />
                                        <span>Правила перевозки</span>
                                        <ChevronRight size={16} />
                                    </button>
                                    <button className="link-item" onClick={() => navigate('/pricing')}>
                                        <DollarSign size={16} />
                                        <span>Тарифы</span>
                                        <ChevronRight size={16} />
                                    </button>
                                    <button className="link-item" onClick={() => navigate('/support')}>
                                        <MessageSquare size={16} />
                                        <span>Поддержка</span>
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Футер панели */}
                    <footer className="dashboard-footer">
                        <p>© 2024 BuildTrans Logistics. Версия 2.1.4</p>
                        <div className="footer-links">
                            <a href="#">Политика конфиденциальности</a>
                            <a href="#">Условия использования</a>
                            <a href="#">Поддержка</a>
                        </div>
                    </footer>
                </div>
            </main>

            {/* Модальное окно уведомлений */}
            {showNotificationsModal && (
                <div className="modal-overlay" onClick={() => setShowNotificationsModal(false)}>
                    <div className="notifications-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>
                                <Bell size={20} />
                                Уведомления
                                {unreadCount > 0 && (
                                    <span className="unread-counter">
                                        {unreadCount} новых
                                    </span>
                                )}
                            </h3>
                            <div className="modal-actions">

                                <button
                                    className="icon-btn close-btn"
                                    onClick={() => setShowNotificationsModal(false)}
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="modal-content">
                            {notificationsLoading ? (
                                <div className="notifications-loading">
                                    <Loader size={24} className="spinning" />
                                    <p>Загрузка уведомлений...</p>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="no-notifications">
                                    <Mail size={48} />
                                    <h4>Уведомлений нет</h4>
                                    <p>Здесь будут появляться новые уведомления</p>
                                </div>
                            ) : (
                                <div className="notifications-list">
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`notification-item ${getNotificationStatusColor(notification.status)}`}
                                        >
                                            <div className="notification-content">
                                                <div className="notification-message">
                                                    {notification.message}
                                                </div>
                                                <div className="notification-meta">
                                                    <span className="notification-time">
                                                        {formatNotificationDate(notification.createdAt)}
                                                    </span>
                                                    <span className="notification-status">
                                                        {getNotificationStatusText(notification.status)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="notification-actions">
                                                {(notification.status === 'UNREAD' || notification.status === 'Непрочитано') && (
                                                    <button
                                                        className="icon-btn mark-read-btn"
                                                        onClick={() => markAsRead(notification.id)}
                                                        title="Пометить как прочитанное"
                                                    >
                                                        <Check size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    className="icon-btn delete-btn"
                                                    onClick={() => deleteNotification(notification.id)}
                                                    title="Удалить уведомление"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-refresh-notifications"
                                onClick={fetchNotifications}
                                disabled={notificationsLoading}
                            >
                                {notificationsLoading ? (
                                    <>
                                        <Loader size={16} className="spinning" />
                                        Обновление...
                                    </>
                                ) : (
                                    <>
                                        <RefreshCw size={16} />
                                        Обновить
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ClientDashboard;