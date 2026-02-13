import { useState, useEffect } from "react";
import axios from "axios";
import {
    Truck,
    Filter,
    Plus,
    Edit,
    Trash2,
    Eye,
    Search,
    Download,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    XCircle,
    Shield,
    Home as HomeIcon,
    Users,
    User,
    MapPin,
    Settings,
    Database,
    FileText,
    LogOut,
    ChevronRight,
    ChevronLeft,
    BarChart,
    Package,
    Clock,
    Wrench,
    Fuel,
    Calendar,
    Hash,
    Loader2
} from "lucide-react";
import "./css/TransportManagement.css";
import {useNavigate} from "react-router-dom";

function TransportManagement() {
    const navigate = useNavigate();
    const handleNavigation = (path) => {
        navigate(path);
    };
    const [drivers, setDrivers] = useState([]); // Добавляем состояние для водителей
    const [loadingDrivers, setLoadingDrivers] = useState(false);
    const [transports, setTransports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    // Состояния для модального окна
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState("create"); // "create" или "edit"
    const [currentTransport, setCurrentTransport] = useState(null);

    // Состояния для формы
    const [formData, setFormData] = useState({
        licensePlate: "",
        model: "",
        type: "TRUCK",
        capacity: "",
        status: "AVAILABLE",
        year: "",
        fuelType: "DIESEL",
        driverId: "",
        notes: ""
    });

    // Типы транспорта
    const transportTypes = [
        { value: "TRUCK", label: "Грузовик" },
        { value: "VAN", label: "Фургон" },
        { value: "CRANE", label: "Кран" },
        { value: "EXCAVATOR", label: "Экскаватор" }
    ];

    // Статусы транспорта
    const transportStatuses = [
        { value: "AVAILABLE", label: "Доступен", color: "success" },
        { value: "IN_TRANSIT", label: "В пути", color: "warning" },
        { value: "REPAIR", label: "В ремонте", color: "error" }
    ];

    // Типы топлива
    const fuelTypes = [
        { value: "DIESEL", label: "Дизель" },
        { value: "PETROL", label: "Бензин" },
        { value: "ELECTRIC", label: "Электрический" }
    ];

    // Загрузка транспорта из API
    const fetchTransports = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.get("http://localhost:8080/api/transport");
            setTransports(response.data);
        } catch (err) {
            setError(err.message);
            console.error("Ошибка загрузки транспорта:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransports();
    }, []);

    // Обработчики поиска и фильтров
    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const fetchDrivers = async () => {
        try {
            setLoadingDrivers(true);

            const response = await axios.get(
                "http://localhost:8080/admin/clients/drivers"
            );

            const formattedDrivers = response.data.map(user => ({
                id: user.id,
                name: `${user.username || ""}`.trim(),
                phone: user.phone || "не указан"
            }));

            setDrivers(formattedDrivers);
        } catch (err) {
            console.error("Ошибка загрузки водителей:", err);
        } finally {
            setLoadingDrivers(false);
        }
    };


    useEffect(() => {
        fetchTransports();
        fetchDrivers(); // Загружаем водителей при загрузке компонента
    }, []);

    const handleFilterTypeChange = (e) => {
        setFilterType(e.target.value);
    };

    const handleFilterStatusChange = (e) => {
        setFilterStatus(e.target.value);
    };

    // Фильтрация транспорта
    const filteredTransports = transports.filter(transport => {
        // Поиск по номеру, модели, типу
        const searchMatch = searchTerm === "" ||
            transport.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            transport.model?.toLowerCase().includes(searchTerm.toLowerCase());

        // Фильтр по типу
        const typeMatch = filterType === "all" || transport.type === filterType;

        // Фильтр по статусу
        const statusMatch = filterStatus === "all" || transport.status === filterStatus;

        return searchMatch && typeMatch && statusMatch;
    });

    // Открытие модального окна для создания
    const handleCreate = () => {
        setFormData({
            licensePlate: "",
            model: "",
            type: "TRUCK",
            capacity: "",
            status: "AVAILABLE",
            year: new Date().getFullYear().toString(),
            fuelType: "DIESEL",
            driverId: "",
            notes: ""
        });
        setModalType("create");
        setShowModal(true);
    };

    // Открытие модального окна для редактирования
    const handleEdit = (transport) => {
        setCurrentTransport(transport);
        setFormData({
            licensePlate: transport.licensePlate || "",
            model: transport.model || "",
            type: transport.type || "TRUCK",
            capacity: transport.capacity?.toString() || "",
            status: transport.status || "AVAILABLE",
            year: transport.year?.toString() || new Date().getFullYear().toString(),
            fuelType: transport.fuelType || "DIESEL",
            driverId: transport.driverId?.toString() || "",
            notes: transport.notes || ""
        });
        setModalType("edit");
        setShowModal(true);
    };

    // Обработчик изменения формы
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Отправка формы
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Преобразуем capacity в число
            const transportData = {
                ...formData,
                capacity: formData.capacity ? parseFloat(formData.capacity) : 0,
                year: formData.year ? parseInt(formData.year) : null,
                driverId: formData.driverId ? parseInt(formData.driverId) : null
            };

            if (modalType === "create") {
                // Создание нового транспорта
                await axios.post("http://localhost:8080/api/transport", transportData);
                alert("Транспорт успешно добавлен!");
            } else {
                // Обновление существующего транспорта
                await axios.put(`http://localhost:8080/api/transport/${currentTransport.id}`, transportData);
                alert("Транспорт успешно обновлен!");
            }

            // Закрываем модальное окно и обновляем список
            setShowModal(false);
            fetchTransports();

        } catch (err) {
            console.error("Ошибка сохранения транспорта:", err);
            alert(`Ошибка: ${err.response?.data?.message || err.message}`);
        }
    };

    // Удаление транспорта
    const handleDelete = async (id) => {
        if (window.confirm("Вы уверены, что хотите удалить этот транспорт?")) {
            try {
                await axios.delete(`http://localhost:8080/api/transport/${id}`);
                alert("Транспорт успешно удален!");
                fetchTransports();
            } catch (err) {
                console.error("Ошибка удаления транспорта:", err);
                alert(`Ошибка: ${err.response?.data?.message || err.message}`);
            }
        }
    };

    // Получение иконки по типу транспорта
    const getTransportIcon = (type) => {
        switch(type) {
            case "TRUCK": return <Truck size={20} />;
            case "VAN": return <Truck size={20} />;
            case "CRANE": return <Wrench size={20} />;
            case "EXCAVATOR": return <Wrench size={20} />;
            default: return <Truck size={20} />;
        }
    };

    // Получение цвета статуса
    const getStatusColor = (status) => {
        const statusObj = transportStatuses.find(s => s.value === status);
        return statusObj ? statusObj.color : "default";
    };

    // Получение текста статуса
    const getStatusText = (status) => {
        const statusObj = transportStatuses.find(s => s.value === status);
        return statusObj ? statusObj.label : status;
    };

    // Получение текста типа
    const getTypeText = (type) => {
        const typeObj = transportTypes.find(t => t.value === type);
        return typeObj ? typeObj.label : type;
    };

    // Получение текста типа топлива
    const getFuelText = (fuelType) => {
        const fuelObj = fuelTypes.find(f => f.value === fuelType);
        return fuelObj ? fuelObj.label : fuelType;
    };

    // Статистика
    const transportStats = {
        total: transports.length,
        available: transports.filter(t => t.status === "AVAILABLE").length,
        inTransit: transports.filter(t => t.status === "IN_TRANSIT").length,
        inRepair: transports.filter(t => t.status === "REPAIR").length
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('adminToken');
        window.location.href = '/';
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
                            className="nav-item"
                            onClick={() => handleNavigation('/adminDashboard')}
                        >
                            <HomeIcon size={20} />
                            <span>Обзор системы</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/admin/analytics'}
                        >
                            <BarChart size={20} />
                            <span>Аналитика</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => handleNavigation('/RequestsPage')}
                        >
                            <Package size={20} />
                            <span>Все заявки</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Управление</h3>
                        <button
                            className="nav-item"
                            onClick={() => handleNavigation('/usersManagement')}
                        >
                            <Users size={20} />
                            <span>Пользователи</span>
                        </button>
                        <button
                            className="nav-item active"
                        >
                            <Truck size={20} />
                            <span>Транспорт</span>
                            <span className="badge">{transportStats.total}</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/admin/dispatch'}
                        >
                            <MapPin size={20} />
                            <span>Диспетчеризация</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Система</h3>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/admin/settings'}
                        >
                            <Settings size={20} />
                            <span>Настройки</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/admin/security'}
                        >
                            <Shield size={20} />
                            <span>Безопасность</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/admin/reports'}
                        >
                            <FileText size={20} />
                            <span>Отчеты</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/admin/logs'}
                        >
                            <Database size={20} />
                            <span>Логи системы</span>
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
                        <Shield size={14} />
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
                {/* Верхняя панель */}
                <header className="admin-top-bar">
                    <div className="admin-top-bar-left">
                        <h1>Управление транспортом</h1>
                        <div className="breadcrumbs">
                            <span>Панель управления</span>
                            <ChevronRight size={14} />
                            <span className="active">Транспорт</span>
                        </div>
                    </div>

                    <div className="admin-top-bar-right">
                        <div className="search-bar">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Поиск по номеру или модели..."
                                value={searchTerm}
                                onChange={handleSearch}
                            />
                        </div>

                        <button className="notification-btn">
                            <AlertCircle size={20} />
                            <span className="notification-badge">2</span>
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
                <div className="transport-management">
                    {/* Заголовок и управление */}
                    <div className="management-header">
                        <div className="header-left">
                            <h1>Управление транспортом</h1>
                            <p>Всего единиц техники: {transportStats.total} • Доступно: {transportStats.available}</p>
                        </div>
                        <div className="header-right">
                            <button className="btn-primary" onClick={handleCreate}>
                                <Plus size={18} />
                                Добавить транспорт
                            </button>
                            <button className="btn-secondary" onClick={fetchTransports}>
                                <RefreshCw size={18} />
                                Обновить
                            </button>
                        </div>
                    </div>

                    {/* Статистика */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon primary">
                                <Truck size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{transportStats.total}</div>
                                <div className="stat-label">Всего транспорта</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon success">
                                <CheckCircle size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{transportStats.available}</div>
                                <div className="stat-label">Доступно</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon warning">
                                <Clock size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{transportStats.inTransit}</div>
                                <div className="stat-label">В пути</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon error">
                                <Wrench size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{transportStats.inRepair}</div>
                                <div className="stat-label">В ремонте</div>
                            </div>
                        </div>
                    </div>

                    {/* Панель фильтров */}
                    <div className="control-panel">
                        <div className="search-filters">
                            <div className="search-box">
                                <Search size={20} />
                                <input
                                    type="text"
                                    placeholder="Поиск по номеру, модели..."
                                    value={searchTerm}
                                    onChange={handleSearch}
                                />
                            </div>

                            <div className="filter-group">
                                <Filter size={18} />
                                <select
                                    className="filter-select"
                                    value={filterType}
                                    onChange={handleFilterTypeChange}
                                >
                                    <option value="all">Все типы</option>
                                    {transportTypes.map(type => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="filter-group">
                                <AlertCircle size={18} />
                                <select
                                    className="filter-select"
                                    value={filterStatus}
                                    onChange={handleFilterStatusChange}
                                >
                                    <option value="all">Все статусы</option>
                                    {transportStatuses.map(status => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Индикатор загрузки/ошибки */}
                    {loading && (
                        <div className="loading-indicator">
                            <Loader2 size={24} className="spinning" />
                            <span>Загрузка транспорта...</span>
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            <AlertCircle size={24} />
                            <div>
                                <strong>Ошибка загрузки данных</strong>
                                <p>{error}</p>
                            </div>
                            <button onClick={fetchTransports} className="btn-outline">
                                Повторить
                            </button>
                        </div>
                    )}

                    {/* Таблица транспорта */}
                    {!loading && !error && (
                        <div className="transport-table-container">
                            <table className="transport-table">
                                <thead>
                                <tr>
                                    <th>№</th>
                                    <th>Транспорт</th>
                                    <th>Тип</th>
                                    <th>Характеристики</th>
                                    <th>Статус</th>
                                    <th>Водитель</th>
                                    <th>Действия</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filteredTransports.length > 0 ? (
                                    filteredTransports.map((transport, index) => (
                                        <tr key={transport.id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                <div className="transport-info">
                                                    <div className="transport-icon">
                                                        {getTransportIcon(transport.type)}
                                                    </div>
                                                    <div className="transport-details">
                                                        <strong>{transport.licensePlate}</strong>
                                                        <small>{transport.model}</small>
                                                        {transport.year && (
                                                            <div className="transport-year">
                                                                <Calendar size={12} />
                                                                <span>{transport.year} год</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                    <span className="type-badge">
                                                        {getTypeText(transport.type)}
                                                    </span>
                                            </td>
                                            <td>
                                                <div className="transport-specs">
                                                    <div className="spec-item">
                                                        <Hash size={12} />
                                                        <span>Вместимость: {transport.capacity} т</span>
                                                    </div>
                                                    <div className="spec-item">
                                                        <Fuel size={12} />
                                                        <span>{getFuelText(transport.fuelType)}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                    <span className={`status-badge ${getStatusColor(transport.status)}`}>
                                                        {getStatusText(transport.status)}
                                                    </span>
                                            </td>
                                            <td>
                                                {transport.driverId ? (
                                                    <div className="driver-cell">
                                                        <User size={14} />
                                                        <span>ID: {transport.driverId}</span>
                                                    </div>
                                                ) : (
                                                    <span className="no-driver">Не назначен</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        className="action-btn view"
                                                        onClick={() => alert(`Просмотр транспорта: ${transport.id}`)}
                                                        title="Просмотр"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        className="action-btn edit"
                                                        onClick={() => handleEdit(transport)}
                                                        title="Редактировать"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        className="action-btn delete"
                                                        onClick={() => handleDelete(transport.id)}
                                                        title="Удалить"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="no-results">
                                            <div className="no-results-content">
                                                <Truck size={48} />
                                                <h3>Транспорт не найден</h3>
                                                <p>Попробуйте изменить параметры поиска</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* Модальное окно для создания/редактирования транспорта */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{modalType === "create" ? "Добавить новый транспорт" : "Редактировать транспорт"}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                &times;
                            </button>
                        </div>

                        <div className="modal-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Гос. номер *</label>
                                        <input
                                            type="text"
                                            name="licensePlate"
                                            value={formData.licensePlate}
                                            onChange={handleFormChange}
                                            placeholder="А123ВС77"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Модель *</label>
                                        <input
                                            type="text"
                                            name="model"
                                            value={formData.model}
                                            onChange={handleFormChange}
                                            placeholder="КАМАЗ-65115"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Тип транспорта *</label>
                                        <select
                                            name="type"
                                            value={formData.type}
                                            onChange={handleFormChange}
                                            required
                                        >
                                            {transportTypes.map(type => (
                                                <option key={type.value} value={type.value}>
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Грузоподъемность (т) *</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            name="capacity"
                                            value={formData.capacity}
                                            onChange={handleFormChange}
                                            placeholder="10.5"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Статус *</label>
                                        <select
                                            name="status"
                                            value={formData.status}
                                            onChange={handleFormChange}
                                            required
                                        >
                                            {transportStatuses.map(status => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Год выпуска</label>
                                        <input
                                            type="number"
                                            name="year"
                                            value={formData.year}
                                            onChange={handleFormChange}
                                            placeholder="2020"
                                            min="2000"
                                            max={new Date().getFullYear()}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Тип топлива</label>
                                        <select
                                            name="fuelType"
                                            value={formData.fuelType}
                                            onChange={handleFormChange}
                                        >
                                            {fuelTypes.map(fuel => (
                                                <option key={fuel.value} value={fuel.value}>
                                                    {fuel.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Водитель</label>
                                        <select
                                            name="driverId"
                                            value={formData.driverId || ""}
                                            onChange={handleFormChange}
                                            disabled={loadingDrivers}
                                        >
                                            <option value="">Не назначен</option>
                                            {drivers.map(driver => (
                                                <option key={driver.id} value={driver.id}>
                                                    {driver.name} (Тел: {driver.phone || 'нет'})
                                                </option>
                                            ))}
                                        </select>
                                        {loadingDrivers && (
                                            <small className="form-hint">Загрузка списка водителей...</small>
                                        )}
                                        {!loadingDrivers && drivers.length === 0 && (
                                            <small className="form-hint warning">
                                                Нет водителей в системе. Сначала создайте водителей.
                                            </small>
                                        )}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Примечания</label>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleFormChange}
                                        placeholder="Дополнительная информация о транспорте..."
                                        rows="3"
                                    />
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                                        Отмена
                                    </button>
                                    <button type="submit" className="btn-primary">
                                        {modalType === "create" ? "Добавить" : "Сохранить"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TransportManagement;