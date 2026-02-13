// DriverTransportPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    Truck,
    Fuel,
    Settings,
    Wrench,
    Battery,
    Thermometer,
    Gauge,
    Navigation,
    Clock,
    Calendar,
    CheckCircle,
    AlertCircle,
    Edit,
    Eye,
    RefreshCw,
    Download,
    FileText,
    Shield,
    Award,
    BarChart,
    Home,
    User,
    Bell,
    LogOut,
    ChevronRight,
    MapPin,
    Phone,
    MessageSquare,
    HardDrive,
    Cpu,
    Activity,
    TrendingUp,
    TrendingDown,
    AlertTriangle,
    Info,
    Filter,
    Search,
    Loader,
    Zap,
    Droplets,
    Wind,
    Car,
    BatteryCharging,
    Cog,
    Tool,
    Key,
    ShieldCheck,
    Package,
    ArrowLeft,
    ExternalLink,
    ClipboardCheck,
    FileCheck,
    CalendarDays,
    CalendarCheck,
    ShieldAlert,
    ShieldOff,
    Plus,
    Save,
    X
} from 'lucide-react';
import './css/DriverTransportPage.css';

const DriverTransportPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [transport, setTransport] = useState(null);
    const [driverId, setDriverId] = useState(null);
    const [driverInfo, setDriverInfo] = useState({});
    const [maintenanceData, setMaintenanceData] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [editForm, setEditForm] = useState({
        inspectionStartDate: '',
        inspectionEndDate: '',
        insuranceStartDate: '',
        insuranceEndDate: ''
    });
    const [stats, setStats] = useState({
        tripsCompleted: 0,
        totalDistance: 0,
        avgFuelConsumption: 0
    });

    // Конфигурация типов транспорта
    const transportTypes = {
        TRUCK: { label: 'Грузовик', icon: '🚚', color: '#3b82f6' },
        VAN: { label: 'Фургон', icon: '🚐', color: '#10b981' },
        CRANE: { label: 'Кран', icon: '🏗️', color: '#f59e0b' },
        EXCAVATOR: { label: 'Экскаватор', icon: '🦺', color: '#8b5cf6' }
    };

    // Конфигурация статусов
    const statusConfig = {
        AVAILABLE: { label: 'Доступен', color: '#10b981', bg: '#d1fae5', icon: '✅' },
        IN_TRANSIT: { label: 'В пути', color: '#f59e0b', bg: '#fef3c7', icon: '🚚' },
        REPAIR: { label: 'На ремонте', color: '#ef4444', bg: '#fee2e2', icon: '🔧' },
        MAINTENANCE: { label: 'Техобслуживание', color: '#8b5cf6', bg: '#ede9fe', icon: '🔧' }
    };

    // Конфигурация типов топлива
    const fuelTypes = {
        DIESEL: { label: 'Дизель', color: '#6b7280', icon: '⛽' },
        PETROL: { label: 'Бензин', color: '#ef4444', icon: '⛽' },
        ELECTRIC: { label: 'Электрический', color: '#10b981', icon: '⚡' }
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

        if (userId) {
            const driverId = parseInt(userId);
            setDriverId(driverId);
            setDriverInfo({
                name: decoded?.username || `Водитель ${userId}`,
                id: `DRV-${String(userId).padStart(3, '0')}`,
                email: decoded?.email || ''
            });
            loadDriverTransport(driverId);
        } else {
            toast.error('Не удалось получить данные водителя');
            navigate('/');
        }
    }, [navigate]);

    // Загрузка транспорта водителя
    const loadDriverTransport = async (driverId) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('jwtToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            // Загружаем транспорт водителя
            const response = await axios.get(`http://localhost:8080/api/transport/driver/${driverId}`, { headers });

            if (response.data && response.data.length > 0) {
                const driverTransport = response.data[0]; // Берем первый транспорт
                setTransport(driverTransport);

                // Загружаем данные по техническому обслуживанию
                await loadMaintenanceData(driverTransport.id);

                // Загружаем статистику по поездкам
                const tripsResponse = await axios.get(`http://localhost:8080/api/trip/driver/${driverId}`, { headers });
                const completedTrips = tripsResponse.data.filter(trip => trip.status === 'COMPLETED');

                setStats({
                    tripsCompleted: completedTrips.length,
                    totalDistance: completedTrips.reduce((sum, trip) => sum + (parseFloat(trip.distanceKm) || 0), 0),
                    avgFuelConsumption: completedTrips.length > 0 ?
                        completedTrips.reduce((sum, trip) => sum + (parseFloat(trip.fuelConsumed) || 0), 0) / completedTrips.length : 0
                });
            } else {
                setTransport(null);
            }

        } catch (error) {
            console.error('Ошибка загрузки транспорта:', error);
            toast.error(error.response?.data?.message || 'Ошибка загрузки транспорта');

            if (error.response?.status === 401) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    };

    // Загрузка данных по техническому обслуживанию
    const loadMaintenanceData = async (transportId) => {
        try {
            const token = localStorage.getItem('jwtToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            const response = await axios.get(
                `http://localhost:8080/api/vehicle-inspection-insurance/transport/${transportId}/latest`,
                { headers }
            );

            if (response.data) {
                setMaintenanceData(response.data);
                // Заполняем форму для редактирования
                setEditForm({
                    inspectionStartDate: formatDateForInput(response.data.inspectionStartDate),
                    inspectionEndDate: formatDateForInput(response.data.inspectionEndDate),
                    insuranceStartDate: formatDateForInput(response.data.insuranceStartDate),
                    insuranceEndDate: formatDateForInput(response.data.insuranceEndDate)
                });
            } else {
                setMaintenanceData(null);
                setEditForm({
                    inspectionStartDate: '',
                    inspectionEndDate: '',
                    insuranceStartDate: '',
                    insuranceEndDate: ''
                });
            }
        } catch (error) {
            console.error('Ошибка загрузки данных обслуживания:', error);
            setMaintenanceData(null);
        }
    };

    // Форматирование даты для input type="date"
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
    };

    // Форматирование даты для отображения
    const formatDisplayDate = (dateString) => {
        if (!dateString) return 'Не указано';
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Проверка срока действия
    const isExpired = (endDate) => {
        if (!endDate) return false;
        const today = new Date();
        const end = new Date(endDate);
        return end < today;
    };

    // Проверка срока действия (скоро истекает - менее 30 дней)
    const isExpiringSoon = (endDate) => {
        if (!endDate) return false;
        const today = new Date();
        const end = new Date(endDate);
        const diffTime = end - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays <= 30 && diffDays > 0;
    };

    // Обработчик изменения формы
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Сохранение данных обслуживания
    const handleSaveMaintenance = async () => {
        try {
            const token = localStorage.getItem('jwtToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            const maintenanceDataToSave = {
                transportId: transport.id,
                inspectionStartDate: editForm.inspectionStartDate,
                inspectionEndDate: editForm.inspectionEndDate,
                insuranceStartDate: editForm.insuranceStartDate,
                insuranceEndDate: editForm.insuranceEndDate
            };

            let response;
            if (maintenanceData && maintenanceData.id) {
                // Обновляем существующую запись
                response = await axios.put(
                    `http://localhost:8080/api/vehicle-inspection-insurance/${maintenanceData.id}`,
                    maintenanceDataToSave,
                    { headers }
                );
                toast.success('Данные обслуживания обновлены!');
            } else {
                // Создаем новую запись
                response = await axios.post(
                    'http://localhost:8080/api/vehicle-inspection-insurance',
                    maintenanceDataToSave,
                    { headers }
                );
                toast.success('Данные обслуживания созданы!');
            }

            setMaintenanceData(response.data);
            setEditMode(false);
            await loadMaintenanceData(transport.id);

        } catch (error) {
            console.error('Ошибка сохранения данных обслуживания:', error);
            toast.error(error.response?.data?.message || 'Ошибка сохранения данных');
        }
    };

    // Создать новую запись обслуживания
    const handleCreateNewMaintenance = () => {
        const today = new Date();
        const nextYear = new Date();
        nextYear.setFullYear(today.getFullYear() + 1);

        setEditForm({
            inspectionStartDate: today.toISOString().split('T')[0],
            inspectionEndDate: nextYear.toISOString().split('T')[0],
            insuranceStartDate: today.toISOString().split('T')[0],
            insuranceEndDate: nextYear.toISOString().split('T')[0]
        });

        setEditMode(true);
    };

    // Обновить данные
    const handleRefresh = () => {
        if (driverId) {
            loadDriverTransport(driverId);
        }
    };

    // Вернуться на дашборд
    const handleBackToDashboard = () => {
        navigate('/driver/dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        navigate('/');
    };

    // Форматирование чисел
    const formatNumber = (num) => {
        return new Intl.NumberFormat('ru-RU').format(num);
    };

    // Если идет загрузка
    if (loading) {
        return (
            <div className="loading-container">
                <Loader size={48} className="spinning" />
                <p>Загрузка данных транспорта...</p>
            </div>
        );
    }

    return (
        <div className="driver-transport-page">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="logo">
                        <Truck size={32} />
                        <div>
                            <h2>Build<span>Trans</span></h2>
                            <p className="subtitle">Транспорт водителя</p>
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
                        <button className="nav-item" onClick={() => navigate('/driverDashboard')}>
                            <Home size={20} />
                            <span>На главную</span>
                        </button>
                        <button className="nav-item active">
                            <Truck size={20} />
                            <span>Мой транспорт</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Действия</h3>
                        <button className="nav-item" onClick={handleRefresh}>
                            <RefreshCw size={20} />
                            <span>Обновить</span>
                        </button>
                        {transport && !editMode && (
                            <button className="nav-item" onClick={() => setEditMode(true)}>
                                <Edit size={20} />
                                <span>Редактировать обслуживание</span>
                            </button>
                        )}
                    </div>

                    <div className="nav-section">
                        <button className="nav-item danger" onClick={handleLogout}>
                            <LogOut size={20} />
                            <span>Выйти</span>
                        </button>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="support-info">
                        <Phone size={16} />
                        <div>
                            <strong>Техподдержка</strong>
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
                        <h1>Мой транспорт</h1>
                        <p>Информация о закрепленном транспорте</p>
                    </div>

                    <div className="top-bar-right">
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
                    {transport ? (
                        <>
                            {/* Основная информация о транспорте */}
                            <div className="transport-card">
                                <div className="transport-header">
                                    <div className="transport-title">
                                        <div className="transport-icon">
                                            <Truck size={32} />
                                        </div>
                                        <div>
                                            <h2>{transport.model}</h2>
                                            <div className="transport-meta">
                                                <span className="license-plate">{transport.licensePlate}</span>
                                                <span className="transport-type">
                                                    {transportTypes[transport.type]?.icon} {transportTypes[transport.type]?.label}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="transport-status">
                                        <span
                                            className="status-badge"
                                            style={{
                                                backgroundColor: statusConfig[transport.status]?.bg,
                                                color: statusConfig[transport.status]?.color,
                                                borderColor: statusConfig[transport.status]?.color
                                            }}
                                        >
                                            {statusConfig[transport.status]?.icon} {statusConfig[transport.status]?.label}
                                        </span>
                                    </div>
                                </div>

                                <div className="transport-details-grid">
                                    <div className="detail-card">
                                        <div className="detail-icon">
                                            <Fuel size={20} />
                                        </div>
                                        <div className="detail-content">
                                            <h4>Топливо</h4>
                                            <p className="detail-value">
                                                {fuelTypes[transport.fuelType]?.icon} {fuelTypes[transport.fuelType]?.label}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="detail-card">
                                        <div className="detail-icon">
                                            <Package size={20} />
                                        </div>
                                        <div className="detail-content">
                                            <h4>Грузоподъемность</h4>
                                            <p className="detail-value">{transport.capacity} тонн</p>
                                        </div>
                                    </div>

                                    <div className="detail-card">
                                        <div className="detail-icon">
                                            <Calendar size={20} />
                                        </div>
                                        <div className="detail-content">
                                            <h4>Год выпуска</h4>
                                            <p className="detail-value">{transport.year || 'Не указан'}</p>
                                        </div>
                                    </div>

                                    <div className="detail-card">
                                        <div className="detail-icon">
                                            <Key size={20} />
                                        </div>
                                        <div className="detail-content">
                                            <h4>ID транспорта</h4>
                                            <p className="detail-value">#{transport.id}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Техническое обслуживание */}
                            <div className="maintenance-section">
                                <div className="section-header">
                                    <h3>
                                        <ClipboardCheck size={24} />
                                        Техническое обслуживание и страхование
                                    </h3>
                                    <div className="section-actions">
                                        {!editMode ? (
                                            <>
                                                {maintenanceData ? (
                                                    <button className="btn-edit" onClick={() => setEditMode(true)}>
                                                        <Edit size={16} />
                                                        Редактировать
                                                    </button>
                                                ) : (
                                                    <button className="btn-create" onClick={handleCreateNewMaintenance}>
                                                        <Plus size={16} />
                                                        Добавить данные
                                                    </button>
                                                )}
                                            </>
                                        ) : (
                                            <div className="edit-actions">
                                                <button className="btn-delete" onClick={() => {
                                                    setEditMode(false);
                                                    if (maintenanceData) {
                                                        setEditForm({
                                                            inspectionStartDate: formatDateForInput(maintenanceData.inspectionStartDate),
                                                            inspectionEndDate: formatDateForInput(maintenanceData.inspectionEndDate),
                                                            insuranceStartDate: formatDateForInput(maintenanceData.insuranceStartDate),
                                                            insuranceEndDate: formatDateForInput(maintenanceData.insuranceEndDate)
                                                        });
                                                    }
                                                }}>
                                                    <X size={16} />
                                                    Отмена
                                                </button>
                                                <button  className="btn-edit" onClick={handleSaveMaintenance}>
                                                    <Save size={16} />
                                                    Сохранить
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {editMode ? (
                                    <div className="maintenance-form">
                                        <div className="form-grid">
                                            <div className="form-group">
                                                <label htmlFor="inspectionStartDate">
                                                    <CalendarDays size={16} />
                                                    Начало техосмотра
                                                </label>
                                                <input
                                                    type="date"
                                                    id="inspectionStartDate"
                                                    name="inspectionStartDate"
                                                    value={editForm.inspectionStartDate}
                                                    onChange={handleFormChange}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="inspectionEndDate">
                                                    <CalendarCheck size={16} />
                                                    Конец техосмотра
                                                </label>
                                                <input
                                                    type="date"
                                                    id="inspectionEndDate"
                                                    name="inspectionEndDate"
                                                    value={editForm.inspectionEndDate}
                                                    onChange={handleFormChange}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="insuranceStartDate">
                                                    <Shield size={16} />
                                                    Начало страховки
                                                </label>
                                                <input
                                                    type="date"
                                                    id="insuranceStartDate"
                                                    name="insuranceStartDate"
                                                    value={editForm.insuranceStartDate}
                                                    onChange={handleFormChange}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="insuranceEndDate">
                                                    <ShieldCheck size={16} />
                                                    Конец страховки
                                                </label>
                                                <input
                                                    type="date"
                                                    id="insuranceEndDate"
                                                    name="insuranceEndDate"
                                                    value={editForm.insuranceEndDate}
                                                    onChange={handleFormChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : maintenanceData ? (
                                    <div className="maintenance-grid">
                                        <div className="maintenance-card">
                                            <div className="maintenance-header">
                                                <CalendarDays size={24} />
                                                <h4>Техосмотр</h4>
                                            </div>
                                            <div className="maintenance-content">
                                                <div className="maintenance-item">
                                                    <span>Начало:</span>
                                                    <strong>{formatDisplayDate(maintenanceData.inspectionStartDate)}</strong>
                                                </div>
                                                <div className="maintenance-item">
                                                    <span>Окончание:</span>
                                                    <strong className={
                                                        isExpired(maintenanceData.inspectionEndDate) ? 'expired' :
                                                            isExpiringSoon(maintenanceData.inspectionEndDate) ? 'expiring' : 'valid'
                                                    }>
                                                        {formatDisplayDate(maintenanceData.inspectionEndDate)}
                                                    </strong>
                                                </div>
                                                <div className="maintenance-status">
                                                    {isExpired(maintenanceData.inspectionEndDate) ? (
                                                        <span className="status-badge expired">
                                                            <AlertTriangle size={14} />
                                                            Просрочен
                                                        </span>
                                                    ) : isExpiringSoon(maintenanceData.inspectionEndDate) ? (
                                                        <span className="status-badge expiring">
                                                            <AlertCircle size={14} />
                                                            Скоро истекает
                                                        </span>
                                                    ) : (
                                                        <span className="status-badge valid">
                                                            <CheckCircle size={14} />
                                                            Действителен
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="maintenance-card">
                                            <div className="maintenance-header">
                                                <Shield size={24} />
                                                <h4>Страхование</h4>
                                            </div>
                                            <div className="maintenance-content">
                                                <div className="maintenance-item">
                                                    <span>Начало:</span>
                                                    <strong>{formatDisplayDate(maintenanceData.insuranceStartDate)}</strong>
                                                </div>
                                                <div className="maintenance-item">
                                                    <span>Окончание:</span>
                                                    <strong className={
                                                        isExpired(maintenanceData.insuranceEndDate) ? 'expired' :
                                                            isExpiringSoon(maintenanceData.insuranceEndDate) ? 'expiring' : 'valid'
                                                    }>
                                                        {formatDisplayDate(maintenanceData.insuranceEndDate)}
                                                    </strong>
                                                </div>
                                                <div className="maintenance-status">
                                                    {isExpired(maintenanceData.insuranceEndDate) ? (
                                                        <span className="status-badge expired">
                                                            <AlertTriangle size={14} />
                                                            Просрочен
                                                        </span>
                                                    ) : isExpiringSoon(maintenanceData.insuranceEndDate) ? (
                                                        <span className="status-badge expiring">
                                                            <AlertCircle size={14} />
                                                            Скоро истекает
                                                        </span>
                                                    ) : (
                                                        <span className="status-badge valid">
                                                            <CheckCircle size={14} />
                                                            Действителен
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="no-maintenance">
                                        <div className="no-maintenance-content">
                                            <ClipboardCheck size={48} />
                                            <h4>Данные обслуживания не заполнены</h4>
                                            <p>Добавьте информацию о техосмотре и страховке</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Статистика */}
                            <div className="stats-section">
                                <h3>Статистика использования</h3>
                                <div className="stats-grid">
                                    <div className="stat-card">
                                        <div className="stat-icon" style={{ background: '#3b82f6' }}>
                                            <Package size={20} />
                                        </div>
                                        <div className="stat-content">
                                            <h4>{stats.tripsCompleted}</h4>
                                            <p>Выполнено рейсов</p>
                                        </div>
                                    </div>

                                    <div className="stat-card">
                                        <div className="stat-icon" style={{ background: '#10b981' }}>
                                            <Navigation size={20} />
                                        </div>
                                        <div className="stat-content">
                                            <h4>{formatNumber(stats.totalDistance)} км</h4>
                                            <p>Общий пробег</p>
                                        </div>
                                    </div>

                                    <div className="stat-card">
                                        <div className="stat-icon" style={{ background: '#f59e0b' }}>
                                            <Fuel size={20} />
                                        </div>
                                        <div className="stat-content">
                                            <h4>{stats.avgFuelConsumption.toFixed(1)} л</h4>
                                            <p>Средний расход</p>
                                        </div>
                                    </div>

                                    <div className="stat-card">
                                        <div className="stat-icon" style={{ background: '#8b5cf6' }}>
                                            <Activity size={20} />
                                        </div>
                                        <div className="stat-content">
                                            <h4>88%</h4>
                                            <p>Эффективность</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Дополнительная информация */}
                            {transport.notes && (
                                <div className="notes-section">
                                    <h3>Примечания</h3>
                                    <div className="notes-content">
                                        <FileText size={20} />
                                        <p>{transport.notes}</p>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="no-transport">
                            <div className="no-transport-content">
                                <Truck size={64} />
                                <h3>Транспорт не назначен</h3>
                                <p>Обратитесь к диспетчеру для назначения транспорта</p>
                                <button className="btn-primary" onClick={handleRefresh}>
                                    <RefreshCw size={18} />
                                    Проверить обновления
                                </button>
                                <button className="btn-secondary" onClick={() => navigate('/driver/support')}>
                                    <MessageSquare size={18} />
                                    Связаться с диспетчером
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Футер */}
                    <footer className="page-footer">
                        <p>© 2024 BuildTrans Logistics • Водительский портал</p>
                        <div className="footer-info">
                            <span>Водитель: {driverInfo.name}</span>
                            <span>ID: {driverInfo.id}</span>
                        </div>
                    </footer>
                </div>
            </main>
        </div>
    );
};

export default DriverTransportPage;