// DriverTripsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    Truck,
    MapPin,
    Clock,
    Package,
    Navigation,
    Calendar,
    Filter,
    Search,
    RefreshCw,
    ChevronRight,
    Home,
    Bell,
    User,
    LogOut,
    CheckCircle,
    AlertCircle,
    Play,
    Pause,
    Eye,
    Download,
    FileText,
    BarChart,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    ArrowDownRight,
    Layers,
    Route,
    Thermometer,
    Battery,
    Fuel,
    Settings,
    Check,
    X,
    AlertTriangle,
    Loader
} from 'lucide-react';
import './css/DriverTripsPage.css';

const DriverTripsPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [trips, setTrips] = useState([]);
    const [driverId, setDriverId] = useState(null);
    const [driverInfo, setDriverInfo] = useState({});
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [vehicleData, setVehicleData] = useState(null);
    const [statistics, setStatistics] = useState({
        total: 0,
        completed: 0,
        inProgress: 0,
        scheduled: 0,
        cancelled: 0
    });

    // Статусы рейсов
    const statusConfig = {
        SCHEDULED: { label: 'Запланирован', color: '#3b82f6', bg: '#dbeafe', icon: '📅' },
        IN_PROGRESS: { label: 'В пути', color: '#f59e0b', bg: '#fef3c7', icon: '🚚' },
        COMPLETED: { label: 'Завершен', color: '#10b981', bg: '#d1fae5', icon: '✅' },
        CANCELLED: { label: 'Отменен', color: '#ef4444', bg: '#fee2e2', icon: '❌' },
        DELAYED: { label: 'Задержан', color: '#8b5cf6', bg: '#ede9fe', icon: '⏱️' }
    };

    // Функция для декодирования JWT
    const decodeJWT = (token) => {
        try {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
                return JSON.parse(atob(tokenParts[1]));
            }
        } catch (error) {
            console.error("Ошибка декодирования JWT:", error);
        }
        return null;
    };

    // Получение ID водителя
    useEffect(() => {
        const token = localStorage.getItem('jwtToken');
        if (!token) {
            navigate('/');
            return;
        }

        const decoded = decodeJWT(token);
        const userId = decoded?.id || decoded?.userId || decoded?.sub;
        const username = decoded?.username || decoded?.username || decoded?.sub;

        if (userId) {
            const driverId = parseInt(userId);
            setDriverId(driverId);
            setDriverInfo({
                name: decoded?.username || `Водитель ${username}`,
                id: `DRV-${String(userId).padStart(3, '0')}`,
                email: decoded?.email || ''
            });
            loadDriverData(driverId);
        } else {
            toast.error('Не удалось получить данные водителя');
            navigate('/');
        }
    }, [navigate]);

    // Загрузка данных водителя
    const loadDriverData = async (driverId) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('jwtToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            // Загружаем транспорт водителя
            const transportResponse = await axios.get('http://localhost:8080/api/transport', { headers });
            const driverTransport = transportResponse.data.find(t => t.driverId === driverId);
            setVehicleData(driverTransport);

            // Загружаем рейсы водителя
            const tripsResponse = await axios.get(`http://localhost:8080/api/trip/driver/${driverId}`, { headers });
            console.log("Рейсы водителя:", tripsResponse.data);
            setTrips(tripsResponse.data);

            // Рассчитываем статистику
            const stats = {
                total: tripsResponse.data.length,
                completed: tripsResponse.data.filter(t => t.status === 'COMPLETED').length,
                inProgress: tripsResponse.data.filter(t => t.status === 'IN_PROGRESS').length,
                scheduled: tripsResponse.data.filter(t => t.status === 'SCHEDULED').length,
                cancelled: tripsResponse.data.filter(t => t.status === 'CANCELLED').length
            };
            setStatistics(stats);

        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            toast.error(error.response?.data?.message || 'Ошибка загрузки данных');

            if (error.response?.status === 401) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    };

    // Фильтрация рейсов
    const filteredTrips = trips.filter(trip => {
        // Фильтр по статусу
        if (filter !== 'all' && trip.status !== filter) {
            return false;
        }

        // Поиск по ID
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            return (
                trip.id.toString().includes(searchLower) ||
                (trip.requestId && trip.requestId.toString().includes(searchLower))
            );
        }

        return true;
    });

    // Форматирование даты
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

    // Форматирование времени
    const formatTime = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return '';
        }
    };

    // Начать рейс
    const handleStartTrip = async (tripId) => {
        try {
            const token = localStorage.getItem('jwtToken');
            const trip = trips.find(t => t.id === tripId);

            await axios.put(`http://localhost:8080/api/trip/${tripId}`, {
                ...trip,
                status: 'IN_PROGRESS',
                actualStartTime: new Date().toISOString()
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Рейс начат!');
            loadDriverData(driverId);
        } catch (error) {
            console.error('Ошибка начала рейса:', error);
            toast.error('Ошибка начала рейса');
        }
    };

    // Завершить рейс
    const handleCompleteTrip = async (tripId) => {
        try {
            const token = localStorage.getItem('jwtToken');
            const trip = trips.find(t => t.id === tripId);

            await axios.put(`http://localhost:8080/api/trip/${tripId}`, {
                ...trip,
                status: 'COMPLETED',
                actualEndTime: new Date().toISOString()
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Рейс завершен!');
            loadDriverData(driverId);
        } catch (error) {
            console.error('Ошибка завершения рейса:', error);
            toast.error('Ошибка завершения рейса');
        }
    };

    // Отменить рейс
    const handleCancelTrip = async (tripId) => {
        if (!window.confirm('Вы уверены, что хотите отменить этот рейс?')) return;

        try {
            const token = localStorage.getItem('jwtToken');
            const trip = trips.find(t => t.id === tripId);

            await axios.put(`http://localhost:8080/api/trip/${tripId}`, {
                ...trip,
                status: 'CANCELLED'
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Рейс отменен!');
            loadDriverData(driverId);
        } catch (error) {
            console.error('Ошибка отмены рейса:', error);
            toast.error('Ошибка отмены рейса');
        }
    };

    // Просмотр деталей
    const handleViewDetails = (trip) => {
        setSelectedTrip(trip);
        // Можно открыть модальное окно или перейти на детальную страницу
        // navigate(`/driver/trip/${trip.id}`);
    };

    // Обновить данные
    const handleRefresh = () => {
        if (driverId) {
            loadDriverData(driverId);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        navigate('/');
    };

    const handleNavigateToDashboard = () => {
        navigate('/driver/dashboard');
    };

    // Статистика карточки
    const statsCards = [
        {
            label: "Всего рейсов",
            value: statistics.total,
            icon: <Truck size={20} />,
            color: "primary"
        },
        {
            label: "В процессе",
            value: statistics.inProgress,
            icon: <Clock size={20} />,
            color: "warning"
        },
        {
            label: "Завершено",
            value: statistics.completed,
            icon: <Check size={20} />,
            color: "success"
        },
        {
            label: "Запланировано",
            value: statistics.scheduled,
            icon: <Calendar size={20} />,
            color: "info"
        }
    ];

    // Если идет загрузка
    if (loading) {
        return (
            <div className="loading-container">
                <Loader size={48} className="spinning" />
                <p>Загрузка рейсов...</p>
            </div>
        );
    }

    return (
        <div className="driver-trips-page">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo">
                        <Truck size={32} />
                        <div>
                            <h2>Build<span>Trans</span></h2>
                            <p className="subtitle">Рейсы водителя</p>
                        </div>
                    </div>
                </div>

                <div className="driver-profile">
                    <div className="avatar">
                        <User size={24} />
                    </div>
                    <div className="info">
                        <h3>{driverInfo.name}</h3>
                        <p className="id">{driverInfo.id}</p>
                        <div className="status">
                            <span className="dot online"></span>
                            <span>В сети</span>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <h3>Навигация</h3>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/driverDashboard')}
                        >
                            <Home size={20} />
                            <span>На главную</span>
                        </button>
                        <button
                            className="nav-item active"
                        >
                            <Truck size={20} />
                            <span>Мои рейсы</span>
                            <span className="badge">{trips.length}</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Транспорт</h3>
                        {vehicleData ? (
                            <div className="vehicle-info-sidebar">
                                <div className="vehicle-icon">
                                    <Truck size={20} />
                                </div>
                                <div>
                                    <strong>{vehicleData.model}</strong>
                                    <small>{vehicleData.licensePlate}</small>
                                </div>
                            </div>
                        ) : (
                            <p className="no-vehicle">Транспорт не назначен</p>
                        )}
                    </div>

                    <div className="nav-section">
                        <button className="nav-item" onClick={handleRefresh}>
                            <RefreshCw size={20} />
                            <span>Обновить</span>
                        </button>
                        <button className="nav-item danger" onClick={handleLogout}>
                            <LogOut size={20} />
                            <span>Выйти</span>
                        </button>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="support-info">
                        <Bell size={16} />
                        <div>
                            <strong>Поддержка</strong>
                            <small>+7 999 911-22-33</small>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Основной контент */}
            <main className="main-content">
                {/* Верхняя панель */}
                <header className="top-bar">
                    <div className="top-bar-left">
                        <h1>Мои рейсы</h1>
                        <p>Управление и отслеживание рейсов</p>
                    </div>

                    <div className="top-bar-right">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Поиск по ID рейса..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <button className="notification-btn">
                            <Bell size={20} />
                        </button>

                        <div className="user-info">
                            <User size={18} />
                            <span>{driverInfo.name}</span>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="content-wrapper">
                    {/* Статистика */}
                    <div className="stats-grid">
                        {statsCards.map((stat, index) => (
                            <div key={index} className="stat-card">
                                <div className="stat-icon" style={{ background: `var(--${stat.color})` }}>
                                    {stat.icon}
                                </div>
                                <div className="stat-content">
                                    <h3>{stat.value}</h3>
                                    <p>{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Фильтры и управление */}
                    <div className="filters-section">
                        <div className="filter-tabs">
                            <button
                                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                                onClick={() => setFilter('all')}
                            >
                                Все ({trips.length})
                            </button>
                            <button
                                className={`filter-tab ${filter === 'SCHEDULED' ? 'active' : ''}`}
                                onClick={() => setFilter('SCHEDULED')}
                            >
                                Запланированные ({statistics.scheduled})
                            </button>
                            <button
                                className={`filter-tab ${filter === 'IN_PROGRESS' ? 'active' : ''}`}
                                onClick={() => setFilter('IN_PROGRESS')}
                            >
                                В процессе ({statistics.inProgress})
                            </button>
                            <button
                                className={`filter-tab ${filter === 'COMPLETED' ? 'active' : ''}`}
                                onClick={() => setFilter('COMPLETED')}
                            >
                                Завершенные ({statistics.completed})
                            </button>
                        </div>

                        <div className="actions">
                            <button className="btn-refresh" onClick={handleRefresh}>
                                <RefreshCw size={16} />
                                Обновить
                            </button>
                        </div>
                    </div>

                    {/* Список рейсов */}
                    <div className="trips-list">
                        {filteredTrips.length === 0 ? (
                            <div className="empty-state">
                                <Truck size={48} />
                                <h3>Рейсы не найдены</h3>
                                <p>Нет рейсов по выбранным фильтрам</p>
                            </div>
                        ) : (
                            filteredTrips.map((trip) => {
                                const status = statusConfig[trip.status] || statusConfig.SCHEDULED;

                                return (
                                    <div key={trip.id} className="trip-card">
                                        <div className="trip-header">
                                            <div className="trip-title">
                                                <h3>Рейс #{trip.id}</h3>
                                                <span className="trip-subtitle">
                                                    Заявка #{trip.requestId} • Транспорт #{trip.transportId}
                                                </span>
                                            </div>
                                            <div className="trip-status">
                                                <span
                                                    className="status-badge"
                                                    style={{
                                                        backgroundColor: status.bg,
                                                        color: status.color,
                                                        borderColor: status.color
                                                    }}
                                                >
                                                    {status.icon} {status.label}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="trip-details">
                                            <div className="detail-row">
                                                <div className="detail-item">
                                                    <Clock size={16} />
                                                    <span>Начало: {formatDate(trip.actualStartTime)}</span>
                                                </div>
                                                <div className="detail-item">
                                                    <Clock size={16} />
                                                    <span>Завершение: {formatDate(trip.actualEndTime)}</span>
                                                </div>
                                            </div>

                                            <div className="detail-row">
                                                <div className="detail-item">
                                                    <Route size={16} />
                                                    <span>Дистанция: {trip.distanceKm || '0'} км</span>
                                                </div>
                                                <div className="detail-item">
                                                    <Fuel size={16} />
                                                    <span>Топливо: {trip.fuelConsumed || '0'} л</span>
                                                </div>
                                            </div>

                                            {trip.notes && (
                                                <div className="trip-notes">
                                                    <FileText size={16} />
                                                    <p>{trip.notes}</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="trip-actions">
                                            {trip.status === 'SCHEDULED' && (
                                                <button
                                                    className="btn-start"
                                                    onClick={() => handleStartTrip(trip.id)}
                                                >
                                                    <Play size={16} />
                                                    Начать рейс
                                                </button>
                                            )}

                                            {trip.status === 'IN_PROGRESS' && (
                                                <button
                                                    className="btn-complete"
                                                    onClick={() => handleCompleteTrip(trip.id)}
                                                >
                                                    <Check size={16} />
                                                    Завершить
                                                </button>
                                            )}

                                            {(trip.status === 'SCHEDULED' || trip.status === 'IN_PROGRESS') && (
                                                <button
                                                    className="btn-cancel"
                                                    onClick={() => handleCancelTrip(trip.id)}
                                                >
                                                    <X size={16} />
                                                    Отменить
                                                </button>
                                            )}

                                            <button
                                                className="btn-details"
                                                onClick={() => handleViewDetails(trip)}
                                            >
                                                <Eye size={16} />
                                                Детали
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Информация о выбранном рейсе */}
                    {selectedTrip && (
                        <div className="selected-trip-modal">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h3>Детали рейса #{selectedTrip.id}</h3>
                                    <button onClick={() => setSelectedTrip(null)}>×</button>
                                </div>
                                <div className="modal-body">
                                    <div className="info-grid">
                                        <div className="info-item">
                                            <strong>ID заявки:</strong>
                                            <span>{selectedTrip.requestId}</span>
                                        </div>
                                        <div className="info-item">
                                            <strong>ID транспорта:</strong>
                                            <span>{selectedTrip.transportId}</span>
                                        </div>
                                        <div className="info-item">
                                            <strong>Статус:</strong>
                                            <span>{statusConfig[selectedTrip.status]?.label}</span>
                                        </div>
                                        <div className="info-item">
                                            <strong>Начало:</strong>
                                            <span>{formatDate(selectedTrip.actualStartTime)}</span>
                                        </div>
                                        <div className="info-item">
                                            <strong>Завершение:</strong>
                                            <span>{formatDate(selectedTrip.actualEndTime)}</span>
                                        </div>
                                        <div className="info-item">
                                            <strong>Дистанция:</strong>
                                            <span>{selectedTrip.distanceKm || '0'} км</span>
                                        </div>
                                        <div className="info-item">
                                            <strong>Топливо:</strong>
                                            <span>{selectedTrip.fuelConsumed || '0'} л</span>
                                        </div>
                                    </div>
                                    {selectedTrip.notes && (
                                        <div className="notes-section">
                                            <h4>Примечания:</h4>
                                            <p>{selectedTrip.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Футер */}
                    <footer className="page-footer">
                        <p>© 2024 BuildTrans Logistics. Панель водителя</p>
                        <div className="footer-info">
                            <span>Водитель: {driverInfo.name}</span>
                            <span>Транспорт: {vehicleData ? `${vehicleData.model} (${vehicleData.licensePlate})` : 'Не назначен'}</span>
                        </div>
                    </footer>
                </div>
            </main>
        </div>
    );
};

export default DriverTripsPage;