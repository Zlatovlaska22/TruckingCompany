import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import {
    ChevronRight,
    Truck,
    Users,
    Package,
    DollarSign,
    TrendingUp,
    TrendingDown,
    AlertCircle,
    CheckCircle,
    Clock,
    BarChart,
    Filter,
    Download,
    Eye,
    Edit,
    Trash2,
    MoreVertical,
    Search,
    Bell,
    User,
    Settings,
    Home as HomeIcon,
    Calendar,
    MapPin,
    Shield,
    Database,
    RefreshCw,
    LogOut,
    MessageSquare,
    FileText,
    Star,
    Award,
    Activity,
    X,
    Send
} from "lucide-react";
import "./css/AdminDashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview");
    const [timeRange, setTimeRange] = useState("month");
    const [stats, setStats] = useState({
        totalOrders: 0,
        activeDrivers: 0,
        totalRevenue: 0,
        onTimeDelivery: 0
    });
    const [loading, setLoading] = useState(true);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [notificationForm, setNotificationForm] = useState({
        userId: "",
        message: ""
    });
    const [allUsers, setAllUsers] = useState([]);
    const [sendingNotification, setSendingNotification] = useState(false);

    // Новые состояния для данных из бэкенда
    const [drivers, setDrivers] = useState([]);
    const [trips, setTrips] = useState([]);
    const [transports, setTransports] = useState([]);
    const [clients, setClients] = useState([]);

    const handleNavigation = (path) => {
        navigate(path);
    };

    // Функции для загрузки данных с бэкенда
    const fetchAllUsers = async () => {
        try {
            const response = await fetch('http://localhost:8080/admin/clients/list?size=1000');
            if (!response.ok) throw new Error('Failed to fetch users');
            const data = await response.json();
            setAllUsers(data.content || []);
            return data.content || [];
        } catch (error) {
            console.error('Error fetching users:', error);
            return [];
        }
    };

    const fetchDrivers = async () => {
        try {
            const response = await fetch('http://localhost:8080/admin/clients/drivers');
            if (!response.ok) throw new Error('Failed to fetch drivers');
            const data = await response.json();
            setDrivers(data);
            return data;
        } catch (error) {
            console.error('Error fetching drivers:', error);
            return [];
        }
    };

    const fetchTrips = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/trip');
            if (!response.ok) throw new Error('Failed to fetch trips');
            const data = await response.json();
            setTrips(data);
            return data;
        } catch (error) {
            console.error('Error fetching trips:', error);
            return [];
        }
    };

    const fetchTransports = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/transport');
            if (!response.ok) throw new Error('Failed to fetch transports');
            const data = await response.json();
            setTransports(data);
            return data;
        } catch (error) {
            console.error('Error fetching transports:', error);
            return [];
        }
    };

    const fetchClients = async () => {
        try {
            const response = await fetch('http://localhost:8080/admin/clients/list?size=5');
            if (!response.ok) throw new Error('Failed to fetch clients');
            const data = await response.json();
            setClients(data.content || []);
            return data.content || [];
        } catch (error) {
            console.error('Error fetching clients:', error);
            return [];
        }
    };

    const fetchDashboardStats = async () => {
        try {
            const driversData = await fetchDrivers();
            const tripsData = await fetchTrips();
            const transportsData = await fetchTransports();
            const clientsData = await fetchClients();

            // Рассчитываем статистику на основе реальных данных
            const totalOrders = tripsData.length;
            const activeDrivers = driversData.length;

            // Расчет выручки (примерный расчет)
            const totalRevenue = tripsData.reduce((sum, trip) => {
                // Предположим, что каждая поездка приносит доход
                return sum + (trip.distanceKm || 0) * 50; // 50 руб/км
            }, 0);

            // Расчет своевременных доставок
            const deliveredTrips = tripsData.filter(trip =>
                trip.status === 'COMPLETED' || trip.status === 'DELIVERED'
            );
            const onTimeDelivery = deliveredTrips.length > 0
                ? Math.round((deliveredTrips.length / tripsData.length) * 100)
                : 0;

            setStats({
                totalOrders,
                activeDrivers,
                totalRevenue,
                onTimeDelivery
            });

            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            setLoading(false);
        }
    };

    // Функция для отправки уведомления
    const sendNotification = async () => {
        if (!notificationForm.userId || !notificationForm.message.trim()) {
            alert("Пожалуйста, выберите пользователя и введите сообщение");
            return;
        }

        setSendingNotification(true);
        try {
            const response = await fetch('http://localhost:8080/api/notification', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: parseInt(notificationForm.userId),
                    message: notificationForm.message.trim(),
                    status: 'UNREAD' // Добавляем статус по умолчанию
                })
            });

            if (!response.ok) throw new Error('Failed to send notification');

            const data = await response.json();
            console.log('Notification sent:', data);

            // Сброс формы и закрытие модального окна
            setNotificationForm({
                userId: "",
                message: ""
            });
            setShowNotificationModal(false);

        } catch (error) {
            console.error('Error sending notification:', error);
            alert("Ошибка при отправке уведомления");
        } finally {
            setSendingNotification(false);
        }
    };

    // Трансформируем данные водителей из бэкенда
    const activeDrivers = drivers.map(driver => {
        // Находим транспорт водителя
        const driverTransport = transports.find(t => t.driverId === driver.id);
        // Находим поездки водителя
        const driverTrips = trips.filter(t => {
            // Для этого нужно связать транспорт с поездками через transportId
            return driverTransport && t.transportId === driverTransport.id;
        });

        return {
            id: driver.id,
            name: driver.username || driver.email,
            truck: driverTransport ? `${driverTransport.model} (${driverTransport.licensePlate})` : 'Не назначен',
            status: getDriverStatus(driverTrips),
            location: getRandomLocation(),
            rating: 4.5 + Math.random() * 0.5, // Рандомный рейтинг для примера
            deliveriesToday: driverTrips.length,
            contact: `+7 ${Math.floor(Math.random() * 900000000) + 100000000}`
        };
    });

    // Трансформируем данные поездок
    const recentOrders = trips.slice(0, 5).map(trip => {
        // Находим транспорт для этой поездки
        const tripTransport = transports.find(t => t.id === trip.transportId);
        // Находим водителя через транспорт
        const tripDriver = tripTransport
            ? drivers.find(d => d.id === tripTransport.driverId)
            : null;

        return {
            id: `TRK-${trip.id}`,
            client: `Клиент #${trip.requestId || trip.id}`,
            driver: tripDriver ? tripDriver.username : 'Не назначен',
            status: getTripStatusText(trip.status),
            statusColor: getTripStatusColor(trip.status),
            from: "Склад №3",
            to: "Объект доставки",
            priority: getTripPriority(trip)
        };
    });

    // Топ клиенты из реальных данных
    const topClients = clients.slice(0, 5).map((client, index) => {
        const clientTrips = trips.filter(t => t.id === client.id); // Это примерная логика
        return {
            name: client.username || client.email,
            orders: clientTrips.length,
            revenue: `BYN${(clientTrips.length * 25000).toLocaleString()}`,
            rating: 4.5 + Math.random() * 0.5
        };
    });

    // Вспомогательные функции
    function getDriverStatus(trips) {
        if (trips.length === 0) return 'На базе';
        const activeTrip = trips.find(t =>
            t.status === 'IN_PROGRESS' || t.status === 'LOADING'
        );
        return activeTrip ? 'В пути' : 'Свободен';
    }

    function getTripStatusText(status) {
        const statusMap = {
            'SCHEDULED': 'Запланирован',
            'IN_PROGRESS': 'В пути',
            'LOADING': 'Загрузка',
            'COMPLETED': 'Завершен',
            'CANCELLED': 'Отменен',
            'DELIVERED': 'Доставлен'
        };
        return statusMap[status] || status;
    }

    function getTripStatusColor(status) {
        const colorMap = {
            'SCHEDULED': 'pending',
            'IN_PROGRESS': 'in-progress',
            'LOADING': 'loading',
            'COMPLETED': 'delivered',
            'DELIVERED': 'delivered',
            'CANCELLED': 'problem'
        };
        return colorMap[status] || 'pending';
    }

    function getTripPriority(trip) {
        // Примерная логика определения приоритета
        if (trip.distanceKm > 500) return 'high';
        if (trip.distanceKm > 200) return 'medium';
        return 'low';
    }

    function getRandomLocation() {
        const locations = [
            "ул. Ленина, 45",
            "Склад №3",
            "База отдыха",
            "ш. Московское",
            "Завод ЖБИ",
            "Бизнес-центр"
        ];
        return locations[Math.floor(Math.random() * locations.length)];
    }

    const systemNotifications = [
        { type: "warning", message: "Требуется обновление системы безопасности", time: "2 часа назад" },
        { type: "info", message: "Запланированное техобслуживание 20.11.2024", time: "1 день назад" },
        { type: "success", message: "Новый рекорд доставок за день: 124 заказа", time: "2 дня назад" },
        { type: "error", message: "Обнаружена попытка несанкционированного доступа", time: "3 дня назад" }
    ];

    const adminQuickActions = [
        { icon: <Users />, label: "Управление пользователями", action: "users", color: "primary" },
        { icon: <Truck />, label: "Диспетчерская", action: "dispatch", color: "secondary" },
        { icon: <BarChart />, label: "Аналитика", action: "analytics", color: "success" },
        { icon: <Settings />, label: "Настройки системы", action: "system", color: "warning" },
        { icon: <Shield />, label: "Безопасность", action: "security", color: "error" },
        { icon: <Database />, label: "Резервное копирование", action: "backup", color: "info" }
    ];

    const recentActivity = [
        { user: "admin", action: "Добавил нового водителя", time: "10 минут назад" },
        { user: "manager", action: "Изменил статус заказа TRK-2024-0125", time: "25 минут назад" },
        { user: "driver_001", action: "Обновил местоположение", time: "1 час назад" },
        { user: "client_005", action: "Создал новый заказ", time: "2 часа назад" },
        { user: "admin", action: "Обновил настройки безопасности", time: "3 часа назад" }
    ];

    useEffect(() => {
        fetchDashboardStats();
        fetchAllUsers();

        // Настройка интервала для обновления данных
        const interval = setInterval(() => {
            fetchDashboardStats();
        }, 30000); // Обновление каждые 30 секунд

        return () => clearInterval(interval);
    }, []);

    const handleQuickAction = (action) => {
        switch(action) {
            case 'users':
                navigate('/usersManagement');
                break;
            case 'dispatch':
                navigate('/TripsPage');
                break;
            case 'analytics':
                navigate('/AdminAnalytics');
                break;
            case 'system':
                alert('Настройки системы');
                break;
            case 'security':
                alert('Настройки безопасности');
                break;
            case 'backup':
                alert('Резервное копирование');
                break;
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('adminToken');
        window.location.href = '/';
    };

    const refreshData = () => {
        setLoading(true);
        fetchDashboardStats();
    };

    const handleNotificationClick = async () => {
        await fetchAllUsers();
        setShowNotificationModal(true);
    };

    return (
        <div className="admin-dashboard">
            {/* Боковая панель администратора */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <div className="admin-logo">
                        <Shield size={32} />
                        <div>
                            <h2>Build<span>Trans</span><span className="admin-badge">Admin</span></h2>
                            <p className="admin-subtitle">Панель управления</p>
                        </div>
                    </div>
                </div>

                <nav className="admin-sidebar-nav">
                    <div className="nav-section">
                        <h3>Основное</h3>
                        <button
                            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                        >
                            <HomeIcon size={20} />
                            <span>Обзор системы</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                            onClick={() => navigate('/AdminAnalytics')}
                        >
                            <BarChart size={20} />
                            <span>Аналитика</span>
                            <span className="badge new">NEW</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
                            onClick={() => navigate('/RequestsPage')}
                        >
                            <Package size={20} />
                            <span>Все заявки</span>
                            <span className="badge">{stats.totalOrders}</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Управление</h3>
                        <button
                            className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
                            onClick={() => navigate('/usersManagement')}
                        >
                            <Users size={20}/>
                            <span>Пользователи</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/transportManagement')}
                        >
                            <Truck size={20}/>
                            <span>Транспорт</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'dispatch' ? 'active' : ''}`}
                            onClick={() => navigate('/TripsPage')}
                        >
                            <MapPin size={20}/>
                            <span>Диспетчеризация</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Система</h3>
                        <button
                            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                            onClick={() => setActiveTab('settings')}
                        >
                            <Settings size={20} />
                            <span>Настройки</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
                            onClick={() => setActiveTab('security')}
                        >
                            <Shield size={20} />
                            <span>Безопасность</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reports')}
                        >
                            <FileText size={20} />
                            <span>Отчеты</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Администрирование</h3>
                        <button
                            className="nav-item danger"
                            onClick={handleLogout}
                        >
                            <LogOut size={20} />
                            <span>Выйти</span>
                        </button>
                    </div>
                </nav>

                <div className="admin-sidebar-footer">
                    <div className="system-info">
                        <Activity size={14} />
                        <div>
                            <strong>Система активна</strong>
                            <small>Все службы работают</small>
                        </div>
                        <div className="status-indicator active"></div>
                    </div>
                </div>
            </aside>

            {/* Основной контент */}
            <main className="admin-main-content">
                {/* Верхняя панель администратора */}
                <header className="admin-top-bar">
                    <div className="admin-top-bar-left">
                        <h1>Панель администратора</h1>
                        <div className="time-range-selector">
                            <button
                                className={`time-btn ${timeRange === 'day' ? 'active' : ''}`}
                                onClick={() => setTimeRange('day')}
                            >
                                День
                            </button>
                            <button
                                className={`time-btn ${timeRange === 'week' ? 'active' : ''}`}
                                onClick={() => setTimeRange('week')}
                            >
                                Неделя
                            </button>
                            <button
                                className={`time-btn ${timeRange === 'month' ? 'active' : ''}`}
                                onClick={() => setTimeRange('month')}
                            >
                                Месяц
                            </button>
                            <button
                                className={`time-btn ${timeRange === 'year' ? 'active' : ''}`}
                                onClick={() => setTimeRange('year')}
                            >
                                Год
                            </button>
                        </div>
                    </div>

                    <div className="admin-top-bar-right">
                        <button className="icon-btn" onClick={refreshData} disabled={loading}>
                            <RefreshCw size={20} className={loading ? 'spinning' : ''} />
                        </button>

                        <div className="search-bar">
                            <Search size={18} />
                            <input type="text" placeholder="Поиск в системе..." />
                        </div>

                        <button className="notification-btn" onClick={handleNotificationClick}>
                            <Bell size={20} />
                            <span className="notification-badge">12</span>
                        </button>

                        <div className="admin-profile">
                            <div className="admin-avatar">
                                <Shield size={20} />
                            </div>
                            <div className="admin-info">
                                <strong>Администратор</strong>
                                <small>Системный администратор</small>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="admin-content-wrapper">


                    {/* Основная сетка */}
                    <div className="admin-main-grid">
                        {/* Левая колонка */}
                        <div className="admin-left-column">

                            {/* Недавние заказы */}
                            <div className="admin-card">
                                <div className="admin-card-header">
                                    <h3>Последние поездки</h3>
                                    <button
                                        className="admin-btn-link"
                                        onClick={() => navigate('/TripsPage')}
                                    >
                                        Все поездки <ChevronRight size={16} />
                                    </button>
                                </div>

                                {loading ? (
                                    <div className="loading-container">
                                        <RefreshCw size={24} className="spinning" />
                                        <p>Загрузка данных...</p>
                                    </div>
                                ) : (
                                    <div className="admin-table-container">
                                        <table className="admin-table">
                                            <thead>
                                            <tr>
                                                <th>Поездка</th>
                                                <th>Клиент</th>
                                                <th>Водитель</th>
                                                <th>Статус</th>
                                                <th>Действия</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {recentOrders.map((order) => (
                                                <tr key={order.id}>
                                                    <td>
                                                        <div className="order-id">
                                                            <strong>{order.id}</strong>

                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="client-cell">
                                                            <User size={14} />
                                                            <span>{order.client}</span>
                                                        </div>
                                                    </td>
                                                    <td>{order.driver}</td>
                                                    <td>
                                                            <span className={`status-badge ${order.statusColor}`}>
                                                                {order.status}
                                                            </span>
                                                    </td>

                                                    <td>
                                                        <div className="action-buttons">
                                                            <button className="icon-btn small" title="Просмотр">
                                                                <Eye size={16} />
                                                            </button>
                                                            <button className="icon-btn small" title="Редактировать">
                                                                <Edit size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Правая колонка */}
                        <div className="admin-right-column">
                            {/* Активные водители */}
                            <div className="admin-card">
                                <div className="admin-card-header">
                                    <h3>Водители ({drivers.length})</h3>
                                    <button
                                        className="admin-btn-link"
                                        onClick={() => navigate('/usersManagement')}
                                    >
                                        Все водители <ChevronRight size={16} />
                                    </button>
                                </div>

                                {loading ? (
                                    <div className="loading-container">
                                        <RefreshCw size={24} className="spinning" />
                                        <p>Загрузка водителей...</p>
                                    </div>
                                ) : (
                                    <div className="drivers-list">
                                        {activeDrivers.slice(0, 4).map((driver) => (
                                            <div key={driver.id} className="driver-card">
                                                <div className="driver-header">
                                                    <div className="driver-avatar">
                                                        <User size={20} />
                                                    </div>
                                                    <div className="driver-info">
                                                        <strong>{driver.name}</strong>
                                                        <small>{driver.truck}</small>
                                                    </div>
                                                    <div className="driver-rating">
                                                        <Star size={14} />
                                                        <span>{driver.rating.toFixed(1)}</span>
                                                    </div>
                                                </div>

                                                <div className="driver-details">
                                                    <div className="driver-status">
                                                        <span className={`status-indicator ${driver.status.toLowerCase().replace(' ', '-')}`}></span>
                                                        <span>{driver.status}</span>
                                                    </div>
                                                    <div className="driver-location">
                                                        <MapPin size={12} />
                                                        <span>{driver.location}</span>
                                                    </div>
                                                </div>

                                                <div className="driver-footer">
                                                    <div className="driver-stats">
                                                        <span>Доставок: {driver.deliveriesToday}</span>
                                                    </div>
                                                    <button className="btn-outline btn-xs">
                                                        Подробнее
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Статистика транспорта */}
                            <div className="admin-card">
                                <div className="admin-card-header">
                                    <h3>Транспорт</h3>
                                    <button
                                        className="admin-btn-link"
                                        onClick={() => navigate('/transportManagement')}
                                    >
                                        Весь транспорт <Truck size={16} />
                                    </button>
                                </div>

                                <div className="transport-stats">
                                    <div className="transport-stat-item">
                                        <div className="transport-stat-icon available">
                                            <Truck size={18} />
                                        </div>
                                        <div className="transport-stat-info">
                                            <strong>Доступно</strong>
                                            <span>{transports.filter(t => t.status === 'AVAILABLE').length} ед.</span>
                                        </div>
                                    </div>
                                    <div className="transport-stat-item">
                                        <div className="transport-stat-icon busy">
                                            <Truck size={18} />
                                        </div>
                                        <div className="transport-stat-info">
                                            <strong>В работе</strong>
                                            <span>{transports.filter(t => t.status === 'IN_USE').length} ед.</span>
                                        </div>
                                    </div>
                                    <div className="transport-stat-item">
                                        <div className="transport-stat-icon maintenance">
                                            <Settings size={18} />
                                        </div>
                                        <div className="transport-stat-info">
                                            <strong>На ремонте</strong>
                                            <span>{transports.filter(t => t.status === 'MAINTENANCE').length} ед.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Футер админ панели */}
                    <footer className="admin-footer">
                        <div className="system-status">
                            <div className="status-item">
                                <span className="status-dot online"></span>
                                <span>API: Онлайн</span>
                            </div>
                            <div className="status-item">
                                <span className="status-dot online"></span>
                                <span>База данных: Активна</span>
                            </div>
                            <div className="status-item">
                                <span className="status-dot online"></span>
                                <span>Подключено: {drivers.length} водителей</span>
                            </div>
                            <div className="status-item">
                                <span className="status-dot online"></span>
                                <span>Активных поездок: {trips.filter(t => t.status === 'IN_PROGRESS').length}</span>
                            </div>
                        </div>

                        <div className="admin-footer-info">
                            <p>© 2024 BuildTrans Admin Panel v3.2.1 | Данные обновлены: {new Date().toLocaleTimeString()}</p>
                            <div className="admin-footer-links">
                                <a href="#">Документация</a>
                                <a href="#">Поддержка</a>
                                <a href="#">API</a>
                                <a href="#" className="warning">Резервная копия</a>
                            </div>
                        </div>
                    </footer>
                </div>
            </main>

            {/* Модальное окно отправки уведомления */}
            {showNotificationModal && (
                <div className="admin-modal-overlay" onClick={() => setShowNotificationModal(false)}>
                    <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="admin-modal-header">
                            <h3>
                                <Bell size={20} />
                                Отправить уведомление
                            </h3>
                            <button
                                className="icon-btn close-btn"
                                onClick={() => setShowNotificationModal(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="admin-modal-content">
                            <div className="form-group">
                                <label htmlFor="user-select">
                                    <User size={16} />
                                    Получатель
                                </label>
                                <select
                                    id="user-select"
                                    value={notificationForm.userId}
                                    onChange={(e) => setNotificationForm({
                                        ...notificationForm,
                                        userId: e.target.value
                                    })}
                                    className="form-select"
                                >
                                    <option value="">Выберите пользователя</option>
                                    {allUsers.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.username || user.email} ({user.role})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="message-input">
                                    <MessageSquare size={16} />
                                    Сообщение
                                </label>
                                <textarea
                                    id="message-input"
                                    value={notificationForm.message}
                                    onChange={(e) => setNotificationForm({
                                        ...notificationForm,
                                        message: e.target.value
                                    })}
                                    className="form-textarea"
                                    placeholder="Введите текст уведомления..."
                                    rows={4}
                                />
                            </div>

                            <div className="notification-preview">
                                <h4>Предпросмотр уведомления:</h4>
                                <div className="preview-card">
                                    <div className="preview-header">
                                        <Bell size={14} />
                                        <span>Новое уведомление</span>
                                        <small>Сейчас</small>
                                    </div>
                                    <div className="preview-content">
                                        {notificationForm.message || "Текст уведомления появится здесь..."}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="admin-modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowNotificationModal(false)}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-primary"
                                onClick={sendNotification}
                                disabled={sendingNotification || !notificationForm.userId || !notificationForm.message.trim()}
                            >
                                {sendingNotification ? (
                                    <>
                                        <RefreshCw size={16} className="spinning" />
                                        Отправка...
                                    </>
                                ) : (
                                    <>
                                        <Send size={16} />
                                        Отправить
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

export default AdminDashboard;