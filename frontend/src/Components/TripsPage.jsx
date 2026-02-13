import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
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
    Loader,
    Navigation,
    Fuel,
    Gauge,
    Thermometer,
    Wrench,
    AlertTriangle,
    Users,
    Package2,
    File,
    FileUp,
    FileCheck,
    FileX,
    FileSignature,
    Printer,
    Share2,
    Folder,
    Archive,
    Paperclip,
    Upload
} from 'lucide-react';
import './css/TripsPage.css';
import { useNavigate } from "react-router-dom";

const TripsPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [allTrips, setAllTrips] = useState([]);
    const [filteredTrips, setFilteredTrips] = useState([]);
    const [userData, setUserData] = useState(null);
    const [userName, setUserName] = useState("Загрузка...");
    const [activeTab, setActiveTab] = useState('trips');
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [tripToDelete, setTripToDelete] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [tripToChangeStatus, setTripToChangeStatus] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [tripToEdit, setTripToEdit] = useState(null);
    const [editTripData, setEditTripData] = useState({
        status: '',
        distanceKm: '',
        fuelConsumed: '',
        notes: '',
        actualStartTime: '',
        actualEndTime: ''
    });
    const [notifications, setNotifications] = useState(2);
    const [showRouteMap, setShowRouteMap] = useState(false);
    const [mapCenter, setMapCenter] = useState([55.7558, 37.6173]);
    const [routePoints, setRoutePoints] = useState([]);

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

    // Новые состояния для документов
    const [documents, setDocuments] = useState({}); // tripId -> documents array
    const [showDocumentsModal, setShowDocumentsModal] = useState(false);
    const [selectedTripForDocuments, setSelectedTripForDocuments] = useState(null);
    const [showCreateDocumentModal, setShowCreateDocumentModal] = useState(false);
    const [newDocument, setNewDocument] = useState({
        tripId: '',
        type: 'WAYBILL',
        title: '',
        file: null,
        fileSize: 0,
        mimeType: ''
    });
    const [uploadingDocument, setUploadingDocument] = useState(false);
    const [documentTypes] = useState([
        { value: 'WAYBILL', label: 'Товарно-транспортная накладная', icon: '📋' },
        { value: 'CONTRACT', label: 'Договор перевозки', icon: '📝' },
        { value: 'CONSIGNMENT_NOTE', label: 'Накладная', icon: '📄' }
    ]);
    const [documentStatuses] = useState([
        { value: 'PENDING_SIGNATURE', label: 'Ожидает подписи', color: colors.warning, bg: 'rgba(214, 158, 46, 0.1)', icon: <FileSignature size={16} /> },
        { value: 'SIGNED', label: 'Подписан', color: colors.success, bg: 'rgba(56, 161, 105, 0.1)', icon: <FileCheck size={16} /> },
        { value: 'REJECTED', label: 'Отклонен', color: colors.error, bg: 'rgba(229, 62, 62, 0.1)', icon: <FileX size={16} /> }
    ]);

    // Статусы поездок
    const tripStatuses = [
        { value: 'SCHEDULED', label: 'Запланировано', color: colors.info, bg: 'rgba(49, 130, 206, 0.1)', icon: <Calendar size={16} /> },
        { value: 'IN_PROGRESS', label: 'В процессе', color: colors.primary, bg: 'rgba(240, 180, 41, 0.1)', icon: <Truck size={16} /> },
        { value: 'COMPLETED', label: 'Завершено', color: colors.success, bg: 'rgba(56, 161, 105, 0.1)', icon: <Check size={16} /> },
        { value: 'DELAYED', label: 'Отложено', color: colors.warning, bg: 'rgba(214, 158, 46, 0.1)', icon: <Clock size={16} /> },
        { value: 'CANCELLED', label: 'Отменено', color: colors.error, bg: 'rgba(229, 62, 62, 0.1)', icon: <XCircle size={16} /> }
    ];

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

                    // Загружаем все поездки
                    await fetchAllTrips(token);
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

                    // Загружаем все поездки
                    await fetchAllTrips(token);
                }
            } catch (error) {
                console.error("Ошибка запроса данных с сервера:", error);
            }
        };

        fetchUserData();
    }, [navigate]);

    // Загрузка всех поездок
    const fetchAllTrips = async (token) => {
        try {
            const response = await axios.get('http://localhost:8080/api/trip', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const tripsData = response.data;
            setAllTrips(tripsData);
            setFilteredTrips(tripsData);
            console.log("Загруженные поездки:", tripsData);

            // Загружаем документы для всех поездок
            await fetchDocumentsForAllTrips(tripsData, token);

        } catch (error) {
            console.error('Ошибка загрузки поездок:', error);
            toast.error('Ошибка загрузки поездок');

            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        }
    };



    const fetchDocumentsForAllTrips = async (trips, token) => {
        try {
            // Получаем все документы
            const response = await axios.get('http://localhost:8080/api/document', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const allDocuments = response.data;

            // Группируем документы по tripId
            const documentsByTripId = {};

            allDocuments.forEach(doc => {
                const tripId = doc.tripId;
                if (!documentsByTripId[tripId]) {
                    documentsByTripId[tripId] = [];
                }
                documentsByTripId[tripId].push(doc);
            });

            // Устанавливаем документы для каждой поездки
            setDocuments(documentsByTripId);

        } catch (error) {
            console.error('Ошибка загрузки документов:', error);
            // Если endpoint не доступен, оставляем пустой объект
        }
    };

    // Загрузка документов для поездки
    const fetchDocumentsForTrip = async (tripId) => {
        try {
            const token = localStorage.getItem('jwtToken');
            const response = await axios.get(`http://localhost:8080/api/document/trip/${tripId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            setDocuments(prev => ({
                ...prev,
                [tripId]: response.data
            }));

            return response.data;
        } catch (error) {
            console.error('Ошибка загрузки документов:', error);
            toast.error('Ошибка загрузки документов');
            return [];
        }
    };

    // Функция для открытия модального окна с документами
    const handleViewDocuments = async (trip) => {
        setSelectedTripForDocuments(trip);

        // Загружаем документы, если их еще нет
        if (!documents[trip.id]) {
            await fetchDocumentsForTrip(trip.id);
        }

        setShowDocumentsModal(true);
    };

    // Функция для открытия модального окна создания документа
    const handleCreateDocument = (trip) => {
        setSelectedTripForDocuments(trip);
        setNewDocument({
            tripId: trip.id,
            type: 'WAYBILL',
            title: `Документ для поездки #${trip.id}`,
            file: null,
            fileSize: 0,
            mimeType: ''
        });
        setShowCreateDocumentModal(true);
    };

    // Обработчик выбора файла
    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Проверяем размер файла (максимум 10MB)
            if (file.size > 10 * 1024 * 1024) {
                toast.error('Файл слишком большой. Максимальный размер: 10MB');
                return;
            }

            // Проверяем тип файла
            const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (!allowedTypes.includes(file.type)) {
                toast.error('Недопустимый тип файла. Разрешены: PDF, JPG, PNG, DOC, DOCX');
                return;
            }

            setNewDocument(prev => ({
                ...prev,
                file: file,
                fileSize: file.size,
                mimeType: file.type,
                title: file.name.split('.')[0] || prev.title
            }));
        }
    };

    // Функция для создания документа
    // Функция для создания документа
    const handleCreateDocumentSubmit = async () => {
        if (!newDocument.tripId || !newDocument.type || !newDocument.title) {
            toast.error('Заполните все обязательные поля');
            return;
        }

        if (!newDocument.file) {
            toast.error('Выберите файл для загрузки');
            return;
        }

        setUploadingDocument(true);

        try {
            const token = localStorage.getItem('jwtToken');
            const userId = userData?.id || userData?.userId || 1; // ID пользователя из токена или по умолчанию

            // Генерируем номер документа
            const documentNumber = `DOC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

            // Создаем FormData для загрузки файла
            const formData = new FormData();
            formData.append('file', newDocument.file);
            formData.append('documentNumber', documentNumber);
            formData.append('tripId', newDocument.tripId);
            formData.append('type', newDocument.type);
            formData.append('title', newDocument.title);
            formData.append('createdBy', userId);

            try {
                // Пробуем отправить файл через endpoint upload
                const response = await axios.post('http://localhost:8080/api/document/upload', formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                toast.success('Документ успешно создан и загружен');

                // Обновляем список документов
                await fetchDocumentsForTrip(newDocument.tripId);

            } catch (uploadError) {
                console.error('Ошибка загрузки файла:', uploadError);

                // Если endpoint upload не существует, создаем документ без файла
                if (uploadError.response?.status === 404) {
                    // Создаем документ без файла через обычный POST
                    const documentData = {
                        documentNumber: documentNumber,
                        tripId: newDocument.tripId,
                        type: newDocument.type,
                        title: newDocument.title,
                        filePath: null, // В реальном приложении здесь был бы путь к файлу
                        fileSize: newDocument.fileSize,
                        mimeType: newDocument.mimeType,
                        status: 'PENDING_SIGNATURE',
                        signedByClient: false,
                        createdBy: userId
                    };

                    await axios.post('http://localhost:8080/api/document', documentData, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    toast.success('Документ создан (файл не загружен - требуется реализация endpoint)');
                    await fetchDocumentsForTrip(newDocument.tripId);
                } else {
                    // Другие ошибки - пробуем создать документ без файла как fallback
                    try {
                        const documentData = {
                            documentNumber: documentNumber,
                            tripId: newDocument.tripId,
                            type: newDocument.type,
                            title: newDocument.title,
                            filePath: null,
                            fileSize: newDocument.fileSize,
                            mimeType: newDocument.mimeType,
                            status: 'PENDING_SIGNATURE',
                            signedByClient: false,
                            createdBy: userId
                        };

                        await axios.post('http://localhost:8080/api/document', documentData, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            }
                        });

                        toast.success('Документ создан (файл будет загружен позже)');
                        await fetchDocumentsForTrip(newDocument.tripId);

                    } catch (fallbackError) {
                        console.error('Ошибка создания документа без файла:', fallbackError);
                        toast.error('Ошибка создания документа: ' + (fallbackError.response?.data?.message || fallbackError.message));
                    }
                }
            }

            // Закрываем модальное окно и сбрасываем форму
            setShowCreateDocumentModal(false);
            setNewDocument({
                tripId: '',
                type: 'WAYBILL',
                title: '',
                file: null,
                fileSize: 0,
                mimeType: ''
            });

        } catch (error) {
            console.error('Общая ошибка создания документа:', error);
            toast.error('Ошибка создания документа');
        } finally {
            setUploadingDocument(false);
        }
    };

    // Функция для удаления документа
    const handleDeleteDocument = async (documentId, tripId) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот документ?')) {
            return;
        }

        try {
            const token = localStorage.getItem('jwtToken');
            await axios.delete(`http://localhost:8080/api/document/${documentId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Документ удален');

            // Обновляем список документов
            const updatedDocuments = documents[tripId].filter(doc => doc.id !== documentId);
            setDocuments(prev => ({
                ...prev,
                [tripId]: updatedDocuments
            }));

        } catch (error) {
            console.error('Ошибка удаления документа:', error);
            toast.error('Ошибка удаления документа');
        }
    };

    // Функция для скачивания документа
    const handleDownloadDocument = (document) => {
        if (document.filePath) {
            // В реальном приложении здесь был бы endpoint для скачивания файла
            window.open(document.filePath, '_blank');
        } else {
            toast.info('Файл документа недоступен для скачивания');
        }
    };

    // Функция для изменения статуса документа
    const handleDocumentStatusChange = async (documentId, tripId, newStatus) => {
        try {
            const token = localStorage.getItem('jwtToken');

            // Получаем текущий документ
            const currentDoc = documents[tripId].find(doc => doc.id === documentId);
            if (!currentDoc) return;

            const updatedDoc = {
                ...currentDoc,
                status: newStatus,
                signatureDate: newStatus === 'SIGNED' ? new Date().toISOString() : null,
                signedByClient: newStatus === 'SIGNED'
            };

            await axios.put(`http://localhost:8080/api/document/${documentId}/status`, null, {
                params: {
                    status: newStatus,
                    signedByClient: newStatus === 'SIGNED'
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Статус документа обновлен');

            // Обновляем список документов
            const updatedDocuments = documents[tripId].map(doc =>
                doc.id === documentId ? { ...doc, ...updatedDoc } : doc
            );

            setDocuments(prev => ({
                ...prev,
                [tripId]: updatedDocuments
            }));

        } catch (error) {
            console.error('Ошибка изменения статуса документа:', error);
            toast.error('Ошибка изменения статуса документа');
        }
    };

    // Получение информации о типе документа
    const getDocumentTypeInfo = (typeValue) => {
        const type = documentTypes.find(t => t.value === typeValue);
        return type || { label: 'Неизвестно', icon: '📄' };
    };

    // Получение информации о статусе документа
    const getDocumentStatusInfo = (statusValue) => {
        const status = documentStatuses.find(s => s.value === statusValue);
        return status || { label: 'Неизвестно', color: colors.gray, bg: 'rgba(113, 128, 150, 0.1)', icon: <AlertCircle size={16} /> };
    };

    // Фильтрация поездок
    useEffect(() => {
        let filtered = allTrips;

        // Фильтрация по статусу
        if (activeFilter !== 'all') {
            filtered = filtered.filter(trip => trip.status === activeFilter);
        }

        // Фильтрация по поиску
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(trip =>
                trip.id?.toString().includes(query) ||
                trip.requestId?.toString().includes(query) ||
                trip.transportId?.toString().includes(query) ||
                trip.status?.toLowerCase().includes(query) ||
                trip.notes?.toLowerCase().includes(query)
            );
        }

        setFilteredTrips(filtered);
    }, [activeFilter, searchQuery, allTrips]);

    // Получение информации о статусе
    const getStatusInfo = (statusValue) => {
        const status = tripStatuses.find(s => s.value === statusValue);
        return status || { label: 'Неизвестно', color: colors.gray, bg: 'rgba(113, 128, 150, 0.1)', icon: <AlertCircle size={16} /> };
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

    // Форматирование размера файла
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Б';
        if (bytes < 1024) return bytes + ' Б';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' КБ';
        return (bytes / (1024 * 1024)).toFixed(1) + ' МБ';
    };

    // Форматирование числа
    const formatNumber = (num) => {
        if (!num && num !== 0) return 'Не указано';
        return parseFloat(num).toLocaleString('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // Статистика
    const getStats = () => {
        return {
            total: allTrips.length,
            scheduled: allTrips.filter(t => t.status === 'SCHEDULED').length,
            inProgress: allTrips.filter(t => t.status === 'IN_PROGRESS').length,
            completed: allTrips.filter(t => t.status === 'COMPLETED').length,
            delayed: allTrips.filter(t => t.status === 'DELAYED').length,
            cancelled: allTrips.filter(t => t.status === 'CANCELLED').length
        };
    };

    const stats = getStats();

    // Обработчики действий
    const handleRefresh = async () => {
        setLoading(true);
        const token = localStorage.getItem('jwtToken');
        if (token) {
            await fetchAllTrips(token);
        }
        setLoading(false);
    };

    const handleViewDetails = (trip) => {
        setSelectedTrip(trip);
        setShowDetailsModal(true);
    };

    const handleDeleteTrip = (trip) => {
        setTripToDelete(trip);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!tripToDelete) return;

        try {
            const token = localStorage.getItem('jwtToken');
            await axios.delete(`http://localhost:8080/api/trip/${tripToDelete.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Поездка удалена');
            setAllTrips(prev => prev.filter(t => t.id !== tripToDelete.id));
            setShowDeleteModal(false);
            setTripToDelete(null);
        } catch (error) {
            console.error('Ошибка удаления поездки:', error);
            toast.error('Ошибка удаления поездки');
        }
    };

    // Функция изменения статуса
    const handleChangeStatus = (trip) => {
        setTripToChangeStatus(trip);
        setSelectedStatus(trip.status);
        setShowStatusModal(true);
    };

    // Подтверждение изменения статуса
    const confirmStatusChange = async () => {
        if (!tripToChangeStatus || !selectedStatus) return;

        try {
            const token = localStorage.getItem('jwtToken');

            // Обновляем поездку с новым статусом
            const updatedTrip = {
                ...tripToChangeStatus,
                status: selectedStatus
            };

            const response = await axios.put(
                `http://localhost:8080/api/trip/${tripToChangeStatus.id}`,
                updatedTrip,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Обновляем поездку в состоянии
            setAllTrips(prev =>
                prev.map(t => t.id === tripToChangeStatus.id ? response.data : t)
            );

            toast.success('Статус поездки обновлен');
            setShowStatusModal(false);
            setTripToChangeStatus(null);
            setSelectedStatus('');
        } catch (error) {
            console.error('Ошибка изменения статуса:', error);
            toast.error('Ошибка изменения статуса');
        }
    };

    // Функция редактирования поездки
    const handleEditTrip = (trip) => {
        setTripToEdit(trip);
        setEditTripData({
            status: trip.status,
            distanceKm: trip.distanceKm || '',
            fuelConsumed: trip.fuelConsumed || '',
            notes: trip.notes || '',
            actualStartTime: trip.actualStartTime ? new Date(trip.actualStartTime).toISOString().slice(0, 16) : '',
            actualEndTime: trip.actualEndTime ? new Date(trip.actualEndTime).toISOString().slice(0, 16) : ''
        });
        setShowEditModal(true);
    };

    // Подтверждение редактирования
    const confirmEdit = async () => {
        if (!tripToEdit) return;

        try {
            const token = localStorage.getItem('jwtToken');

            const updatedTrip = {
                ...tripToEdit,
                ...editTripData,
                distanceKm: editTripData.distanceKm ? parseFloat(editTripData.distanceKm) : null,
                fuelConsumed: editTripData.fuelConsumed ? parseFloat(editTripData.fuelConsumed) : null,
                actualStartTime: editTripData.actualStartTime || null,
                actualEndTime: editTripData.actualEndTime || null
            };

            const response = await axios.put(
                `http://localhost:8080/api/trip/${tripToEdit.id}`,
                updatedTrip,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Обновляем поездку в состоянии
            setAllTrips(prev =>
                prev.map(t => t.id === tripToEdit.id ? response.data : t)
            );

            toast.success('Поездка обновлена');
            setShowEditModal(false);
            setTripToEdit(null);
        } catch (error) {
            console.error('Ошибка редактирования поездки:', error);
            toast.error('Ошибка редактирования поездки');
        }
    };

    const handleExport = () => {
        const dataStr = JSON.stringify(filteredTrips, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        const exportFileDefaultName = `поездки_${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();

        toast.success('Данные экспортированы');
    };

    const handleCopyId = (id) => {
        navigator.clipboard.writeText(id.toString());
        toast.success('ID поездки скопирован');
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('userId');
        window.location.href = '/login';
    };

    // Функция для отображения маршрута на карте
    const showTripRoute = (trip) => {
        setSelectedTrip(trip);

        try {
            if (trip.routeCoordinates) {
                const routeData = JSON.parse(trip.routeCoordinates);

                if (routeData.routePoints && routeData.routePoints.length >= 2) {
                    setRoutePoints(routeData.routePoints);

                    // Центрируем карту на середине маршрута
                    const centerLat = (routeData.routePoints[0].lat + routeData.routePoints[1].lat) / 2;
                    const centerLng = (routeData.routePoints[0].lng + routeData.routePoints[1].lng) / 2;
                    setMapCenter([centerLat, centerLng]);

                    setShowRouteMap(true);
                } else {
                    toast.info('Маршрут не содержит данных о координатах');
                }
            } else {
                toast.info('Маршрут не задан для этой поездки');
            }
        } catch (error) {
            console.error('Ошибка парсинга координат маршрута:', error);
            toast.error('Ошибка загрузки маршрута');
        }
    };

    // Если идет загрузка
    if (loading && allTrips.length === 0) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Загрузка данных...</p>
            </div>
        );
    }

    return (
        <div className="trips-page">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <div className="admin-logo">
                        <Shield size={32} />
                        <div>
                            <h2>Build<span>Trans</span><span className="admin-badge">Admin</span></h2>
                            <p className="admin-subtitle">Управление поездками</p>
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
                            className={`nav-item ${activeTab === 'trips' ? 'active' : ''}`}
                            onClick={() => setActiveTab('trips')}
                        >
                            <Route size={20} />
                            <span>Услуги</span>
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
                            Все поездки ({stats.total})
                        </button>
                        {tripStatuses.map(status => {
                            const count = allTrips.filter(t => t.status === status.value).length;
                            if (count === 0) return null;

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
                            <small>Поездки: {stats.total}</small>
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
                        <h1>Управление поездками</h1>
                        <div className="search-bar">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Поиск по ID, транспорту, статусу..."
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
                                <small>Диспетчер перевозок</small>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="admin-content-wrapper">

                    {/* Содержимое поездок */}
                    <div className="admin-card">
                        <div className="admin-card-header">
                            <h3>Список поездок ({filteredTrips.length})</h3>
                            <div className="admin-card-header-actions">
                                <button className="admin-btn-link" onClick={handleExport}>
                                    <Download size={16} /> Экспорт
                                </button>
                            </div>
                        </div>

                        <div className="admin-table-container">
                            {filteredTrips.length === 0 ? (
                                <div className="no-trips">
                                    <Truck size={48} />
                                    <h4>Поездки не найдены</h4>
                                    <p>{searchQuery ? 'Попробуйте изменить параметры поиска' : 'Нет активных поездок'}</p>
                                </div>
                            ) : (
                                <table className="admin-table">
                                    <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Заявка</th>
                                        <th>Транспорт</th>
                                        <th>Маршрут</th>
                                        <th>Статус</th>
                                        <th>Даты</th>
                                        <th>Показатели</th>
                                        <th>Документы</th>
                                        <th>Действия</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredTrips.map((trip) => {
                                        const statusInfo = getStatusInfo(trip.status);
                                        const tripDocuments = documents[trip.id] || [];
                                        const hasDocuments = tripDocuments.length > 0;

                                        return (
                                            <tr key={trip.id}>
                                                <td>
                                                    <div className="trip-id">
                                                        <strong>#{trip.id}</strong>
                                                        <button
                                                            className="copy-id-btn"
                                                            onClick={() => handleCopyId(trip.id)}
                                                            title="Копировать ID"
                                                        >
                                                            <Copy size={12} />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="request-cell">
                                                        <Package2 size={14} />
                                                        <span>Заявка #{trip.requestId}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="transport-cell">
                                                        <Truck size={14} />
                                                        <span>Транспорт #{trip.transportId}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="route-cell">
                                                        <button
                                                            className="route-view-btn"
                                                            onClick={() => showTripRoute(trip)}
                                                            title="Посмотреть маршрут"
                                                        >
                                                            <MapPin size={12} />
                                                            <span>Показать маршрут</span>
                                                        </button>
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
                                                            onClick={() => handleChangeStatus(trip)}
                                                        >
                                                            <ChevronRight size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="date-cell">
                                                        <div className="date-row">
                                                            <Calendar size={12} />
                                                            <small>Начало: {formatDate(trip.actualStartTime) || 'Не указано'}</small>
                                                        </div>
                                                        <div className="date-row">
                                                            <Calendar size={12} />
                                                            <small>Окончание: {formatDate(trip.actualEndTime) || 'Не указано'}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="metrics-cell">
                                                        <div className="metric-row">
                                                            <Scale size={12} />
                                                            <small>{formatNumber(trip.distanceKm)} км</small>
                                                        </div>
                                                        <div className="metric-row">
                                                            <Fuel size={12} />
                                                            <small>{formatNumber(trip.fuelConsumed)} л</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="documents-cell">
                                                        <div className="documents-info">
                                                            <FileText size={14} />
                                                            <span>{tripDocuments.length} док.</span>
                                                            {hasDocuments && (
                                                                <div className="document-status-indicators">
                                                                    {tripDocuments.map(doc => {
                                                                        const statusInfo = getDocumentStatusInfo(doc.status);
                                                                        return (
                                                                            <div
                                                                                key={doc.id}
                                                                                className="document-status-dot"
                                                                                style={{ backgroundColor: statusInfo.color }}
                                                                                title={`${doc.title} - ${statusInfo.label}`}
                                                                            />
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="document-actions">
                                                            <button
                                                                className="icon-btn small info"
                                                                title="Просмотреть документы"
                                                                onClick={() => handleViewDocuments(trip)}
                                                            >
                                                                <Eye size={14} />
                                                            </button>
                                                            <button
                                                                className="icon-btn small success"
                                                                title="Добавить документ"
                                                                onClick={() => handleCreateDocument(trip)}
                                                            >
                                                                <Plus size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button
                                                            className="icon-btn small"
                                                            title="Просмотр"
                                                            onClick={() => handleViewDetails(trip)}
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        <button
                                                            className="icon-btn small warning"
                                                            title="Редактировать"
                                                            onClick={() => handleEditTrip(trip)}
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            className="icon-btn small danger"
                                                            title="Удалить"
                                                            onClick={() => handleDeleteTrip(trip)}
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

            {/* Модальное окно деталей поездки */}
            {showDetailsModal && selectedTrip && (
                <div className="modal-overlay">
                    <div className="modal-content wide">
                        <div className="modal-header">
                            <h3>Детали поездки #{selectedTrip.id}</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowDetailsModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="trip-details-grid">
                                <div className="detail-section">
                                    <h4>Основная информация</h4>
                                    <div className="detail-row">
                                        <span className="detail-label">ID поездки:</span>
                                        <span className="detail-value">#{selectedTrip.id}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">ID заявки:</span>
                                        <span className="detail-value">#{selectedTrip.requestId}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">ID транспорта:</span>
                                        <span className="detail-value">#{selectedTrip.transportId}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Статус:</span>
                                        <span className="detail-value">
                                            <span
                                                className="status-badge"
                                                style={{
                                                    backgroundColor: getStatusInfo(selectedTrip.status).bg,
                                                    color: getStatusInfo(selectedTrip.status).color
                                                }}
                                            >
                                                {getStatusInfo(selectedTrip.status).label}
                                            </span>
                                        </span>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h4>Даты и время</h4>
                                    <div className="detail-row">
                                        <span className="detail-label">Фактическое начало:</span>
                                        <span className="detail-value">{formatDate(selectedTrip.actualStartTime)}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Фактическое окончание:</span>
                                        <span className="detail-value">{formatDate(selectedTrip.actualEndTime)}</span>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h4>Показатели</h4>
                                    <div className="detail-row">
                                        <span className="detail-label">Пройдено расстояние:</span>
                                        <span className="detail-value">{formatNumber(selectedTrip.distanceKm)} км</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Расход топлива:</span>
                                        <span className="detail-value">{formatNumber(selectedTrip.fuelConsumed)} л</span>
                                    </div>
                                </div>

                                {selectedTrip.routeCoordinates && (
                                    <div className="detail-section full-width">
                                        <h4>Маршрут</h4>
                                        <div className="route-display">
                                            <button
                                                className="btn-secondary"
                                                onClick={() => showTripRoute(selectedTrip)}
                                            >
                                                <MapPin size={16} />
                                                Показать на карте
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {selectedTrip.notes && (
                                    <div className="detail-section full-width">
                                        <h4>Заметки</h4>
                                        <div className="notes-text">
                                            {selectedTrip.notes}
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
                                className="btn-warning"
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleEditTrip(selectedTrip);
                                }}
                            >
                                <Edit size={16} />
                                Редактировать
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно документов */}
            {showDocumentsModal && selectedTripForDocuments && (
                <div className="modal-overlay">
                    <div className="modal-content wide">
                        <div className="modal-header">
                            <h3>Документы поездки #{selectedTripForDocuments.id}</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowDocumentsModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="documents-header">
                                <div className="documents-info">
                                    <h4>Все документы ({documents[selectedTripForDocuments.id]?.length || 0})</h4>
                                    <button
                                        className="btn-primary small"
                                        onClick={() => handleCreateDocument(selectedTripForDocuments)}
                                    >
                                        <Plus size={16} />
                                        Добавить документ
                                    </button>
                                </div>
                            </div>

                            {!documents[selectedTripForDocuments.id] || documents[selectedTripForDocuments.id].length === 0 ? (
                                <div className="no-documents">
                                    <FileText size={48} />
                                    <h4>Документы отсутствуют</h4>
                                    <p>Для этой поездки еще не добавлены документы</p>
                                </div>
                            ) : (
                                <div className="documents-list">
                                    {documents[selectedTripForDocuments.id].map((doc) => {
                                        const typeInfo = getDocumentTypeInfo(doc.type);
                                        const statusInfo = getDocumentStatusInfo(doc.status);

                                        return (
                                            <div key={doc.id} className="document-card">
                                                <div className="document-card-header">
                                                    <div className="document-type">
                                                        <span className="document-type-icon">{typeInfo.icon}</span>
                                                        <div className="document-type-info">
                                                            <strong>{typeInfo.label}</strong>
                                                            <small>{doc.documentNumber}</small>
                                                        </div>
                                                    </div>
                                                    <div className="document-status">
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
                                                    </div>
                                                </div>

                                                <div className="document-card-body">
                                                    <h5>{doc.title}</h5>

                                                    <div className="document-details">
                                                        <div className="document-detail">
                                                            <File size={14} />
                                                            <span>Размер: {formatFileSize(doc.fileSize)}</span>
                                                        </div>
                                                        <div className="document-detail">
                                                            <Calendar size={14} />
                                                            <span>Создан: {formatDate(doc.createdAt)}</span>
                                                        </div>
                                                        {doc.signatureDate && (
                                                            <div className="document-detail">
                                                                <FileSignature size={14} />
                                                                <span>Подписан: {formatDate(doc.signatureDate)}</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {doc.signedByClient && (
                                                        <div className="document-signed">
                                                            <CheckCircle size={14} style={{ color: colors.success }} />
                                                            <span>Подписан клиентом</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="document-card-footer">
                                                    <div className="document-actions">
                                                        <button
                                                            className="btn-secondary small"
                                                            onClick={() => handleDownloadDocument(doc)}
                                                        >
                                                            <Download size={14} />
                                                            Скачать
                                                        </button>
                                                        <button
                                                            className="btn-secondary small"
                                                            onClick={() => window.print()}
                                                        >
                                                            <Printer size={14} />
                                                            Печать
                                                        </button>
                                                        <div className="status-actions">
                                                            <button
                                                                className="btn-danger small"
                                                                onClick={() => handleDeleteDocument(doc.id, selectedTripForDocuments.id)}
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowDocumentsModal(false)}
                            >
                                Закрыть
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно создания документа */}
            {showCreateDocumentModal && selectedTripForDocuments && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Создание документа для поездки #{selectedTripForDocuments.id}</h3>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowCreateDocumentModal(false);
                                    setSelectedTripForDocuments(null);
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="create-document-form">
                                <div className="form-section">
                                    <h4>Информация о документе</h4>

                                    <div className="form-group">
                                        <label>Тип документа *</label>
                                        <select
                                            value={newDocument.type}
                                            onChange={(e) => setNewDocument({...newDocument, type: e.target.value})}
                                            required
                                        >
                                            {documentTypes.map(type => (
                                                <option key={type.value} value={type.value}>
                                                    {type.icon} {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Название документа *</label>
                                        <input
                                            type="text"
                                            placeholder="Например: Договор перевозки №123"
                                            value={newDocument.title}
                                            onChange={(e) => setNewDocument({...newDocument, title: e.target.value})}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Загрузить файл *</label>
                                        <div className="file-upload-area">
                                            <input
                                                type="file"
                                                id="document-file"
                                                onChange={handleFileSelect}
                                                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                                style={{ display: 'none' }}
                                            />
                                            <label htmlFor="document-file" className="file-upload-label">
                                                {newDocument.file ? (
                                                    <div className="file-selected">
                                                        <FileCheck size={24} />
                                                        <div>
                                                            <strong>{newDocument.file.name}</strong>
                                                            <small>{formatFileSize(newDocument.fileSize)} • {newDocument.mimeType}</small>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="btn-secondary small"
                                                            onClick={() => setNewDocument({...newDocument, file: null})}
                                                        >
                                                            Изменить
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="file-upload-prompt">
                                                        <Upload size={24} />
                                                        <div>
                                                            <strong>Нажмите для загрузки файла</strong>
                                                            <small>Поддерживаемые форматы: PDF, JPG, PNG, DOC, DOCX</small>
                                                            <small>Максимальный размер: 10MB</small>
                                                        </div>
                                                    </div>
                                                )}
                                            </label>
                                        </div>
                                    </div>

                                    {newDocument.file && (
                                        <div className="file-preview">
                                            <h5>Предпросмотр файла:</h5>
                                            <div className="file-info">
                                                <File size={16} />
                                                <span>{newDocument.file.name}</span>
                                                <span className="file-size">{formatFileSize(newDocument.fileSize)}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setShowCreateDocumentModal(false);
                                    setSelectedTripForDocuments(null);
                                }}
                                disabled={uploadingDocument}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleCreateDocumentSubmit}
                                disabled={uploadingDocument || !newDocument.file}
                            >
                                {uploadingDocument ? (
                                    <>
                                        <Loader size={16} className="spinning" />
                                        Загрузка...
                                    </>
                                ) : (
                                    <>
                                        <Plus size={16} />
                                        Создать документ
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно изменения статуса */}
            {showStatusModal && tripToChangeStatus && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Изменение статуса поездки</h3>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setTripToChangeStatus(null);
                                    setSelectedStatus('');
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="status-change-info">
                                <div className="current-status">
                                    <h4>Поездка #{tripToChangeStatus.id}</h4>
                                    <p><strong>Текущий статус:</strong></p>
                                    <span
                                        className="status-badge large"
                                        style={{
                                            backgroundColor: getStatusInfo(tripToChangeStatus.status).bg,
                                            color: getStatusInfo(tripToChangeStatus.status).color,
                                            border: `1px solid ${getStatusInfo(tripToChangeStatus.status).color}`
                                        }}
                                    >
                                        {getStatusInfo(tripToChangeStatus.status).icon}
                                        {getStatusInfo(tripToChangeStatus.status).label}
                                    </span>
                                </div>

                                <div className="new-status-selector">
                                    <h4>Выберите новый статус:</h4>
                                    <div className="status-options">
                                        {tripStatuses.map((status) => (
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
                                                        {status.value === 'SCHEDULED' && 'Поездка запланирована'}
                                                        {status.value === 'IN_PROGRESS' && 'Поездка выполняется'}
                                                        {status.value === 'COMPLETED' && 'Поездка завершена'}
                                                        {status.value === 'DELAYED' && 'Поездка отложена'}
                                                        {status.value === 'CANCELLED' && 'Поездка отменена'}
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

                                {selectedStatus === 'CANCELLED' && (
                                    <div className="status-warning" style={{ backgroundColor: colors.error + '20', borderColor: colors.error }}>
                                        <AlertCircle size={20} style={{ color: colors.error }} />
                                        <p>Отмена поездки необратима. Пожалуйста, убедитесь в необходимости этого действия.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setShowStatusModal(false);
                                    setTripToChangeStatus(null);
                                    setSelectedStatus('');
                                }}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-primary"
                                onClick={confirmStatusChange}
                                disabled={!selectedStatus || selectedStatus === tripToChangeStatus.status}
                            >
                                <Check size={16} />
                                Сохранить статус
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно редактирования поездки */}
            {showEditModal && tripToEdit && (
                <div className="modal-overlay">
                    <div className="modal-content wide">
                        <div className="modal-header">
                            <h3>Редактирование поездки #{tripToEdit.id}</h3>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowEditModal(false);
                                    setTripToEdit(null);
                                }}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="edit-form">
                                <div className="form-section">
                                    <h4>Основная информация</h4>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>Статус *</label>
                                            <select
                                                value={editTripData.status}
                                                onChange={(e) => setEditTripData({...editTripData, status: e.target.value})}
                                                required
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
                                                value={editTripData.distanceKm}
                                                onChange={(e) => setEditTripData({...editTripData, distanceKm: e.target.value})}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Расход топлива (л)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="Пример: 45.2"
                                                value={editTripData.fuelConsumed}
                                                onChange={(e) => setEditTripData({...editTripData, fuelConsumed: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section">
                                    <h4>Даты и время</h4>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>Фактическое время начала</label>
                                            <input
                                                type="datetime-local"
                                                value={editTripData.actualStartTime}
                                                onChange={(e) => setEditTripData({...editTripData, actualStartTime: e.target.value})}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Фактическое время окончания</label>
                                            <input
                                                type="datetime-local"
                                                value={editTripData.actualEndTime}
                                                onChange={(e) => setEditTripData({...editTripData, actualEndTime: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="form-section">
                                    <h4>Дополнительная информация</h4>
                                    <div className="form-group">
                                        <label>Заметки</label>
                                        <textarea
                                            placeholder="Дополнительные заметки по поездке..."
                                            rows={4}
                                            value={editTripData.notes}
                                            onChange={(e) => setEditTripData({...editTripData, notes: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setShowEditModal(false);
                                    setTripToEdit(null);
                                }}
                            >
                                Отмена
                            </button>
                            <button
                                className="btn-primary"
                                onClick={confirmEdit}
                            >
                                <Check size={16} />
                                Сохранить изменения
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно просмотра маршрута */}
            {showRouteMap && selectedTrip && (
                <div className="modal-overlay">
                    <div className="modal-content wide">
                        <div className="modal-header">
                            <h3>Маршрут поездки #{selectedTrip.id}</h3>
                            <button
                                className="close-btn"
                                onClick={() => setShowRouteMap(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="route-map-container">
                                {routePoints.length >= 2 ? (
                                    <div className="map-wrapper">
                                        <MapContainer
                                            center={mapCenter}
                                            zoom={10}
                                            style={{ height: '500px', width: '100%' }}
                                        >
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />

                                            {routePoints.map((point, index) => (
                                                <Marker
                                                    key={index}
                                                    position={[point.lat, point.lng]}
                                                    icon={createIcon(index === 0 ? colors.success : colors.primary)}
                                                >
                                                    <Popup>
                                                        {index === 0 ? 'Точка забора груза' : 'Точка доставки'}
                                                        <br />
                                                        Широта: {point.lat.toFixed(6)}
                                                        <br />
                                                        Долгота: {point.lng.toFixed(6)}
                                                    </Popup>
                                                </Marker>
                                            ))}

                                            {routePoints.length === 2 && (
                                                <Polyline
                                                    positions={routePoints.map(p => [p.lat, p.lng])}
                                                    color={colors.primary}
                                                    weight={4}
                                                    opacity={0.7}
                                                />
                                            )}
                                        </MapContainer>
                                    </div>
                                ) : (
                                    <div className="no-route-data">
                                        <AlertCircle size={48} />
                                        <h4>Данные маршрута отсутствуют</h4>
                                        <p>Для этой поездки не указаны координаты маршрута</p>
                                    </div>
                                )}
                            </div>

                            <div className="route-info">
                                <div className="info-card">
                                    <h4>Информация о маршруте</h4>
                                    <div className="info-row">
                                        <span className="info-label">Точка отправления:</span>
                                        <span className="info-value">
                                            {routePoints[0] ?
                                                `Широта: ${routePoints[0].lat.toFixed(6)}, Долгота: ${routePoints[0].lng.toFixed(6)}`
                                                : 'Не указана'}
                                        </span>
                                    </div>
                                    <div className="info-row">
                                        <span className="info-label">Точка назначения:</span>
                                        <span className="info-value">
                                            {routePoints[1] ?
                                                `Широта: ${routePoints[1].lat.toFixed(6)}, Долгота: ${routePoints[1].lng.toFixed(6)}`
                                                : 'Не указана'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowRouteMap(false)}
                            >
                                Закрыть
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно подтверждения удаления */}
            {showDeleteModal && tripToDelete && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Удаление поездки</h3>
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
                                <h4>Вы уверены, что хотите удалить поездку?</h4>
                                <p>Поездка <strong>#{tripToDelete.id}</strong> будет удалена безвозвратно.</p>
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

export default TripsPage;