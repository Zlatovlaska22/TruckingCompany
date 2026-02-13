import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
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
    Settings,
    LogOut,
    Scale,
    Info,
    HelpCircle,
    Filter,
    Download,
    Eye,
    MoreVertical,
    TrendingUp,
    TrendingDown,
    CheckCircle,
    XCircle,
    AlertCircle,
    BarChart,
    Shield,
    Database,
    MessageSquare,
    Star,
    Award,
    Activity,
    Check,
    Route,
    Loader
} from 'lucide-react';
import './css/RequestsPage.css';
import { useNavigate } from "react-router-dom";

const RequestsPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [allRequests, setAllRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [userData, setUserData] = useState(null);
    const [userName, setUserName] = useState("Загрузка...");
    const [activeTab, setActiveTab] = useState('requests');
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [requestToDelete, setRequestToDelete] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [requestToChangeStatus, setRequestToChangeStatus] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState('');
    const [showCreateTripModal, setShowCreateTripModal] = useState(false);
    const [requestForTrip, setRequestForTrip] = useState(null);
    const [tripData, setTripData] = useState({
        requestId: '',
        transportId: '',
        status: 'SCHEDULED',
        distanceKm: '',
        fuelConsumed: '',
        notes: '',
        routeCoordinates: ''
    });
    const [availableTransports, setAvailableTransports] = useState([]);
    const [loadingTransports, setLoadingTransports] = useState(false);
    const [notifications, setNotifications] = useState(3);

    // Добавляем состояния для карты
    const [routePoints, setRoutePoints] = useState([]);
    const [mapCenter, setMapCenter] = useState([55.7558, 37.6173]); // Москва по умолчанию
    const [showRouteMap, setShowRouteMap] = useState(false);
    const [manualCoordinates, setManualCoordinates] = useState({
        pickup: { lat: '', lng: '' },
        delivery: { lat: '', lng: '' }
    });

    // Функция для создания иконки
    const createIcon = (color = '#f0b429') => {
        return L.divIcon({
            html: `
      <div style="
        width: 30px;
        height: 30px;
        background-color: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 12px;
      ">
        📍
      </div>
    `,
            iconSize: [30, 30],
            iconAnchor: [15, 30],
            popupAnchor: [0, -30]
        });
    };

    // Компонент для добавления точек на карту
    function MapClickHandler({ onMapClick }) {
        useMapEvents({
            click(e) {
                onMapClick(e.latlng);
            },
        });
        return null;
    }

    // Функция для расчета расстояния между двумя точками
    const calculateDistance = (point1, point2) => {
        if (!point1 || !point2) return '0.00';

        const R = 6371; // Радиус Земли в км
        const dLat = (point2.lat - point1.lat) * Math.PI / 180;
        const dLon = (point2.lng - point1.lng) * Math.PI / 180;
        const a =
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;

        return distance.toFixed(2);
    };

    // Функция для геокодирования адреса
    const geocodeAddress = async (address) => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
            );
            const data = await response.json();

            if (data && data.length > 0) {
                return {
                    lat: parseFloat(data[0].lat),
                    lng: parseFloat(data[0].lon)
                };
            }
        } catch (error) {
            console.error('Ошибка геокодирования:', error);
        }
        return null;
    };

    // Функция для автоматического получения координат по адресам
    const getCoordinatesFromAddresses = async () => {
        if (!requestForTrip) return;

        try {
            const pickupCoords = await geocodeAddress(requestForTrip.pickupAddress);
            const deliveryCoords = await geocodeAddress(requestForTrip.deliveryAddress);

            let newRoutePoints = [];

            if (pickupCoords) {
                newRoutePoints.push(pickupCoords);
                setManualCoordinates(prev => ({
                    ...prev,
                    pickup: { lat: pickupCoords.lat.toString(), lng: pickupCoords.lng.toString() }
                }));
            }

            if (deliveryCoords) {
                newRoutePoints.push(deliveryCoords);
                setManualCoordinates(prev => ({
                    ...prev,
                    delivery: { lat: deliveryCoords.lat.toString(), lng: deliveryCoords.lng.toString() }
                }));
            }

            if (newRoutePoints.length > 0) {
                setRoutePoints(newRoutePoints);

                // Центрируем карту на середине маршрута
                if (newRoutePoints.length === 2) {
                    const centerLat = (newRoutePoints[0].lat + newRoutePoints[1].lat) / 2;
                    const centerLng = (newRoutePoints[0].lng + newRoutePoints[1].lng) / 2;
                    setMapCenter([centerLat, centerLng]);

                    // Автоматически заполняем расстояние
                    const distance = calculateDistance(newRoutePoints[0], newRoutePoints[1]);
                    setTripData(prev => ({
                        ...prev,
                        distanceKm: distance
                    }));
                } else if (newRoutePoints.length === 1) {
                    setMapCenter([newRoutePoints[0].lat, newRoutePoints[0].lng]);
                }

                setShowRouteMap(true);
            }
        } catch (error) {
            console.error('Ошибка получения координат:', error);
            toast.error('Не удалось получить координаты по адресам');
        }
    };

    // Обработчик клика по карте
    const handleMapClick = (latlng) => {
        if (routePoints.length >= 2) {
            setRoutePoints([]);
        }

        const newPoint = { lat: latlng.lat, lng: latlng.lng };
        const newRoutePoints = [...routePoints, newPoint];
        setRoutePoints(newRoutePoints);

        // Обновляем manualCoordinates в зависимости от того, какая точка
        if (newRoutePoints.length === 1) {
            setManualCoordinates(prev => ({
                ...prev,
                pickup: { lat: latlng.lat.toString(), lng: latlng.lng.toString() }
            }));
        } else if (newRoutePoints.length === 2) {
            setManualCoordinates(prev => ({
                ...prev,
                delivery: { lat: latlng.lat.toString(), lng: latlng.lng.toString() }
            }));

            // Автоматически рассчитываем расстояние
            const distance = calculateDistance(newRoutePoints[0], newRoutePoints[1]);
            setTripData(prev => ({
                ...prev,
                distanceKm: distance
            }));
        }
    };

    // Очистка маршрута
    const clearRoute = () => {
        setRoutePoints([]);
        setManualCoordinates({
            pickup: { lat: '', lng: '' },
            delivery: { lat: '', lng: '' }
        });
        setTripData(prev => ({
            ...prev,
            distanceKm: ''
        }));
    };

    // Обновление состояния tripData при изменении координат
    useEffect(() => {
        if (routePoints.length === 2) {
            const routeData = {
                pickup: {
                    address: requestForTrip?.pickupAddress || '',
                    coordinates: routePoints[0]
                },
                delivery: {
                    address: requestForTrip?.deliveryAddress || '',
                    coordinates: routePoints[1]
                },
                routePoints: routePoints
            };

            setTripData(prev => ({
                ...prev,
                routeCoordinates: JSON.stringify(routeData)
            }));
        }
    }, [routePoints, requestForTrip]);

    // Цветовая схема
    const colors = {
        primary: '#f0b429',
        primaryDark: '#d69e2e',
        primaryLight: '#fdf6e3',
        secondary: '#1a3a5f',
        secondaryDark: '#2c5282',
        secondaryLight: '#2d3748',
        success: '#38a169',
        warning: '#d69e2e',
        error: '#e53e3e',
        info: '#3182ce',
        dark: '#1a202c',
        light: '#f8fafc',
        gray: '#718096',
        lightGray: '#e2e8f0',
        border: '#e2e8f0'
    };

    // Статусы для поездок (услуг)
    const tripStatuses = [
        { value: 'SCHEDULED', label: 'Запланировано', color: colors.info, bg: 'rgba(49, 130, 206, 0.1)', icon: <Calendar size={16} /> },
        { value: 'IN_PROGRESS', label: 'В процессе', color: colors.primary, bg: 'rgba(240, 180, 41, 0.1)', icon: <Truck size={16} /> },
        { value: 'COMPLETED', label: 'Завершено', color: colors.success, bg: 'rgba(56, 161, 105, 0.1)', icon: <Check size={16} /> },
        { value: 'DELAYED', label: 'Отложено', color: colors.warning, bg: 'rgba(214, 158, 46, 0.1)', icon: <Clock size={16} /> },
        { value: 'CANCELLED', label: 'Отменено', color: colors.error, bg: 'rgba(229, 62, 62, 0.1)', icon: <XCircle size={16} /> }
    ];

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

                    // Загружаем все заявки
                    await fetchAllRequests(token);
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

                    // Загружаем все заявки
                    await fetchAllRequests(token);
                }
            } catch (error) {
                console.error("Ошибка запроса данных с сервера:", error);
            }
        };

        fetchUserData();
    }, [navigate]);

    // Загрузка всех заявок
    const fetchAllRequests = async (token) => {
        try {
            const response = await axios.get('http://localhost:8080/api/transport-request', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            setAllRequests(response.data);
            setFilteredRequests(response.data);
            console.log("Загруженные заявки:", response.data);
        } catch (error) {
            console.error('Ошибка загрузки заявок:', error);
            toast.error('Ошибка загрузки заявок');

            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        }
    };

    // Загрузка доступного транспорта из API
    const fetchAvailableTransports = async () => {
        setLoadingTransports(true);
        try {
            const token = localStorage.getItem('jwtToken');
            const response = await axios.get('http://localhost:8080/api/transport', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log("Загруженный транспорт:", response.data);

            // Преобразуем данные для отображения
            const transports = response.data.map(transport => ({
                id: transport.id,
                name: transport.name || `Транспорт #${transport.id}`,
                type: transport.vehicleType || 'Не указан',
                licensePlate: transport.licensePlate || 'Без номера',
                capacity: transport.capacity ? `${transport.capacity} кг` : 'Не указано',
                status: transport.status || 'available',
                currentLocation: transport.currentLocation || 'Не указано',
                // Дополнительные поля для отображения
                brand: transport.brand,
                model: transport.model,
                year: transport.year,
                color: transport.color
            }));

            // Фильтруем доступный транспорт (можно настроить логику фильтрации)
            const available = transports.filter(t =>
                t.status === 'AVAILABLE' || t.status === 'available' || !t.status
            );

            setAvailableTransports(transports); // Показываем все, но помечаем доступные
        } catch (error) {
            console.error('Ошибка загрузки транспорта:', error);
            toast.error('Ошибка загрузки списка транспорта');

            // В случае ошибки используем моковые данные
            const mockTransports = [
                { id: 1, name: 'Грузовик Volvo', type: 'ГРУЗОВОЙ', licensePlate: 'А123БВ777', capacity: '5000 кг', status: 'AVAILABLE', brand: 'Volvo', model: 'FH16', year: 2020 },
                { id: 2, name: 'Рефрижератор Mercedes', type: 'РЕФРИЖЕРАТОР', licensePlate: 'В456ГД777', capacity: '3000 кг', status: 'AVAILABLE', brand: 'Mercedes', model: 'Actros', year: 2021 },
                { id: 3, name: 'Фургон Ford', type: 'ФУРГОН', licensePlate: 'Е789ЖЗ777', capacity: '1500 кг', status: 'AVAILABLE', brand: 'Ford', model: 'Transit', year: 2019 },
                { id: 4, name: 'Тягач Scania', type: 'ТЯГАЧ', licensePlate: 'И012КЛ777', capacity: '20000 кг', status: 'IN_USE', brand: 'Scania', model: 'R500', year: 2022 }
            ];
            setAvailableTransports(mockTransports);
        } finally {
            setLoadingTransports(false);
        }
    };

    // Фильтрация заявок
    useEffect(() => {
        let filtered = allRequests;

        // Фильтрация по статусу
        if (activeFilter !== 'all') {
            filtered = filtered.filter(request => request.status === activeFilter);
        }

        // Фильтрация по поиску
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(request =>
                request.requestNumber?.toLowerCase().includes(query) ||
                request.title?.toLowerCase().includes(query) ||
                request.pickupAddress?.toLowerCase().includes(query) ||
                request.deliveryAddress?.toLowerCase().includes(query) ||
                request.clientId?.toString().includes(query)
            );
        }

        setFilteredRequests(filtered);
    }, [activeFilter, searchQuery, allRequests]);

    // Статусы заявок
    const statuses = [
        { value: 'PENDING', label: 'Ожидает', color: colors.warning, bg: 'rgba(214, 158, 46, 0.1)', icon: <Clock size={16} /> },
        { value: 'APPROVED', label: 'Подтверждена', color: colors.info, bg: 'rgba(49, 130, 206, 0.1)', icon: <CheckCircle size={16} /> },
        { value: 'ASSIGNED', label: 'Назначена', color: colors.primary, bg: 'rgba(240, 180, 41, 0.1)', icon: <User size={16} /> },
        { value: 'IN_PROGRESS', label: 'В процессе', color: colors.secondary, bg: 'rgba(26, 58, 95, 0.1)', icon: <Truck size={16} /> },
        { value: 'COMPLETED', label: 'Завершена', color: colors.success, bg: 'rgba(56, 161, 105, 0.1)', icon: <Check size={16} /> },
        { value: 'CANCELLED', label: 'Отменена', color: colors.error, bg: 'rgba(229, 62, 62, 0.1)', icon: <XCircle size={16} /> }
    ];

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

    // Получение информации о статусе
    const getStatusInfo = (statusValue) => {
        const status = statuses.find(s => s.value === statusValue);
        return status || { label: 'Неизвестно', color: colors.gray, bg: 'rgba(113, 128, 150, 0.1)', icon: <AlertCircle size={16} /> };
    };

    // Получение информации о типе груза
    const getCargoTypeInfo = (typeValue) => {
        const type = cargoTypes.find(t => t.value === typeValue);
        return type || { label: 'Другой', icon: '📦' };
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

    // Статистика
    const getStats = () => {
        return {
            total: allRequests.length,
            pending: allRequests.filter(r => r.status === 'PENDING').length,
            approved: allRequests.filter(r => r.status === 'APPROVED').length,
            assigned: allRequests.filter(r => r.status === 'ASSIGNED').length,
            inProgress: allRequests.filter(r => r.status === 'IN_PROGRESS').length,
            completed: allRequests.filter(r => r.status === 'COMPLETED').length,
            cancelled: allRequests.filter(r => r.status === 'CANCELLED').length
        };
    };

    const stats = getStats();

    // Статистика для карточек
    const requestStats = [
        {
            label: "Всего заявок",
            value: stats.total,
            change: "+12%",
            trend: "up",
            icon: <FileText size={24} />,
            color: "primary"
        },
        {
            label: "В ожидании",
            value: stats.pending,
            change: "+3",
            trend: "up",
            icon: <Clock size={24} />,
            color: "warning"
        },
        {
            label: "В процессе",
            value: stats.inProgress,
            change: "+5",
            trend: "up",
            icon: <Truck size={24} />,
            color: "secondary"
        },
        {
            label: "Завершено",
            value: stats.completed,
            change: "+18%",
            trend: "up",
            icon: <Check size={24} />,
            color: "success"
        }
    ];

    // Обработчики действий
    const handleRefresh = async () => {
        setLoading(true);
        const token = localStorage.getItem('jwtToken');
        if (token) {
            await fetchAllRequests(token);
        }
        setLoading(false);
    };

    const handleViewDetails = (request) => {
        setSelectedRequest(request);
        setShowDetailsModal(true);
    };

    const handleDeleteRequest = (request) => {
        setRequestToDelete(request);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!requestToDelete) return;

        try {
            const token = localStorage.getItem('jwtToken');
            await axios.delete(`http://localhost:8080/api/transport-request/${requestToDelete.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Заявка удалена');
            setAllRequests(prev => prev.filter(req => req.id !== requestToDelete.id));
            setShowDeleteModal(false);
            setRequestToDelete(null);
        } catch (error) {
            console.error('Ошибка удаления заявки:', error);
            toast.error('Ошибка удаления заявки');
        }
    };

    // Функция изменения статуса
    const handleChangeStatus = (request) => {
        setRequestToChangeStatus(request);
        setSelectedStatus(request.status);
        setShowStatusModal(true);
    };

    // Подтверждение изменения статуса
    const confirmStatusChange = async () => {
        if (!requestToChangeStatus || !selectedStatus) return;

        try {
            const token = localStorage.getItem('jwtToken');

            // Обновляем заявку с новым статусом
            const updatedRequest = {
                ...requestToChangeStatus,
                status: selectedStatus
            };

            const response = await axios.put(
                `http://localhost:8080/api/transport-request/${requestToChangeStatus.id}`,
                updatedRequest,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Обновляем заявку в состоянии
            setAllRequests(prev =>
                prev.map(req => req.id === requestToChangeStatus.id ? response.data : req)
            );

            toast.success('Статус заявки обновлен');
            setShowStatusModal(false);
            setRequestToChangeStatus(null);
            setSelectedStatus('');
        } catch (error) {
            console.error('Ошибка изменения статуса:', error);
            toast.error('Ошибка изменения статуса');
        }
    };

    // Функция создания услуги (поездки) - обновленная
    const handleCreateTrip = (request) => {
        setRequestForTrip(request);
        // Сброс данных формы
        setTripData({
            requestId: request.id,
            transportId: '',
            status: 'SCHEDULED',
            distanceKm: '',
            fuelConsumed: '',
            notes: '',
            routeCoordinates: JSON.stringify({
                pickup: request.pickupAddress,
                delivery: request.deliveryAddress
            })
        });

        // Сброс данных карты
        setRoutePoints([]);
        setShowRouteMap(false);
        setManualCoordinates({
            pickup: { lat: '', lng: '' },
            delivery: { lat: '', lng: '' }
        });

        fetchAvailableTransports();
        setShowCreateTripModal(true);
    };

    // Подтверждение создания услуги
    const confirmCreateTrip = async () => {
        if (!requestForTrip) return;

        try {
            const token = localStorage.getItem('jwtToken');

            const tripPayload = {
                ...tripData,
                distanceKm: tripData.distanceKm ? parseFloat(tripData.distanceKm) : null,
                fuelConsumed: tripData.fuelConsumed ? parseFloat(tripData.fuelConsumed) : null
            };

            const response = await axios.post(
                'http://localhost:8080/api/trip',
                tripPayload,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Обновляем статус заявки на "ASSIGNED" после создания услуги
            if (tripData.transportId) {
                const updatedRequest = {
                    ...requestForTrip,
                    status: 'ASSIGNED'
                };

                await axios.put(
                    `http://localhost:8080/api/transport-request/${requestForTrip.id}`,
                    updatedRequest,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                // Обновляем заявку в состоянии
                setAllRequests(prev =>
                    prev.map(req => req.id === requestForTrip.id ? { ...req, status: 'ASSIGNED' } : req)
                );
            }

            toast.success('Услуга успешно создана');
            setShowCreateTripModal(false);
            setRequestForTrip(null);

            // Можно также показать уведомление с ID созданной услуги
            toast.info(`ID услуги: ${response.data.id}`);
        } catch (error) {
            console.error('Ошибка создания услуги:', error);
            if (error.response?.data) {
                toast.error(`Ошибка: ${JSON.stringify(error.response.data)}`);
            } else {
                toast.error('Ошибка создания услуги');
            }
        }
    };

    const handleExport = () => {
        const dataStr = JSON.stringify(filteredRequests, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        const exportFileDefaultName = `заявки_${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();

        toast.success('Данные экспортированы');
    };

    const handleCopyNumber = (requestNumber) => {
        navigator.clipboard.writeText(requestNumber);
        toast.success('Номер заявки скопирован');
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        window.location.href = '/login';
    };

    // Получение информации о статусе транспорта
    const getTransportStatusInfo = (status) => {
        const statusMap = {
            'AVAILABLE': { label: 'Доступен', color: colors.success, bg: colors.success + '20' },
            'IN_USE': { label: 'В работе', color: colors.warning, bg: colors.warning + '20' },
            'MAINTENANCE': { label: 'На обслуживании', color: colors.error, bg: colors.error + '20' },
            'available': { label: 'Доступен', color: colors.success, bg: colors.success + '20' },
            'busy': { label: 'Занят', color: colors.warning, bg: colors.warning + '20' }
        };

        const info = statusMap[status] || { label: 'Неизвестно', color: colors.gray, bg: colors.gray + '20' };

        return (
            <span className="transport-status-badge" style={{
                backgroundColor: info.bg,
                color: info.color,
                border: `1px solid ${info.color}`
            }}>
                {info.label}
            </span>
        );
    };

    // Если идет загрузка
    if (loading && allRequests.length === 0) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Загрузка данных...</p>
            </div>
        );
    }

    return (
        <div className="requests-page">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <div className="admin-logo">
                        <Shield size={32} />
                        <div>
                            <h2>Build<span>Trans</span><span className="admin-badge">Admin</span></h2>
                            <p className="admin-subtitle">Управление заявками</p>
                        </div>
                    </div>
                </div>

                <nav className="admin-sidebar-nav">
                    <div className="nav-section">
                        <h3>Основное</h3>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/adminDashboard')}
                        >
                            <Home size={20} />
                            <span>Главная</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'requests' ? 'active' : ''}`}
                            onClick={() => setActiveTab('requests')}
                        >
                            <Package size={20} />
                            <span>Все заявки</span>
                            <span className="badge">{stats.total}</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Статусы</h3>
                        <button
                            className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('all')}
                            style={{
                                backgroundColor: activeFilter === 'all' ? colors.primaryLight : 'transparent',
                                borderLeftColor: activeFilter === 'all' ? colors.primary : 'transparent'
                            }}
                        >
                            Все заявки ({stats.total})
                        </button>
                        {statuses.map(status => {
                            const count = allRequests.filter(r => r.status === status.value).length;
                            if (count === 0 && status.value !== 'PENDING') return null;

                            return (
                                <button
                                    key={status.value}
                                    className={`filter-btn ${activeFilter === status.value ? 'active' : ''}`}
                                    onClick={() => setActiveFilter(status.value)}
                                    style={{
                                        backgroundColor: activeFilter === status.value ? status.bg : 'transparent',
                                        borderLeftColor: activeFilter === status.value ? status.color : 'transparent'
                                    }}
                                >
                                    {status.icon} {status.label} ({count})
                                </button>
                            );
                        })}
                    </div>

                    <div className="nav-section">
                        <h3>Действия</h3>
                        <button
                            className="nav-item"
                            onClick={handleRefresh}
                            disabled={loading}
                        >
                            <RefreshCw size={20} className={loading ? 'spinning' : ''} />
                            <span>Обновить</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={handleExport}
                        >
                            <Download size={20} />
                            <span>Экспорт</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/createTransportRequestPage')}
                        >
                            <Plus size={20} />
                            <span>Новая заявка</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Аккаунт</h3>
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
                            <small>Заявки: {stats.total}</small>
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
                        <h1>{activeTab === 'requests' ? 'Все заявки' : 'Услуги'}</h1>
                        <div className="search-bar">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Поиск по номеру, адресу, клиенту..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="admin-top-bar-right">
                        <button className="icon-btn" onClick={handleRefresh} disabled={loading}>
                            <RefreshCw size={20} className={loading ? 'spinning' : ''} />
                        </button>

                        <button className="notification-btn">
                            <Bell size={20} />
                            {notifications > 0 && <span className="notification-badge">{notifications}</span>}
                        </button>

                        <div className="admin-profile">
                            <div className="admin-avatar">
                                {userName !== "Загрузка..." ? (
                                    <div className="avatar-initials">
                                        {userName.charAt(0).toUpperCase()}
                                    </div>
                                ) : (
                                    <User size={20} />
                                )}
                            </div>
                            <div className="admin-info">
                                <strong>{userName}</strong>
                                <small>Администратор заявок</small>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="admin-content-wrapper">
                    {/* Статистика */}
                    <div className="admin-stats-grid">
                        {requestStats.map((stat, index) => (
                            <div key={index} className={`admin-stat-card ${stat.color}`}>
                                <div className="stat-icon">
                                    {stat.icon}
                                </div>
                                <div className="stat-content">
                                    <div className="stat-header">
                                        <h3>{stat.label}</h3>
                                        <div className={`stat-change ${stat.trend}`}>
                                            {stat.trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                            <span>{stat.change}</span>
                                        </div>
                                    </div>
                                    <div className="stat-value">{stat.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Содержимое заявок */}
                    <div className="admin-card">
                        <div className="admin-card-header">
                            <h3>Список заявок ({filteredRequests.length})</h3>
                            <div className="admin-card-header-actions">
                                <button className="admin-btn-link" onClick={handleExport}>
                                    <Download size={16} /> Экспорт
                                </button>
                            </div>
                        </div>

                        <div className="admin-table-container">
                            {filteredRequests.length === 0 ? (
                                <div className="no-requests">
                                    <Package size={48} />
                                    <h4>Заявки не найдены</h4>
                                    <p>{searchQuery ? 'Попробуйте изменить параметры поиска' : 'Создайте первую заявку'}</p>
                                </div>
                            ) : (
                                <table className="admin-table">
                                    <thead>
                                    <tr>
                                        <th>№ Заявки</th>
                                        <th>Клиент</th>
                                        <th>Описание</th>
                                        <th>Маршрут</th>
                                        <th>Статус</th>
                                        <th>Дата</th>
                                        <th>Сумма</th>
                                        <th>Действия</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredRequests.map((request) => {
                                        const statusInfo = getStatusInfo(request.status);
                                        const cargoTypeInfo = getCargoTypeInfo(request.cargoType);
                                        const canCreateTrip = ['APPROVED', 'PENDING'].includes(request.status);

                                        return (
                                            <tr key={request.id}>
                                                <td>
                                                    <div className="request-id">
                                                        <strong>{request.requestNumber}</strong>
                                                        <span className="cargo-type-badge">
                                                            {cargoTypeInfo.icon} {cargoTypeInfo.label}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="client-cell">
                                                        <User size={14} />
                                                        <span>Клиент #{request.clientId}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="request-description-cell">
                                                        <strong>{request.title}</strong>
                                                        {request.description && (
                                                            <p className="description-text">{request.description}</p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="route-cell">
                                                        <div className="route-point">
                                                            <MapPin size={12} />
                                                            <span>{request.pickupAddress}</span>
                                                        </div>
                                                        <div className="route-arrow">→</div>
                                                        <div className="route-point">
                                                            <MapPin size={12} />
                                                            <span>{request.deliveryAddress}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="status-cell">
                                                        <span
                                                            className="status-badge"
                                                            style={{
                                                                backgroundColor: statusInfo.bg,
                                                                color: statusInfo.color,
                                                                border: `1px solid ${statusInfo.color}`
                                                            }}
                                                        >
                                                            {statusInfo.icon}
                                                            {statusInfo.label}
                                                        </span>
                                                        <button
                                                            className="status-change-btn"
                                                            title="Изменить статус"
                                                            onClick={() => handleChangeStatus(request)}
                                                        >
                                                            <ChevronRight size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="date-cell">
                                                        <Calendar size={14} />
                                                        <span>{formatDate(request.createdAt || request.pickupDate)}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="amount-cell">
                                                        <DollarSign size={14} />
                                                        <span>{request.budget ? `${request.budget.toLocaleString('ru-RU')} BYN` : 'Не указана'}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button
                                                            className="icon-btn small"
                                                            title="Просмотр"
                                                            onClick={() => handleViewDetails(request)}
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        <button
                                                            className="icon-btn small"
                                                            title="Копировать номер"
                                                            onClick={() => handleCopyNumber(request.requestNumber)}
                                                        >
                                                            <Copy size={16} />
                                                        </button>
                                                        <button
                                                            className="icon-btn small success"
                                                            title="Создать услугу"
                                                            onClick={() => handleCreateTrip(request)}
                                                            disabled={!canCreateTrip}
                                                        >
                                                            <Route size={16} />
                                                        </button>
                                                        <button
                                                            className="icon-btn small danger"
                                                            title="Удалить"
                                                            onClick={() => handleDeleteRequest(request)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Модальное окно создания услуги */}
            {showCreateTripModal && requestForTrip && (
                <div className="modal-overlay">
                    <div className="modal-content wide">
                        <div className="modal-header">
                            <h3>Создание услуги (поездки)</h3>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowCreateTripModal(false);
                                    setRequestForTrip(null);
                                    setTripData({
                                        requestId: '',
                                        transportId: '',
                                        status: 'SCHEDULED',
                                        distanceKm: '',
                                        fuelConsumed: '',
                                        notes: '',
                                        routeCoordinates: ''
                                    });
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="trip-create-form">
                                <div className="form-section">
                                    <h4>Информация о заявке</h4>
                                    <div className="request-info-card">
                                        <div className="info-row">
                                            <span className="info-label">Номер заявки:</span>
                                            <span className="info-value">{requestForTrip.requestNumber}</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="info-label">Маршрут:</span>
                                            <span className="info-value">
                                                {requestForTrip.pickupAddress} → {requestForTrip.deliveryAddress}
                                            </span>
                                        </div>
                                        <div className="info-row">
                                            <span className="info-label">Вес груза:</span>
                                            <span className="info-value">{requestForTrip.cargoWeight} кг</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="info-label">Тип груза:</span>
                                            <span className="info-value">
                                                {getCargoTypeInfo(requestForTrip.cargoType).icon} {getCargoTypeInfo(requestForTrip.cargoType).label}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section">
                                    <h4>Параметры услуги</h4>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>Транспортное средство *</label>
                                            {loadingTransports ? (
                                                <div className="loading-select">
                                                    <Loader size={16} className="spinning" />
                                                    <span>Загрузка транспорта...</span>
                                                </div>
                                            ) : availableTransports.length === 0 ? (
                                                <div className="no-transports">
                                                    <AlertCircle size={16} />
                                                    <span>Нет доступного транспорта</span>
                                                </div>
                                            ) : (
                                                <select
                                                    value={tripData.transportId}
                                                    onChange={(e) => setTripData({...tripData, transportId: e.target.value})}
                                                    required
                                                >
                                                    <option value="">Выберите транспорт</option>
                                                    {availableTransports.map(transport => (
                                                        <option key={transport.id} value={transport.id}>
                                                            {transport.licensePlate} - {transport.name} ({transport.type}, {transport.capacity})
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </div>

                                        <div className="form-group">
                                            <label>Статус поездки</label>
                                            <select
                                                value={tripData.status}
                                                onChange={(e) => setTripData({...tripData, status: e.target.value})}
                                            >
                                                {tripStatuses.map(status => (
                                                    <option key={status.value} value={status.value}>
                                                        {status.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>Расстояние (км)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="Пример: 150.5"
                                                value={tripData.distanceKm}
                                                onChange={(e) => setTripData({...tripData, distanceKm: e.target.value})}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Расход топлива (л)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="Пример: 45.2"
                                                value={tripData.fuelConsumed}
                                                onChange={(e) => setTripData({...tripData, fuelConsumed: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    {/* Превью выбранного транспорта */}
                                    {tripData.transportId && (
                                        <div className="selected-transport-preview">
                                            {(() => {
                                                const selectedTransport = availableTransports.find(t => t.id.toString() === tripData.transportId);
                                                if (!selectedTransport) return null;

                                                return (
                                                    <div className="transport-card">
                                                        <div className="transport-card-header">
                                                            <Truck size={20} />
                                                            <h5>{selectedTransport.name}</h5>
                                                            {getTransportStatusInfo(selectedTransport.status)}
                                                        </div>
                                                        <div className="transport-card-details">
                                                            <div className="detail">
                                                                <span className="detail-label">Гос. номер:</span>
                                                                <span className="detail-value">{selectedTransport.licensePlate}</span>
                                                            </div>
                                                            <div className="detail">
                                                                <span className="detail-label">Тип:</span>
                                                                <span className="detail-value">{selectedTransport.type}</span>
                                                            </div>
                                                            <div className="detail">
                                                                <span className="detail-label">Грузоподъемность:</span>
                                                                <span className="detail-value">{selectedTransport.capacity}</span>
                                                            </div>
                                                            {selectedTransport.brand && selectedTransport.model && (
                                                                <div className="detail">
                                                                    <span className="detail-label">Модель:</span>
                                                                    <span className="detail-value">{selectedTransport.brand} {selectedTransport.model}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    )}
                                </div>

                                <div className="form-section">
                                    <h4>Маршрут на карте</h4>
                                    <div className="map-controls">
                                        <button
                                            type="button"
                                            className="btn-secondary small"
                                            onClick={getCoordinatesFromAddresses}
                                        >
                                            <MapPin size={16} />
                                            Получить координаты по адресам
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-secondary small"
                                            onClick={() => setShowRouteMap(!showRouteMap)}
                                        >
                                            {showRouteMap ? 'Скрыть карту' : 'Показать карту'}
                                        </button>
                                        {routePoints.length > 0 && (
                                            <button
                                                type="button"
                                                className="btn-secondary small danger"
                                                onClick={clearRoute}
                                            >
                                                <Trash2 size={16} />
                                                Очистить маршрут
                                            </button>
                                        )}
                                    </div>

                                    {showRouteMap && (
                                        <div className="route-map-container">
                                            <div className="map-instructions">
                                                <Info size={16} />
                                                <span>Кликните на карте, чтобы указать точки маршрута (максимум 2 точки)</span>
                                            </div>

                                            <div className="map-wrapper">
                                                <MapContainer
                                                    center={mapCenter}
                                                    zoom={10}
                                                    style={{ height: '400px', width: '100%' }}
                                                >
                                                    <TileLayer
                                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                                    />

                                                    <MapClickHandler onMapClick={handleMapClick} />

                                                    {routePoints.map((point, index) => (
                                                        <Marker
                                                            key={index}
                                                            position={[point.lat, point.lng]}
                                                            icon={createIcon(index === 0 ? colors.success : colors.primary)}
                                                        />
                                                    ))}

                                                    {routePoints.length === 2 && (
                                                        <Polyline
                                                            positions={routePoints.map(p => [p.lat, p.lng])}
                                                            color={colors.primary}
                                                            weight={3}
                                                            opacity={0.7}
                                                        />
                                                    )}
                                                </MapContainer>
                                            </div>

                                            {/* Ручной ввод координат */}
                                            <div className="manual-coordinates">
                                                <h5>Ручной ввод координат</h5>
                                                <div className="coordinates-grid">
                                                    <div className="coordinate-group">
                                                        <label>Точка забора:</label>
                                                        <div className="coordinate-inputs">
                                                            <div className="input-with-label">
                                                                <span>Широта:</span>
                                                                <input
                                                                    type="number"
                                                                    step="any"
                                                                    placeholder="55.7558"
                                                                    value={manualCoordinates.pickup.lat}
                                                                    onChange={(e) => {
                                                                        const newValue = e.target.value;
                                                                        setManualCoordinates(prev => ({
                                                                            ...prev,
                                                                            pickup: { ...prev.pickup, lat: newValue }
                                                                        }));

                                                                        if (newValue && manualCoordinates.pickup.lng) {
                                                                            const newPoints = [...routePoints];
                                                                            if (newPoints[0]) {
                                                                                newPoints[0] = {
                                                                                    ...newPoints[0],
                                                                                    lat: parseFloat(newValue) || 0
                                                                                };
                                                                            } else {
                                                                                newPoints[0] = {
                                                                                    lat: parseFloat(newValue) || 0,
                                                                                    lng: parseFloat(manualCoordinates.pickup.lng) || 0
                                                                                };
                                                                            }
                                                                            setRoutePoints(newPoints);
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="input-with-label">
                                                                <span>Долгота:</span>
                                                                <input
                                                                    type="number"
                                                                    step="any"
                                                                    placeholder="37.6173"
                                                                    value={manualCoordinates.pickup.lng}
                                                                    onChange={(e) => {
                                                                        const newValue = e.target.value;
                                                                        setManualCoordinates(prev => ({
                                                                            ...prev,
                                                                            pickup: { ...prev.pickup, lng: newValue }
                                                                        }));

                                                                        if (manualCoordinates.pickup.lat && newValue) {
                                                                            const newPoints = [...routePoints];
                                                                            if (newPoints[0]) {
                                                                                newPoints[0] = {
                                                                                    ...newPoints[0],
                                                                                    lng: parseFloat(newValue) || 0
                                                                                };
                                                                            } else {
                                                                                newPoints[0] = {
                                                                                    lat: parseFloat(manualCoordinates.pickup.lat) || 0,
                                                                                    lng: parseFloat(newValue) || 0
                                                                                };
                                                                            }
                                                                            setRoutePoints(newPoints);
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="coordinate-group">
                                                        <label>Точка доставки:</label>
                                                        <div className="coordinate-inputs">
                                                            <div className="input-with-label">
                                                                <span>Широта:</span>
                                                                <input
                                                                    type="number"
                                                                    step="any"
                                                                    placeholder="55.7558"
                                                                    value={manualCoordinates.delivery.lat}
                                                                    onChange={(e) => {
                                                                        const newValue = e.target.value;
                                                                        setManualCoordinates(prev => ({
                                                                            ...prev,
                                                                            delivery: { ...prev.delivery, lat: newValue }
                                                                        }));

                                                                        if (newValue && manualCoordinates.delivery.lng) {
                                                                            const newPoints = [...routePoints];
                                                                            if (newPoints[1]) {
                                                                                newPoints[1] = {
                                                                                    ...newPoints[1],
                                                                                    lat: parseFloat(newValue) || 0
                                                                                };
                                                                            } else {
                                                                                newPoints[1] = {
                                                                                    lat: parseFloat(newValue) || 0,
                                                                                    lng: parseFloat(manualCoordinates.delivery.lng) || 0
                                                                                };
                                                                            }
                                                                            setRoutePoints(newPoints);
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="input-with-label">
                                                                <span>Долгота:</span>
                                                                <input
                                                                    type="number"
                                                                    step="any"
                                                                    placeholder="37.6173"
                                                                    value={manualCoordinates.delivery.lng}
                                                                    onChange={(e) => {
                                                                        const newValue = e.target.value;
                                                                        setManualCoordinates(prev => ({
                                                                            ...prev,
                                                                            delivery: { ...prev.delivery, lng: newValue }
                                                                        }));

                                                                        if (manualCoordinates.delivery.lat && newValue) {
                                                                            const newPoints = [...routePoints];
                                                                            if (newPoints[1]) {
                                                                                newPoints[1] = {
                                                                                    ...newPoints[1],
                                                                                    lng: parseFloat(newValue) || 0
                                                                                };
                                                                            } else {
                                                                                newPoints[1] = {
                                                                                    lat: parseFloat(manualCoordinates.delivery.lat) || 0,
                                                                                    lng: parseFloat(newValue) || 0
                                                                                };
                                                                            }
                                                                            setRoutePoints(newPoints);
                                                                        }
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Статус маршрута */}
                                            <div className="route-status">
                                                {routePoints.length === 0 ? (
                                                    <div className="route-status-empty">
                                                        <MapPin size={20} />
                                                        <span>Нажмите на карту или введите координаты для указания маршрута</span>
                                                    </div>
                                                ) : routePoints.length === 1 ? (
                                                    <div className="route-status-partial">
                                                        <AlertCircle size={20} style={{ color: colors.warning }} />
                                                        <span>Указана только точка забора. Кликните для указания точки доставки</span>
                                                    </div>
                                                ) : (
                                                    <div className="route-status-complete">
                                                        <CheckCircle size={20} style={{ color: colors.success }} />
                                                        <span>Маршрут указан! Расстояние: {calculateDistance(routePoints[0], routePoints[1])} км</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="form-section">
                                    <h4>Дополнительная информация</h4>
                                    <div className="form-group">
                                        <label>Заметки</label>
                                        <textarea
                                            placeholder="Дополнительные заметки по поездке..."
                                            rows={3}
                                            value={tripData.notes}
                                            onChange={(e) => setTripData({...tripData, notes: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setShowCreateTripModal(false);
                                    setRequestForTrip(null);
                                }}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-primary"
                                onClick={confirmCreateTrip}
                                disabled={!tripData.transportId || loadingTransports}
                            >
                                {loadingTransports ? (
                                    <>
                                        <Loader size={16} className="spinning" />
                                        Загрузка...
                                    </>
                                ) : (
                                    <>
                                        <Plus size={16} />
                                        Создать услугу
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно изменения статуса */}
            {showStatusModal && requestToChangeStatus && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Изменение статуса заявки</h3>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setRequestToChangeStatus(null);
                                    setSelectedStatus('');
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="status-change-info">
                                <div className="current-status">
                                    <h4>Заявка #{requestToChangeStatus.requestNumber}</h4>
                                    <p><strong>Текущий статус:</strong></p>
                                    <span
                                        className="status-badge large"
                                        style={{
                                            backgroundColor: getStatusInfo(requestToChangeStatus.status).bg,
                                            color: getStatusInfo(requestToChangeStatus.status).color,
                                            border: `1px solid ${getStatusInfo(requestToChangeStatus.status).color}`
                                        }}
                                    >
                                        {getStatusInfo(requestToChangeStatus.status).icon}
                                        {getStatusInfo(requestToChangeStatus.status).label}
                                    </span>
                                </div>

                                <div className="new-status-selector">
                                    <h4>Выберите новый статус:</h4>
                                    <div className="status-options">
                                        {statuses.map((status) => (
                                            <button
                                                key={status.value}
                                                className={`status-option ${selectedStatus === status.value ? 'selected' : ''}`}
                                                onClick={() => setSelectedStatus(status.value)}
                                                style={{
                                                    backgroundColor: selectedStatus === status.value ? status.bg : 'white',
                                                    border: `2px solid ${selectedStatus === status.value ? status.color : colors.border}`
                                                }}
                                            >
                                                <div className="status-option-icon" style={{ color: status.color }}>
                                                    {status.icon}
                                                </div>
                                                <div className="status-option-label">
                                                    <strong>{status.label}</strong>
                                                    <small>
                                                        {status.value === 'PENDING' && 'Ожидает обработки'}
                                                        {status.value === 'APPROVED' && 'Заявка подтверждена'}
                                                        {status.value === 'ASSIGNED' && 'Исполнитель назначен'}
                                                        {status.value === 'IN_PROGRESS' && 'Заявка выполняется'}
                                                        {status.value === 'COMPLETED' && 'Заявка завершена'}
                                                        {status.value === 'CANCELLED' && 'Заявка отменена'}
                                                    </small>
                                                </div>
                                                {selectedStatus === status.value && (
                                                    <div className="status-option-check">
                                                        <Check size={16} />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {requestToChangeStatus.status === 'CANCELLED' && selectedStatus !== 'CANCELLED' && (
                                    <div className="status-warning" style={{ backgroundColor: colors.warning + '20', borderColor: colors.warning }}>
                                        <AlertCircle size={20} style={{ color: colors.warning }} />
                                        <p>Вы восстанавливаете отмененную заявку</p>
                                    </div>
                                )}

                                {selectedStatus === 'CANCELLED' && (
                                    <div className="status-warning" style={{ backgroundColor: colors.error + '20', borderColor: colors.error }}>
                                        <AlertCircle size={20} style={{ color: colors.error }} />
                                        <p>Отмена заявки необратима. Пожалуйста, убедитесь в необходимости этого действия.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setRequestToChangeStatus(null);
                                    setSelectedStatus('');
                                }}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-primary"
                                onClick={confirmStatusChange}
                                disabled={!selectedStatus || selectedStatus === requestToChangeStatus.status}
                            >
                                <Check size={16} />
                                Сохранить статус
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно деталей заявки */}
            {showDetailsModal && selectedRequest && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Детали заявки #{selectedRequest.requestNumber}</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowDetailsModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="request-details-grid">
                                <div className="detail-section">
                                    <h4>Основная информация</h4>
                                    <div className="detail-row">
                                        <span className="detail-label">Название:</span>
                                        <span className="detail-value">{selectedRequest.title}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Клиент:</span>
                                        <span className="detail-value">Клиент #{selectedRequest.clientId}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Статус:</span>
                                        <span className="detail-value">
                                            <span
                                                className="status-badge"
                                                style={{
                                                    backgroundColor: getStatusInfo(selectedRequest.status).bg,
                                                    color: getStatusInfo(selectedRequest.status).color
                                                }}
                                            >
                                                {getStatusInfo(selectedRequest.status).label}
                                            </span>
                                        </span>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h4>Характеристики груза</h4>
                                    <div className="detail-row">
                                        <span className="detail-label">Тип груза:</span>
                                        <span className="detail-value">
                                            {getCargoTypeInfo(selectedRequest.cargoType).icon}
                                            {getCargoTypeInfo(selectedRequest.cargoType).label}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Вес:</span>
                                        <span className="detail-value">{selectedRequest.cargoWeight} кг</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Бюджет:</span>
                                        <span className="detail-value">
                                            {selectedRequest.budget ? `${selectedRequest.budget.toLocaleString('ru-RU')} BYN` : 'Не указан'}
                                        </span>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h4>Маршрут</h4>
                                    <div className="route-details">
                                        <div className="route-point">
                                            <div className="point-label">
                                                <MapPin size={16} />
                                                <span>Забор груза:</span>
                                            </div>
                                            <span className="point-address">{selectedRequest.pickupAddress}</span>
                                        </div>
                                        <div className="route-divider"></div>
                                        <div className="route-point">
                                            <div className="point-label">
                                                <MapPin size={16} />
                                                <span>Доставка:</span>
                                            </div>
                                            <span className="point-address">{selectedRequest.deliveryAddress}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h4>Даты и время</h4>
                                    <div className="detail-row">
                                        <span className="detail-label">Дата забора:</span>
                                        <span className="detail-value">{formatDate(selectedRequest.pickupDate)}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Дата доставки:</span>
                                        <span className="detail-value">{formatDate(selectedRequest.deliveryDate)}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Дата создания:</span>
                                        <span className="detail-value">{formatDate(selectedRequest.createdAt)}</span>
                                    </div>
                                </div>

                                {selectedRequest.description && (
                                    <div className="detail-section full-width">
                                        <h4>Описание</h4>
                                        <div className="description-text">
                                            {selectedRequest.description}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowDetailsModal(false)}
                            >
                                Закрыть
                            </button>
                            <button
                                className="btn-success"
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleCreateTrip(selectedRequest);
                                }}
                            >
                                <Route size={16} />
                                Создать услугу
                            </button>
                            <button
                                className="btn-info"
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleCopyNumber(selectedRequest.requestNumber);
                                }}
                            >
                                <Copy size={16} />
                                Копировать номер
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно подтверждения удаления */}
            {showDeleteModal && requestToDelete && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Удаление заявки</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowDeleteModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="delete-warning">
                                <AlertCircle size={48} style={{ color: colors.error }} />
                                <h4>Вы уверены, что хотите удалить заявку?</h4>
                                <p>Заявка <strong>#{requestToDelete.requestNumber}</strong> будет удалена безвозвратно.</p>
                                <p className="warning-text">Это действие нельзя отменить.</p>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowDeleteModal(false)}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-danger"
                                onClick={confirmDelete}
                            >
                                <Trash2 size={16} />
                                Удалить
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RequestsPage;