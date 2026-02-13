// CreateTransportRequestPage.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    Truck,
    Package,
    Clock,
    MapPin,
    Calendar,
    DollarSign,
    FileText,
    Plus,
    Edit,
    Trash2,
    Copy,
    RefreshCw,
    ChevronRight,
    Home,
    Bell,
    Search,
    User,
    Download,
    Settings,
    LogOut,
    ArrowLeftRight,
    Scale,
    Info,
    HelpCircle
} from 'lucide-react';
import './css/CreateTransportRequestPage.css';
import {useNavigate} from "react-router-dom";

const CreateTransportRequestPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [myRequests, setMyRequests] = useState([]);
    const [editMode, setEditMode] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState('new');
    const [notifications, setNotifications] = useState(2);
    const [userData, setUserData] = useState(null);
    const [userName, setUserName] = useState('');
    const [companyName, setCompanyName] = useState('');


    // Функция для декодирования JWT токена
    const decodeJWT = (token) => {
        try {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
                const payload = JSON.parse(atob(tokenParts[1]));
                console.log("Декодированные данные токена:", payload);
                return payload;
            }
        } catch (error) {
            console.error("Ошибка декодирования JWT:", error);
        }
        return null;
    };

    // Загрузка данных пользователя
    useEffect(() => {
        const loadUserData = () => {
            const token = localStorage.getItem('jwtToken');

            if (!token) {
                console.log("Токен не найден! Перенаправление на вход...");
                navigate('/');
                return;
            }

            const decodedData = decodeJWT(token);

            if (decodedData) {
                console.log("Данные пользователя из токена:", decodedData);
                setUserData(decodedData);

                // Устанавливаем имя пользователя
                if (decodedData.username) {
                    setUserName(decodedData.username);
                } else if (decodedData.sub) {
                    setUserName(decodedData.sub);
                } else if (decodedData.email) {
                    setUserName(decodedData.email.split('@')[0]);
                }

                // Важно: Получаем ID пользователя
                // Ищем ID в разных возможных полях
                const userId = decodedData.id ||
                    decodedData.userId ||
                    decodedData.sub ||
                    decodedData.user_id;

                if (userId) {
                    console.log("Найден ID пользователя:", userId);
                    localStorage.setItem('userId', userId);
                    setFormData(prev => ({
                        ...prev,
                        clientId: parseInt(userId)
                    }));
                } else {
                    console.error("ID пользователя не найден в токене!");
                    console.log("Все поля токена:", Object.keys(decodedData));
                }
            }
        };

        loadUserData();
    }, [navigate]);

    // Получаем clientId из токена или localStorage
    const getClientId = () => {
        // Сначала пробуем получить из state
        if (userData) {
            const userId = userData.id || userData.userId || userData.sub || userData.user_id;
            if (userId) {
                console.log("ClientId из userData:", userId);
                return parseInt(userId);
            }
        }

        // Потом из localStorage
        const savedUserId = localStorage.getItem('userId');
        if (savedUserId) {
            console.log("ClientId из localStorage:", savedUserId);
            return parseInt(savedUserId);
        }

        return null;
    };

    const clientId = getClientId();

    // Форма с учетом вашей модели
    const [formData, setFormData] = useState({
        requestNumber: generateRequestNumber(),
        clientId: clientId,
        title: '',
        description: '',
        cargoType: 'GENERAL',
        cargoWeight: '',
        pickupAddress: '',
        deliveryAddress: '',
        pickupDate: '',
        pickupTime: '',
        deliveryDate: '',
        deliveryTime: '',
        budget: '',
        status: 'PENDING'
    });

    // Обновляем clientId в форме при его изменении
    useEffect(() => {
        if (clientId) {
            setFormData(prev => ({
                ...prev,
                clientId: clientId
            }));
        }
    }, [clientId]);

    // Генерация номера заявки
    function generateRequestNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(1000 + Math.random() * 9000);
        return `TR-${year}${month}${day}-${random}`;
    }

    // Типы груза
    const cargoTypes = [
        { value: 'GENERAL', label: 'Общий груз', icon: '📦' },
        { value: 'FURNITURE', label: 'Мебель', icon: '🛋️' },
        { value: 'ELECTRONICS', label: 'Электроника', icon: '💻' },
        { value: 'FOOD', label: 'Продукты питания', icon: '🍎' },
        { value: 'MACHINERY', label: 'Оборудование', icon: '⚙️' },
        { value: 'CONSTRUCTION', label: 'Строительные материалы', icon: '🧱' },
        { value: 'CHEMICALS', label: 'Химикаты', icon: '🧪' },
        { value: 'TEMPERATURE_CONTROLLED', label: 'Температурный режим', icon: '🌡️' },
        { value: 'PERISHABLE', label: 'Скоропортящийся', icon: '⏳' },
        { value: 'OTHER', label: 'Другое', icon: '📦' }
    ];

    // Статусы заявок
    const statuses = [
        { value: 'PENDING', label: 'Ожидает', color: '#f59e0b', bg: '#fef3c7', icon: '⏳' },
        { value: 'APPROVED', label: 'Подтверждена', color: '#10b981', bg: '#d1fae5', icon: '✅' },
        { value: 'ASSIGNED', label: 'Назначена', color: '#3b82f6', bg: '#dbeafe', icon: '👤' },
        { value: 'IN_PROGRESS', label: 'В процессе', color: '#8b5cf6', bg: '#ede9fe', icon: '🚚' },
        { value: 'COMPLETED', label: 'Завершена', color: '#10b981', bg: '#d1fae5', icon: '🏁' },
        { value: 'CANCELLED', label: 'Отменена', color: '#ef4444', bg: '#fee2e2', icon: '❌' }
    ];

    // Загрузка моих заявок
    useEffect(() => {
        if (clientId) {
            fetchMyRequests();
        }
    }, [clientId]);

    const fetchMyRequests = async () => {
        const currentClientId = getClientId();

        if (!currentClientId) {
            console.error("Client ID не найден");
            toast.error('Ошибка: ID пользователя не найден. Пожалуйста, войдите снова.');
            return;
        }

        console.log(`Загрузка заявок для клиента ID: ${currentClientId}`);

        try {
            setLoading(true);
            const token = localStorage.getItem('jwtToken');

            if (!token) {
                toast.error('Токен не найден. Пожалуйста, войдите снова.');
                navigate('/');
                return;
            }

            // ИСПОЛЬЗУЕМ НОВЫЙ ЭНДПОИНТ
            const response = await axios.get(`http://localhost:8080/api/transport-request/client/${currentClientId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log("Заявки клиента:", response.data);
            setMyRequests(response.data);

        } catch (error) {
            console.error('Ошибка загрузки заявок:', error);

            const errorMessage = error.response?.data?.message ||
                error.response?.data ||
                'Ошибка загрузки заявок';

            toast.error(`Ошибка: ${errorMessage}`);

            // Если это ошибка аутентификации, перенаправляем на вход
            if (error.response?.status === 401 || error.response?.status === 403) {
                toast.error('Сессия истекла. Пожалуйста, войдите снова.');
                localStorage.removeItem('jwtToken');
                localStorage.removeItem('userId');
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    };

    // Альтернативный метод: загрузить все заявки и отфильтровать
    const fetchAllRequestsAndFilter = async (token) => {
        try {
            const response = await axios.get('http://localhost:8080/api/transport-request', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // Фильтруем по clientId
            const myRequests = response.data.filter(request =>
                String(request.clientId) === String(clientId)
            );

            setMyRequests(myRequests);
            console.log("Отфильтрованные заявки:", myRequests);

        } catch (error) {
            console.error('Ошибка загрузки всех заявок:', error);
            throw error;
        }
    };

    // Обработчики формы
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Проверка clientId
        if (!clientId) {
            toast.error('Ошибка: ID клиента не найден. Пожалуйста, войдите снова.');
            return;
        }

        // Валидация
        if (!formData.title || !formData.pickupAddress || !formData.deliveryAddress) {
            toast.error('Пожалуйста, заполните обязательные поля');
            return;
        }

        if (!formData.cargoWeight || parseFloat(formData.cargoWeight) <= 0) {
            toast.error('Пожалуйста, укажите корректный вес груза');
            return;
        }

        // Подготовка данных для отправки
        const requestData = {
            ...formData,
            clientId: parseInt(clientId),
            cargoWeight: parseFloat(formData.cargoWeight),
            budget: calculateEstimatedCost(),
            pickupDate: combineDateTime(formData.pickupDate, formData.pickupTime),
            deliveryDate: combineDateTime(formData.deliveryDate, formData.deliveryTime),
            status: 'PENDING'
        };

        setSubmitting(true);

        try {
            const token = localStorage.getItem('jwtToken');

            if (!token) {
                toast.error('Токен не найден. Пожалуйста, войдите снова.');
                navigate('/');
                return;
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            if (editMode && editingId) {
                // Редактирование существующей заявки
                const response = await axios.put(
                    `http://localhost:8080/api/transport-request/${editingId}`,
                    requestData,
                    config
                );

                toast.success('Заявка успешно обновлена!');
                setMyRequests(prev => prev.map(req =>
                    req.id === editingId ? response.data : req
                ));
            } else {
                // Создание новой заявки
                const response = await axios.post(
                    'http://localhost:8080/api/transport-request',
                    requestData,
                    config
                );

                toast.success('Заявка успешно создана!');
                setMyRequests(prev => [response.data, ...prev]);
            }

            // Сброс формы
            resetForm();
            setActiveTab('list');

        } catch (error) {
            console.error('Ошибка сохранения заявки:', error);

            const errorMessage = error.response?.data?.message ||
                error.response?.data ||
                'Ошибка сохранения заявки';

            toast.error(`Ошибка: ${errorMessage}`);

            // Если это ошибка аутентификации, перенаправляем на вход
            if (error.response?.status === 401 || error.response?.status === 403) {
                toast.error('Сессия истекла. Пожалуйста, войдите снова.');
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const combineDateTime = (date, time) => {
        if (!date || !time) return null;
        return `${date}T${time}:00`;
    };

    const resetForm = () => {
        setFormData({
            requestNumber: generateRequestNumber(),
            clientId: clientId,
            title: '',
            description: '',
            cargoType: 'GENERAL',
            cargoWeight: '',
            pickupAddress: '',
            deliveryAddress: '',
            pickupDate: '',
            pickupTime: '',
            deliveryDate: '',
            deliveryTime: '',
            budget: '',
            status: 'PENDING'
        });
        setEditMode(false);
        setEditingId(null);
    };

    const handleEdit = (request) => {
        // Конвертируем даты из формата бэкенда
        const pickupDateTime = new Date(request.pickupDate);
        const deliveryDateTime = new Date(request.deliveryDate);

        setFormData({
            ...request,
            pickupDate: pickupDateTime.toISOString().split('T')[0],
            pickupTime: pickupDateTime.toTimeString().slice(0,5),
            deliveryDate: deliveryDateTime.toISOString().split('T')[0],
            deliveryTime: deliveryDateTime.toTimeString().slice(0,5),
            cargoWeight: request.cargoWeight.toString(),
            budget: request.budget ? request.budget.toString() : ''
        });
        setEditMode(true);
        setEditingId(request.id);
        setActiveTab('new');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту заявку?')) return;

        try {
            const token = localStorage.getItem('jwtToken');

            if (!token) {
                toast.error('Токен не найден. Пожалуйста, войдите снова.');
                navigate('/');
                return;
            }

            await axios.delete(`http://localhost:8080/api/transport-request/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Заявка удалена');
            setMyRequests(prev => prev.filter(req => req.id !== id));
        } catch (error) {
            console.error('Ошибка удаления заявки:', error);

            const errorMessage = error.response?.data?.message ||
                error.response?.data ||
                'Ошибка удаления заявки';

            toast.error(`Ошибка: ${errorMessage}`);

            // Если это ошибка аутентификации, перенаправляем на вход
            if (error.response?.status === 401 || error.response?.status === 403) {
                toast.error('Сессия истекла. Пожалуйста, войдите снова.');
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        }
    };

    const handleQuickAction = (action) => {
        switch(action) {
            case 'new':
                resetForm();
                setActiveTab('new');
                break;
            case 'refresh':
                fetchMyRequests();
                break;
            default:
                console.log('Action:', action);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        localStorage.removeItem('companyName');
        window.location.href = '/login';
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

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

    // Получение информации о статусе
    const getStatusInfo = (statusValue) => {
        const status = statuses.find(s => s.value === statusValue);
        return status || { label: 'Неизвестно', color: '#6b7280', bg: '#f3f4f6', icon: '❓' };
    };

    // Рассчитать стоимость доставки
    const calculateEstimatedCost = () => {
        if (!formData.cargoWeight || !formData.pickupAddress || !formData.deliveryAddress) {
            return 0;
        }
        const weight = parseFloat(formData.cargoWeight);
        const basePrice = 50;
        const perKg = 5;
        return basePrice + (weight * perKg);
    };

    // Если clientId еще не загружен, показываем загрузку
    if (!clientId) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Загрузка данных пользователя...</p>
            </div>
        );
    }

    return (
        <div className="transport-dashboard">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="company-logo">
                        <Truck size={32} />
                        <div>
                            <h2>Build<span>Trans</span></h2>
                            <p className="company-subtitle">Транспортные заявки</p>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <h3>Меню</h3>
                        <button
                            className={`nav-item ${activeTab === 'new' ? 'active' : ''}`}
                            onClick={() => {
                                resetForm();
                                setActiveTab('new');
                            }}
                        >
                            <Plus size={20} />
                            <span>Новая заявка</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'list' ? 'active' : ''}`}
                            onClick={() => setActiveTab('list')}
                        >
                            <Package size={20} />
                            <span>Мои заявки</span>
                            <span className="badge">{myRequests.length}</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => handleNavigation('/clientDashboard')}
                        >
                            <Home size={20} />
                            <span>На главную</span>
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Статистика</h3>
                        <div className="sidebar-stats">
                            <div className="sidebar-stat">
                                <div className="stat-value">{myRequests.filter(r => r.status === 'PENDING').length}</div>
                                <div className="stat-label">Ожидает</div>
                            </div>
                            <div className="sidebar-stat">
                                <div className="stat-value">{myRequests.filter(r => r.status === 'COMPLETED').length}</div>
                                <div className="stat-label">Завершено</div>
                            </div>
                        </div>
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="support-info">
                        <HelpCircle size={16} />
                        <div>
                            <strong>Поддержка</strong>
                            <small>+7 (800) 123-45-67</small>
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
                        <input type="text" placeholder="Поиск заявок..." />
                    </div>

                    <div className="top-bar-actions">
                        <button className="notification-btn">
                            <Bell size={20} />
                            {notifications > 0 && <span className="notification-badge">{notifications}</span>}
                        </button>

                        <div className="user-profile">
                            <div className="user-avatar">
                                <User size={20} />
                            </div>
                            <div className="user-info">
                                <strong>{userName || 'Пользователь'}</strong>
                                <small>{companyName || 'Клиент'}</small>
                                {userData?.role && <span className="role-badge">{userData.role}</span>}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="content-wrapper">
                    {/* Заголовок */}
                    <div className="welcome-section">
                        <div>
                            <h1>{editMode ? 'Редактирование заявки' : 'Новая транспортная заявка'}</h1>
                            <p>{editMode ? 'Внесите необходимые изменения' : 'Заполните форму для создания новой заявки'}</p>
                        </div>
                        <div className="date-info">
                            <Calendar size={20} />
                            <span>{new Date().toLocaleDateString('ru-RU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>



                    {/* Основное содержимое */}
                    <div className="main-content-grid">
                        {/* Левая колонка - Форма */}
                        <div className="left-column">
                            {activeTab === 'new' && (
                                <div className="card form-card">
                                    <div className="card-header">
                                        <h3>{editMode ? '✏️ Редактирование' : '➕ Новая заявка'}</h3>
                                        {editMode && (
                                            <button className="btn-secondary" onClick={() => {
                                                resetForm();
                                                setActiveTab('list');
                                            }}>
                                                Отменить
                                            </button>
                                        )}
                                    </div>

                                    <form onSubmit={handleSubmit}>
                                        <div className="form-content">
                                            {/* Основная информация */}
                                            <div className="form-section">
                                                <h4><FileText size={16} /> Основная информация</h4>
                                                <div className="form-row">
                                                    <div className="form-group full-width">
                                                        <label htmlFor="title">Название заявки</label>
                                                        <input
                                                            type="text"
                                                            id="title"
                                                            name="title"
                                                            value={formData.title}
                                                            onChange={handleChange}
                                                            placeholder="Например: Перевозка мебели из Москвы в Санкт-Петербург"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group full-width">
                                                        <label htmlFor="description">Описание груза</label>
                                                        <textarea
                                                            id="description"
                                                            name="description"
                                                            value={formData.description}
                                                            onChange={handleChange}
                                                            placeholder="Подробное описание груза, особенности, требования к перевозке..."
                                                            rows="3"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Характеристики груза */}
                                            <div className="form-section">
                                                <h4><Package size={16} /> Характеристики груза</h4>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="cargoType">Тип груза</label>
                                                        <div className="cargo-type-selector">
                                                            <select
                                                                id="cargoType"
                                                                name="cargoType"
                                                                value={formData.cargoType}
                                                                onChange={handleChange}
                                                                required
                                                            >
                                                                {cargoTypes.map(type => (
                                                                    <option key={type.value} value={type.value}>
                                                                        {type.icon} {type.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="cargoWeight">Вес груза (кг)</label>
                                                        <div className="input-with-icon">
                                                            <Scale size={18} />
                                                            <input
                                                                type="number"
                                                                id="cargoWeight"
                                                                name="cargoWeight"
                                                                value={formData.cargoWeight}
                                                                onChange={handleChange}
                                                                min="0.1"
                                                                step="0.1"
                                                                placeholder="0.00"
                                                                required
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Адреса */}
                                            <div className="form-section">
                                                <h4><MapPin size={16} /> Адреса</h4>
                                                <div className="form-row">
                                                    <div className="form-group full-width">
                                                        <label htmlFor="pickupAddress">Адрес забора груза</label>
                                                        <div className="input-with-icon">
                                                            <MapPin size={18} />
                                                            <input
                                                                type="text"
                                                                id="pickupAddress"
                                                                name="pickupAddress"
                                                                value={formData.pickupAddress}
                                                                onChange={handleChange}
                                                                placeholder="Город, улица, дом, квартира..."
                                                                required
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group full-width">
                                                        <label htmlFor="deliveryAddress">Адрес доставки</label>
                                                        <div className="input-with-icon">
                                                            <MapPin size={18} />
                                                            <input
                                                                type="text"
                                                                id="deliveryAddress"
                                                                name="deliveryAddress"
                                                                value={formData.deliveryAddress}
                                                                onChange={handleChange}
                                                                placeholder="Город, улица, дом, квартира..."
                                                                required
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Даты и время */}
                                            <div className="form-section">
                                                <h4><Calendar size={16} /> Даты и время</h4>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="pickupDate">Дата забора</label>
                                                        <div className="input-with-icon">
                                                            <Calendar size={18} />
                                                            <input
                                                                type="date"
                                                                id="pickupDate"
                                                                name="pickupDate"
                                                                value={formData.pickupDate}
                                                                onChange={handleChange}
                                                                min={new Date().toISOString().split('T')[0]}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="pickupTime">Время забора</label>
                                                        <div className="input-with-icon">
                                                            <Clock size={18} />
                                                            <input
                                                                type="time"
                                                                id="pickupTime"
                                                                name="pickupTime"
                                                                value={formData.pickupTime}
                                                                onChange={handleChange}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label htmlFor="deliveryDate">Дата доставки</label>
                                                        <div className="input-with-icon">
                                                            <Calendar size={18} />
                                                            <input
                                                                type="date"
                                                                id="deliveryDate"
                                                                name="deliveryDate"
                                                                value={formData.deliveryDate}
                                                                onChange={handleChange}
                                                                min={formData.pickupDate || new Date().toISOString().split('T')[0]}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="form-group">
                                                        <label htmlFor="deliveryTime">Время доставки</label>
                                                        <div className="input-with-icon">
                                                            <Clock size={18} />
                                                            <input
                                                                type="time"
                                                                id="deliveryTime"
                                                                name="deliveryTime"
                                                                value={formData.deliveryTime}
                                                                onChange={handleChange}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Бюджет */}
                                            <div className="form-section">
                                                <h4><DollarSign size={16} /> Бюджет</h4>
                                                <div className="form-row">
                                                    <div className="form-group">
                                                        <label>Примерная стоимость</label>
                                                        <div className="estimated-cost">
                                                            <span className="cost-value">
                                                                {calculateEstimatedCost().toLocaleString('ru-RU')} руб.
                                                            </span>
                                                            <small>Расчетная стоимость</small>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Действия формы */}
                                            <div className="form-actions">
                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={resetForm}
                                                    disabled={submitting}
                                                >
                                                    Очистить форму
                                                </button>

                                                <button
                                                    type="submit"
                                                    className="btn-primary"
                                                    disabled={submitting}
                                                >
                                                    {submitting ? (
                                                        <>
                                                            <span className="spinner"></span>
                                                            Сохранение...
                                                        </>
                                                    ) : editMode ? 'Сохранить изменения' : 'Создать заявку'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* Список заявок */}
                            {activeTab === 'list' && (
                                <div className="card requests-card">
                                    <div className="card-header">
                                        <h3>📋 Мои заявки ({myRequests.length})</h3>
                                        <button
                                            onClick={fetchMyRequests}
                                            className="btn-refresh"
                                            disabled={loading}
                                        >
                                            <RefreshCw size={16} />
                                            Обновить
                                        </button>
                                    </div>

                                    {loading ? (
                                        <div className="loading-requests">
                                            <div className="spinner"></div>
                                            <p>Загрузка ваших заявок...</p>
                                        </div>
                                    ) : myRequests.length === 0 ? (
                                        <div className="no-requests">
                                            <div className="empty-state">
                                                <div className="empty-icon">📭</div>
                                                <h3>У вас пока нет заявок</h3>
                                                <p>Создайте первую заявку на перевозку</p>
                                                <button
                                                    className="btn-primary"
                                                    onClick={() => setActiveTab('new')}
                                                >
                                                    <Plus size={16} />
                                                    Создать заявку
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="requests-list">
                                            {myRequests.map(request => {
                                                const statusInfo = getStatusInfo(request.status);
                                                const cargoType = cargoTypes.find(t => t.value === request.cargoType);

                                                return (
                                                    <div key={request.id} className="request-card">
                                                        <div className="request-header">
                                                            <div className="request-title">
                                                                <h4>{request.title}</h4>
                                                                <div className="request-meta">
                                                                    <span className="request-number">#{request.requestNumber}</span>
                                                                    <span className="cargo-type-badge">
                                                                        {cargoType?.icon} {cargoType?.label}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="request-status">
                                                                <span
                                                                    className="status-badge"
                                                                    style={{
                                                                        backgroundColor: statusInfo.bg,
                                                                        color: statusInfo.color,
                                                                        borderColor: statusInfo.color
                                                                    }}
                                                                >
                                                                    {statusInfo.icon} {statusInfo.label}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="request-content">
                                                            <div className="route-info">
                                                                <div className="route-point">
                                                                    <div className="point-dot start"></div>
                                                                    <span className="point-address">{request.pickupAddress}</span>
                                                                </div>
                                                                <div className="route-line">
                                                                    <div className="progress-line"></div>
                                                                </div>
                                                                <div className="route-point">
                                                                    <div className="point-dot end"></div>
                                                                    <span className="point-address">{request.deliveryAddress}</span>
                                                                </div>
                                                            </div>

                                                            <div className="request-details">
                                                                <div className="detail-item">
                                                                    <Scale size={14} />
                                                                    <span>{request.cargoWeight} кг</span>
                                                                </div>
                                                                <div className="detail-item">
                                                                    <Calendar size={14} />
                                                                    <span>{formatDate(request.pickupDate)}</span>
                                                                </div>
                                                                <div className="detail-item">
                                                                    <DollarSign size={14} />
                                                                    <span>{request.budget ? `${request.budget.toLocaleString('ru-RU')} руб.` : 'Не указан'}</span>
                                                                </div>
                                                            </div>

                                                            {request.description && (
                                                                <div className="request-description">
                                                                    <Info size={14} />
                                                                    <p>{request.description}</p>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="request-actions">
                                                            {request.status === 'PENDING' && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleEdit(request)}
                                                                        className="btn-edit"
                                                                    >
                                                                        <Edit size={14} />
                                                                        Редактировать
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(request.id)}
                                                                        className="btn-delete"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                        Удалить
                                                                    </button>
                                                                </>
                                                            )}
                                                            <button
                                                                onClick={() => {
                                                                    navigator.clipboard.writeText(request.requestNumber);
                                                                    toast.success('Номер заявки скопирован');
                                                                }}
                                                                className="btn-copy"
                                                            >
                                                                <Copy size={14} />
                                                                Номер
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Правая колонка - Информация */}
                        <div className="right-column">
                            {/* Информация о заявке */}
                            <div className="card info-card">
                                <div className="card-header">
                                    <h3><Info size={18} /> Информация</h3>
                                </div>
                                <div className="info-content">
                                    <p>Заполните все обязательные поля для создания заявки.</p>
                                    <ul>
                                        <li>Поля отмеченные * обязательны</li>
                                        <li>После создания с вами свяжется менеджер</li>
                                        <li>Статус заявки можно отслеживать в списке</li>
                                        <li>Редактирование доступно только для заявок в статусе "Ожидает"</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Сводка */}
                            <div className="card summary-card">
                                <div className="card-header">
                                    <h3>📊 Сводка по заявкам</h3>
                                </div>
                                <div className="summary-content">
                                    <div className="summary-item">
                                        <span className="summary-label">Всего заявок:</span>
                                        <span className="summary-value">{myRequests.length}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Ожидают:</span>
                                        <span className="summary-value" style={{ color: '#f59e0b' }}>
                                            {myRequests.filter(r => r.status === 'PENDING').length}
                                        </span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">В процессе:</span>
                                        <span className="summary-value" style={{ color: '#3b82f6' }}>
                                            {myRequests.filter(r => r.status === 'IN_PROGRESS').length}
                                        </span>
                                    </div>
                                    <div className="summary-item">
                                        <span className="summary-label">Завершено:</span>
                                        <span className="summary-value" style={{ color: '#10b981' }}>
                                            {myRequests.filter(r => r.status === 'COMPLETED').length}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Контакты поддержки */}
                            <div className="card support-card">
                                <div className="card-header">
                                    <h3>📞 Поддержка</h3>
                                </div>
                                <div className="support-content">
                                    <p>Если у вас возникли вопросы:</p>
                                    <ul>
                                        <li><strong>Телефон:</strong> 8 (800) 123-45-67</li>
                                        <li><strong>Email:</strong> support@buildtrans.ru</li>
                                        <li><strong>Telegram:</strong> @buildtrans_support</li>
                                        <li><strong>Часы работы:</strong> Пн-Пт 9:00-18:00</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Футер */}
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
        </div>
    );
};

export default CreateTransportRequestPage;