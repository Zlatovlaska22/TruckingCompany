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
    FileText,
    Home,
    Bell,
    Search,
    User,
    LogOut,
    CheckCircle,
    XCircle,
    Eye,
    AlertCircle,
    Check,
    Route,
    Loader,
    Navigation,
    Fuel,
    Scale,
    File,
    FileCheck,
    FileX,
    FileSignature,
    Download,
    Printer,
    Filter,
    RefreshCw,
    ChevronRight,
    Shield,
    Activity,
    MessageSquare,
    Settings,
    Plus,
    CreditCard,
    DollarSign,
    Lock,
    ShieldCheck,
    Calendar as CalendarIcon,
    Wallet
} from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
import './css/ClientTripsPage.css';
import { useNavigate } from "react-router-dom";

// Настройка PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const ClientTripsPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [trips, setTrips] = useState([]);
    const [filteredTrips, setFilteredTrips] = useState([]);
    const [userData, setUserData] = useState(null);
    const [userName, setUserName] = useState("Загрузка...");
    const [activeTab, setActiveTab] = useState('trips');
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTrip, setSelectedTrip] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showDocumentsModal, setShowDocumentsModal] = useState(false);
    const [documents, setDocuments] = useState({});
    const [selectedTripForDocuments, setSelectedTripForDocuments] = useState(null);
    const [signingDocument, setSigningDocument] = useState(false);
    const [notifications, setNotifications] = useState(1);
    const [payments, setPayments] = useState({});
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedTripForPayment, setSelectedTripForPayment] = useState(null);
    const [paymentLoading, setPaymentLoading] = useState(false);

    // Состояния для оплаты
    const [paymentData, setPaymentData] = useState({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardHolder: '',
        amount: '100.00',
        paymentMethod: 'BANK_CARD'
    });

    // Состояния для PDF viewer
    const [showDocumentViewer, setShowDocumentViewer] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [pdfError, setPdfError] = useState(false);
    const [loadingPdf, setLoadingPdf] = useState(false);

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

    // Статусы поездок
    const tripStatuses = [
        { value: 'SCHEDULED', label: 'Запланировано', color: colors.info, bg: 'rgba(49, 130, 206, 0.1)', icon: <Calendar size={16} /> },
        { value: 'IN_PROGRESS', label: 'В процессе', color: colors.primary, bg: 'rgba(240, 180, 41, 0.1)', icon: <Truck size={16} /> },
        { value: 'COMPLETED', label: 'Завершено', color: colors.success, bg: 'rgba(56, 161, 105, 0.1)', icon: <Check size={16} /> },
        { value: 'DELAYED', label: 'Отложено', color: colors.warning, bg: 'rgba(214, 158, 46, 0.1)', icon: <Clock size={16} /> },
        { value: 'CANCELLED', label: 'Отменено', color: colors.error, bg: 'rgba(229, 62, 62, 0.1)', icon: <XCircle size={16} /> }
    ];

    // Типы документов
    const documentTypes = [
        { value: 'WAYBILL', label: 'ТТН', icon: '📋', fullName: 'Товарно-транспортная накладная' },
        { value: 'CONTRACT', label: 'Договор', icon: '📝', fullName: 'Договор перевозки' },
        { value: 'CONSIGNMENT_NOTE', label: 'Накладная', icon: '📄', fullName: 'Накладная' }
    ];

    // Статусы документов
    const documentStatuses = [
        { value: 'PENDING_SIGNATURE', label: 'Ожидает подписи', color: colors.warning, bg: 'rgba(214, 158, 46, 0.1)', icon: <FileSignature size={16} /> },
        { value: 'SIGNED', label: 'Подписан', color: colors.success, bg: 'rgba(56, 161, 105, 0.1)', icon: <FileCheck size={16} /> },
        { value: 'REJECTED', label: 'Отклонен', color: colors.error, bg: 'rgba(229, 62, 62, 0.1)', icon: <FileX size={16} /> }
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

    // Функция для получения платежей по tripId
    const fetchPaymentsForTrip = async (tripId) => {
        try {
            const token = localStorage.getItem('jwtToken');

            const response = await axios.get(
                `http://localhost:8080/api/payments/trip/${tripId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            setPayments(prev => ({
                ...prev,
                [tripId]: response.data
            }));

            return response.data;

        } catch (error) {
            console.error('Ошибка загрузки платежей:', error);
            return [];
        }
    };

// Функция для открытия модального окна оплаты - упрощаем
    const handleOpenPaymentModal = async (trip) => {
        setSelectedTripForPayment(trip);

        // Устанавливаем фиксированную сумму 100 рублей
        setPaymentData(prev => ({
            ...prev,
            amount: '100.00' // Фиксированная сумма
        }));

        setShowPaymentModal(true);
    };
    // Функция для обработки оплаты
    const handlePaymentSubmit = async (e) => {
        e.preventDefault();

        if (!validateCardData()) {
            return;
        }

        setPaymentLoading(true);

        try {
            const token = localStorage.getItem('jwtToken');
            const paymentRequest = {
                tripId: selectedTripForPayment.id,
                paymentAmount: paymentData.amount,
                paymentMethod: paymentData.paymentMethod,
                notes: `Оплата по карте ****${paymentData.cardNumber.slice(-4)}`,
                transactionId: `TRX${Date.now()}${Math.floor(Math.random() * 1000)}`,
                paymentStatus: 'COMPLETED', // Устанавливаем статус сразу как COMPLETED
                createdAt: new Date().toISOString()
            };

            const response = await axios.post('http://localhost:8080/api/payments', paymentRequest, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // Имитация успешной оплаты
            setTimeout(() => {
                setPaymentLoading(false);
                toast.success('Оплата успешно выполнена!');
                setShowPaymentModal(false);
                resetPaymentForm();

                // Обновляем информацию о платежах
                fetchPaymentsForTrip(selectedTripForPayment.id);

                // Показываем чек
                toast.info(
                    <div>
                        <strong>Чек об оплате</strong>
                        <br />
                        Сумма: {paymentData.amount} BYN
                        <br />
                        Транзакция: {paymentRequest.transactionId}
                        <br />
                        Статус: Успешно
                    </div>,
                    { autoClose: 5000 }
                );
            }, 1500);

        } catch (error) {
            setPaymentLoading(false);
            console.error('Ошибка оплаты:', error);
            toast.error('Ошибка при выполнении оплаты');
        }
    };

    // Валидация данных карты
    const validateCardData = () => {
        // Проверка номера карты (алгоритм Луна)
        const cardNumber = paymentData.cardNumber.replace(/\s/g, '');
        if (!luhnCheck(cardNumber)) {
            toast.error('Некорректный номер карты');
            return false;
        }

        // Проверка срока действия
        if (!validateExpiryDate(paymentData.expiryDate)) {
            toast.error('Неверный срок действия карты');
            return false;
        }

        // Проверка CVV
        if (!/^\d{3,4}$/.test(paymentData.cvv)) {
            toast.error('Неверный CVV код');
            return false;
        }

        // Проверка суммы
        if (!paymentData.amount || parseFloat(paymentData.amount) <= 0) {
            toast.error('Введите корректную сумму оплаты');
            return false;
        }

        return true;
    };

    // Алгоритм Луна для проверки номера карты
    const luhnCheck = (cardNumber) => {
        let sum = 0;
        let isEven = false;

        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber.charAt(i), 10);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    };

    // Проверка срока действия карты
    const validateExpiryDate = (expiryDate) => {
        const [month, year] = expiryDate.split('/');
        if (!month || !year || month.length !== 2 || year.length !== 2) {
            return false;
        }

        const currentYear = new Date().getFullYear() % 100;
        const currentMonth = new Date().getMonth() + 1;

        const expMonth = parseInt(month, 10);
        const expYear = parseInt(year, 10);

        if (expMonth < 1 || expMonth > 12) {
            return false;
        }

        if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
            return false;
        }

        return true;
    };

    // Маски для ввода
    const handleCardNumberChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.substring(0, 16);

        // Добавляем пробелы каждые 4 цифры
        const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');

        setPaymentData(prev => ({
            ...prev,
            cardNumber: formattedValue
        }));
    };

    const handleExpiryDateChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        value = value.substring(0, 5);

        setPaymentData(prev => ({
            ...prev,
            expiryDate: value
        }));
    };

    const handleCvvChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.substring(0, 4);

        setPaymentData(prev => ({
            ...prev,
            cvv: value
        }));
    };

    // Сброс формы оплаты
    const resetPaymentForm = () => {
        setPaymentData({
            cardNumber: '',
            expiryDate: '',
            cvv: '',
            cardHolder: '',
            amount: '',
            paymentMethod: 'BANK_CARD'
        });
    };

    const getPaymentStatusForTrip = (tripId) => {
        const tripPayments = payments[tripId] || [];

        // Если нет записей — точно не оплачено
        if (tripPayments.length === 0 || tripPayments.every(p => !p.paymentStatus)) {
            return {
                status: 'UNPAID',
                label: 'Не оплачено',
                color: colors.error,
                icon: <XCircle size={16} />
            };
        }

        const hasCompletedPayment = tripPayments.some(p =>
            p.paymentStatus === 'COMPLETED'
        );

        const hasPendingPayment = tripPayments.some(p =>
            p.paymentStatus === 'PENDING'
        );

        const hasFailedPayment = tripPayments.some(p =>
            p.paymentStatus === 'FAILED'
        );

        if (hasCompletedPayment) {
            return {
                status: 'COMPLETED',
                label: 'Оплачено',
                color: colors.success,
                icon: <CheckCircle size={16} />
            };
        }

        if (hasPendingPayment) {
            return {
                status: 'PENDING',
                label: 'Ожидает оплаты',
                color: colors.warning,
                icon: <Clock size={16} />
            };
        }

        if (hasFailedPayment) {
            return {
                status: 'FAILED',
                label: 'Ошибка оплаты',
                color: colors.error,
                icon: <XCircle size={16} />
            };
        }

        return {
            status: 'UNPAID',
            label: 'Не оплачено',
            color: colors.error,
            icon: <XCircle size={16} />
        };
    };

    // Обработчик успешной загрузки PDF
    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
        setLoadingPdf(false);
    }

    // Обработчик ошибки загрузки PDF
    function onDocumentLoadError(error) {
        console.error('Ошибка загрузки PDF:', error);
        setPdfError(true);
        setLoadingPdf(false);
    }

    // Функции для навигации по страницам PDF
    const goToPrevPage = () => {
        setPageNumber(prevPageNumber => Math.max(prevPageNumber - 1, 1));
    };

    const goToNextPage = () => {
        setPageNumber(prevPageNumber => Math.min(prevPageNumber + 1, numPages));
    };

    // Получение данных пользователя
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

                    // Устанавливаем имя пользователя
                    if (decodedData.username) {
                        setUserName(decodedData.username);
                    } else if (decodedData.sub) {
                        setUserName(decodedData.sub);
                    } else if (decodedData.email) {
                        setUserName(decodedData.email.split('@')[0]);
                    }

                    // Загружаем поездки клиента
                    await fetchClientTrips(token, decodedData);

                    // Загружаем платежи
                    const tripsData = await fetchClientTrips(token, decodedData);
                    if (tripsData && tripsData.length > 0) {
                        await Promise.all(
                            tripsData.map(trip => fetchPaymentsForTrip(trip.id))
                        );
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

                    setUserData(prev => ({ ...prev, ...userDetails }));
                    await fetchClientTrips(token, userDetails);
                }
            } catch (error) {
                console.error("Ошибка запроса данных с сервера:", error);
            }
        };

        fetchUserData();
    }, [navigate]);

    // Загрузка поездок клиента
    const fetchClientTrips = async (token, userData) => {
        try {
            // Сначала получаем все поездки
            const tripsResponse = await axios.get('http://localhost:8080/api/trip', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log("Все поездки:", tripsResponse.data);

            // Затем получаем заявки клиента
            let clientRequests = [];
            const clientId = userData.id || userData.userId;

            try {
                const requestsResponse = await axios.get(`http://localhost:8080/api/transport-request/client/${clientId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                clientRequests = requestsResponse.data;
            } catch (error) {
                // Если endpoint не найден, получаем все заявки и фильтруем
                const allRequestsResponse = await axios.get('http://localhost:8080/api/transport-request', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                clientRequests = allRequestsResponse.data.filter(req =>
                    String(req.clientId) === String(clientId)
                );
            }

            console.log("Заявки клиента:", clientRequests);

            // Фильтруем поездки, связанные с заявками клиента
            const clientTripIds = clientRequests.map(req => req.id);
            const clientTrips = tripsResponse.data.filter(trip =>
                clientTripIds.includes(trip.requestId)
            );

            console.log("Поездки клиента:", clientTrips);
            setTrips(clientTrips);
            setFilteredTrips(clientTrips);

            return clientTrips;
        } catch (error) {
            console.error('Ошибка загрузки поездок клиента:', error);
            toast.error('Ошибка загрузки поездок');

            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
            return [];
        }
    };

    // Загрузка документов для поездки
    const fetchDocumentsForTrip = async (tripId) => {
        try {
            const token = localStorage.getItem('jwtToken');
            const response = await axios.get('http://localhost:8080/api/document', {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // Фильтруем документы по tripId
            const tripDocuments = response.data.filter(doc => doc.tripId === tripId);
            setDocuments(prev => ({
                ...prev,
                [tripId]: tripDocuments
            }));

            return tripDocuments;
        } catch (error) {
            console.error('Ошибка загрузки документов:', error);
            toast.error('Ошибка загрузки документов');
            return [];
        }
    };

    // Функция для подписания документа
    const handleSignDocument = async (documentId, tripId) => {
        if (!window.confirm('Вы уверены, что хотите подписать этот документ?')) {
            return;
        }

        setSigningDocument(true);

        try {
            const token = localStorage.getItem('jwtToken');
            const response = await axios.put(`http://localhost:8080/api/document/${documentId}/status`, null, {
                params: {
                    status: 'SIGNED',
                    signedByClient: true
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            toast.success('Документ подписан');

            // Обновляем список документов
            const updatedDocuments = documents[tripId].map(doc =>
                doc.id === documentId ? { ...doc, ...response.data } : doc
            );

            setDocuments(prev => ({
                ...prev,
                [tripId]: updatedDocuments
            }));

        } catch (error) {
            console.error('Ошибка подписания документа:', error);
            toast.error('Ошибка подписания документа');
        } finally {
            setSigningDocument(false);
        }
    };

    // Функция для скачивания документа
    const handleDownloadDocument = (document) => {
        if (document.filePath) {
            const fileUrl = `http://localhost:8080${document.filePath}`;
            window.open(fileUrl, '_blank');
        } else {
            toast.info('Файл документа недоступен для скачивания');
        }
    };

    // Функция для просмотра документов
    const handleViewDocuments = async (trip) => {
        setSelectedTripForDocuments(trip);

        // Загружаем документы, если их еще нет
        if (!documents[trip.id]) {
            await fetchDocumentsForTrip(trip.id);
        }

        setShowDocumentsModal(true);
    };

    // Получение информации о статусе
    const getStatusInfo = (statusValue) => {
        const status = tripStatuses.find(s => s.value === statusValue);
        return status || { label: 'Неизвестно', color: colors.gray, bg: 'rgba(113, 128, 150, 0.1)', icon: <AlertCircle size={16} /> };
    };

    // Получение информации о типе документа
    const getDocumentTypeInfo = (typeValue) => {
        const type = documentTypes.find(t => t.value === typeValue);
        return type || { label: 'Неизвестно', icon: '📄', fullName: 'Неизвестный документ' };
    };

    // Получение информации о статусе документа
    const getDocumentStatusInfo = (statusValue) => {
        const status = documentStatuses.find(s => s.value === statusValue);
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

    // Форматирование числа
    const formatNumber = (num) => {
        if (!num && num !== 0) return 'Не указано';
        return parseFloat(num).toLocaleString('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // Форматирование размера файла
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Б';
        if (bytes < 1024) return bytes + ' Б';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' КБ';
        return (bytes / (1024 * 1024)).toFixed(1) + ' МБ';
    };

    // Фильтрация поездок
    useEffect(() => {
        let filtered = trips;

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
                trip.status?.toLowerCase().includes(query)
            );
        }

        setFilteredTrips(filtered);
    }, [activeFilter, searchQuery, trips]);

    // Статистика
    const getStats = () => {
        return {
            total: trips.length,
            scheduled: trips.filter(t => t.status === 'SCHEDULED').length,
            inProgress: trips.filter(t => t.status === 'IN_PROGRESS').length,
            completed: trips.filter(t => t.status === 'COMPLETED').length,
            delayed: trips.filter(t => t.status === 'DELAYED').length,
            cancelled: trips.filter(t => t.status === 'CANCELLED').length
        };
    };

    const stats = getStats();

    // Статистика для карточек
    const tripStats = [
        {
            label: "Всего услуг",
            value: stats.total,
            icon: <Route size={24} />,
            color: "info"
        },
        {
            label: "В процессе",
            value: stats.inProgress,
            icon: <Truck size={24} />,
            color: "info"
        },
        {
            label: "Завершено",
            value: stats.completed,
            icon: <CheckCircle size={24} />,
            color: "info"
        },
        {
            label: "Ожидает документов",
            value: trips.filter(t => {
                const docs = documents[t.id] || [];
                return docs.some(doc => doc.status === 'PENDING_SIGNATURE');
            }).length,
            icon: <FileSignature size={24} />,
            color: "info"
        }
    ];

    // Обновление данных
    const handleRefresh = async () => {
        setLoading(true);
        const token = localStorage.getItem('jwtToken');
        if (token && userData) {
            await fetchClientTrips(token, userData);

            // Загружаем платежи после обновления поездок
            if (trips.length > 0) {
                await Promise.all(
                    trips.map(trip => fetchPaymentsForTrip(trip.id))
                );
            }
        }
        setLoading(false);
    };

    // Просмотр деталей поездки
    const handleViewDetails = (trip) => {
        setSelectedTrip(trip);
        setShowDetailsModal(true);
    };

    // Выход из системы
    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        window.location.href = '/';
    };

    // Если идет загрузка
    if (loading && trips.length === 0) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Загрузка данных...</p>
            </div>
        );
    }

    return (
        <div className="client-trips-page">
            <ToastContainer position="top-right" autoClose={3000} />

            {/* Боковая панель */}
            <aside className="client-sidebar">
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
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'trips' ? 'active' : ''}`}
                            onClick={() => setActiveTab('trips')}
                        >
                            <Route size={20}/>
                            <span>Мои услуги</span>
                            <span className="badge">{stats.total}</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Статусы</h3>
                        <button
                            className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveFilter('all')}
                        >
                            Все услуги ({stats.total})
                        </button>
                        {tripStatuses.map(status => {
                            const count = trips.filter(t => t.status === status.value).length;
                            if (count === 0) return null;

                            return (
                                <button
                                    key={status.value}
                                    className={`filter-btn ${activeFilter === status.value ? 'active' : ''}`}
                                    onClick={() => setActiveFilter(status.value)}
                                >
                                    {status.icon} {status.label} ({count})
                                </button>
                            );
                        })}
                    </div>

                    <div className="nav-section">
                        <h3>Аккаунт</h3>
                        <button
                            className="nav-item"
                            onClick={() => navigate('/clientProfile')}
                        >
                            <User size={20} />
                            <span>Профиль</span>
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
            <main className="client-main-content">
                {/* Верхняя панель */}
                <header className="client-top-bar">
                    <div className="client-top-bar-left">
                        <h1>Мои услуги (поездки)</h1>
                        <div className="search-bar">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Поиск по ID, заявке..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="client-top-bar-right">
                        <button className="icon-btn" onClick={handleRefresh} disabled={loading}>
                            <RefreshCw size={20} className={loading ? 'spinning' : ''} />
                        </button>

                        <button className="notification-btn">
                            <Bell size={20} />
                            {notifications > 0 && <span className="notification-badge">{notifications}</span>}
                        </button>

                        <div className="client-profile">
                            <div className="client-avatar">
                                {userName !== "Загрузка..." ? (
                                    <div className="avatar-initials">
                                        {userName.charAt(0).toUpperCase()}
                                    </div>
                                ) : (
                                    <User size={20} />
                                )}
                            </div>
                            <div className="client-info">
                                <strong>{userName}</strong>
                                <small>Клиент</small>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент страницы */}
                <div className="client-content-wrapper">
                    {/* Статистика */}
                    <div className="client-stats-grid">
                        {tripStats.map((stat, index) => (
                            <div key={index} className={`client-stat-card ${stat.color}`}>
                                <div className="stat-icon">
                                    {stat.icon}
                                </div>
                                <div className="stat-content">
                                    <h3>{stat.label}</h3>
                                    <div className="stat-value">{stat.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Список услуг */}
                    <div className="client-card">
                        <div className="client-card-header">
                            <h3>Список услуг ({filteredTrips.length})</h3>
                            <div className="client-card-header-actions">
                                <button className="btn-link" onClick={handleRefresh} disabled={loading}>
                                    <RefreshCw size={16} className={loading ? 'spinning' : ''} />
                                    Обновить
                                </button>
                            </div>
                        </div>

                        <div className="client-table-container">
                            {filteredTrips.length === 0 ? (
                                <div className="no-trips">
                                    <Truck size={48} />
                                    <h4>Услуги не найдены</h4>
                                    <p>{searchQuery ? 'Попробуйте изменить параметры поиска' : 'У вас нет активных услуг'}</p>
                                </div>
                            ) : (
                                <table className="client-table">
                                    <thead>
                                    <tr>
                                        <th>ID услуги</th>
                                        <th>Заявка</th>
                                        <th>Статус</th>
                                        <th>Оплата</th>
                                        <th>Даты</th>
                                        <th>Показатели</th>
                                        <th>Документы</th>
                                        <th>Действия</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredTrips.map((trip) => {
                                        const statusInfo = getStatusInfo(trip.status);
                                        const paymentInfo = getPaymentStatusForTrip(trip.id);
                                        const tripDocuments = documents[trip.id] || [];
                                        const pendingDocuments = tripDocuments.filter(doc =>
                                            doc.status === 'PENDING_SIGNATURE'
                                        ).length;

                                        return (
                                            <tr key={trip.id}>
                                                <td>
                                                    <div className="trip-id">
                                                        <strong>#{trip.id}</strong>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="request-cell">
                                                        <Package size={14} />
                                                        <span>Заявка #{trip.requestId}</span>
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
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="payment-cell">
                                                        <span
                                                            className="payment-badge"
                                                            style={{
                                                                backgroundColor: paymentInfo.color + '15',
                                                                color: paymentInfo.color,
                                                                border: `1px solid ${paymentInfo.color}`
                                                            }}
                                                            onClick={() => handleOpenPaymentModal(trip)}
                                                        >
                                                            {paymentInfo.icon}
                                                            {paymentInfo.label}
                                                        </span>
                                                        {paymentInfo.status === 'UNPAID' && (
                                                            <button
                                                                className="pay-btn small"
                                                                onClick={() => handleOpenPaymentModal(trip)}
                                                                title="Оплатить"
                                                            >
                                                                <Wallet size={14} />
                                                            </button>
                                                        )}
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
                                                            {pendingDocuments > 0 && (
                                                                <span className="pending-documents-badge" style={{ color: colors.error }}>
                                                                    {pendingDocuments} на подпись
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button
                                                            className="icon-btn small"
                                                            title="Просмотр деталей"
                                                            onClick={() => handleViewDetails(trip)}
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        <button
                                                            className="icon-btn small info"
                                                            title="Документы"
                                                            onClick={() => handleViewDocuments(trip)}
                                                        >
                                                            <FileSignature size={16} />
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

            {/* Модальное окно оплаты */}
            {showPaymentModal && selectedTripForPayment && (
                <div className="modal-overlay">
                    <div className="modal-content payment-modal">
                        <div className="modal-header">
                            <div className="modal-header-content">
                                <CreditCard size={24} />
                                <h3>Оплата услуги #{selectedTripForPayment.id}</h3>
                            </div>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowPaymentModal(false);
                                    resetPaymentForm();
                                }}
                                disabled={paymentLoading}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handlePaymentSubmit}>
                            <div className="modal-body">
                                <div className="payment-info">
                                    <div className="payment-summary">
                                        <h4>Информация об услуге</h4>
                                        <div className="payment-details">
                                            <div className="payment-detail">
                                                <span className="detail-label">ID услуги:</span>
                                                <span className="detail-value">#{selectedTripForPayment.id}</span>
                                            </div>
                                            <div className="payment-detail">
                                                <span className="detail-label">Расстояние:</span>
                                                <span className="detail-value">{formatNumber(selectedTripForPayment.distanceKm)} км</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="payment-card">
                                        <div className="card-form">
                                            <div className="form-group">
                                                <label htmlFor="cardNumber">
                                                    Номер карты
                                                    <span className="required">*</span>
                                                </label>
                                                <div className="input-with-icon">
                                                    <CreditCard size={18} />
                                                    <input
                                                        id="cardNumber"
                                                        type="text"
                                                        placeholder="0000 0000 0000 0000"
                                                        value={paymentData.cardNumber}
                                                        onChange={handleCardNumberChange}
                                                        maxLength="19"
                                                        required
                                                        disabled={paymentLoading}
                                                    />
                                                </div>
                                            </div>

                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label htmlFor="expiryDate">
                                                        Срок действия
                                                        <span className="required">*</span>
                                                    </label>
                                                    <div className="input-with-icon">
                                                        <CalendarIcon size={18} />
                                                        <input
                                                            id="expiryDate"
                                                            type="text"
                                                            placeholder="ММ/ГГ"
                                                            value={paymentData.expiryDate}
                                                            onChange={handleExpiryDateChange}
                                                            maxLength="5"
                                                            required
                                                            disabled={paymentLoading}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-group">
                                                    <label htmlFor="cvv">
                                                        CVV
                                                        <span className="required">*</span>
                                                    </label>
                                                    <div className="input-with-icon">
                                                        <Lock size={18} />
                                                        <input
                                                            id="cvv"
                                                            type="password"
                                                            placeholder="123"
                                                            value={paymentData.cvv}
                                                            onChange={handleCvvChange}
                                                            maxLength="4"
                                                            required
                                                            disabled={paymentLoading}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <label htmlFor="cardHolder">
                                                    Имя владельца карты
                                                    <span className="required">*</span>
                                                </label>
                                                <input
                                                    id="cardHolder"
                                                    type="text"
                                                    placeholder="IVAN IVANOV"
                                                    value={paymentData.cardHolder}
                                                    onChange={(e) => setPaymentData(prev => ({
                                                        ...prev,
                                                        cardHolder: e.target.value.toUpperCase()
                                                    }))}
                                                    required
                                                    disabled={paymentLoading}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <div className="form-group">
                                                    <label htmlFor="amount">
                                                        Сумма оплаты, BYN
                                                        <span className="required">*</span>
                                                    </label>
                                                    <div className="input-with-icon">
                                                        <DollarSign size={18}/>
                                                        <input
                                                            id="amount"
                                                            type="text" // Меняем type на text, так как значение фиксированное
                                                            value={`${paymentData.amount} BYN`}
                                                            readOnly // Делаем поле только для чтения
                                                            className="read-only-input"
                                                        />
                                                    </div>
                                                    <small className="form-help">
                                                        Фиксированная сумма оплаты за услугу
                                                    </small>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="card-security-info">
                                            <div className="security-item">
                                                <ShieldCheck size={16}/>
                                                <span>3D Secure</span>
                                            </div>
                                            <div className="security-item">
                                                <Lock size={16}/>
                                                <span>Шифрование</span>
                                            </div>
                                            <div className="security-item">
                                                <Shield size={16} />
                                                <span>Безопасно</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => {
                                        setShowPaymentModal(false);
                                        resetPaymentForm();
                                    }}
                                    disabled={paymentLoading}
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={paymentLoading}
                                >
                                    {paymentLoading ? (
                                        <>
                                            <Loader size={16} className="spinning" />
                                            Обработка...
                                        </>
                                    ) : (
                                        <>
                                            <CreditCard size={16} />
                                            Оплатить {paymentData.amount} BYN
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Модальное окно деталей поездки */}
            {showDetailsModal && selectedTrip && (
                <div className="modal-overlay">
                    <div className="modal-content wide">
                        <div className="modal-header">
                            <h3>Детали услуги #{selectedTrip.id}</h3>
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
                                        <span className="detail-label">ID услуги:</span>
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
                                className="btn-primary"
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleViewDocuments(selectedTrip);
                                }}
                            >
                                <FileSignature size={16} />
                                Перейти к документам
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модальное окно просмотра документа */}
            {showDocumentViewer && selectedDocument && (
                <div className="modal-overlay">
                    <div className="modal-content extra-wide">
                        <div className="modal-header">
                            <div className="document-viewer-header">
                                <div>
                                    <h3>{selectedDocument.title}</h3>
                                    <small>{selectedDocument.documentNumber} • {getDocumentTypeInfo(selectedDocument.type).fullName}</small>
                                </div>
                                <button
                                    className="close-btn"
                                    onClick={() => {
                                        setShowDocumentViewer(false);
                                        setSelectedDocument(null);
                                        setPageNumber(1);
                                        setNumPages(null);
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        </div>

                        <div className="modal-body">
                            <div className="document-viewer-container">
                                {loadingPdf ? (
                                    <div className="pdf-loading">
                                        <Loader size={32} className="spinning" />
                                        <p>Загрузка документа...</p>
                                    </div>
                                ) : pdfError ? (
                                    <div className="pdf-error">
                                        <AlertCircle size={48} />
                                        <h4>Не удалось загрузить документ</h4>
                                        <p>Попробуйте скачать документ и открыть его локально</p>
                                        <button
                                            className="btn-primary"
                                            onClick={() => handleDownloadDocument(selectedDocument)}
                                        >
                                            <Download size={16} />
                                            Скачать документ
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="pdf-viewer">
                                            <Document
                                                file={selectedDocument.filePath ?
                                                    `http://localhost:8080${selectedDocument.filePath}` :
                                                    null}
                                                onLoadSuccess={onDocumentLoadSuccess}
                                                onLoadError={onDocumentLoadError}
                                                loading={
                                                    <div className="pdf-loading">
                                                        <Loader size={32} className="spinning" />
                                                        <p>Загрузка документа...</p>
                                                    </div>
                                                }
                                                error={
                                                    <div className="pdf-error">
                                                        <AlertCircle size={48} />
                                                        <h4>Ошибка загрузки документа</h4>
                                                        <p>Формат документа не поддерживается для просмотра</p>
                                                    </div>
                                                }
                                            >
                                                <Page
                                                    pageNumber={pageNumber}
                                                    renderTextLayer={true}
                                                    renderAnnotationLayer={true}
                                                    scale={1.2}
                                                />
                                            </Document>
                                        </div>

                                        <div className="pdf-controls">
                                            <div className="page-navigation">
                                                <button
                                                    className="btn-secondary"
                                                    onClick={goToPrevPage}
                                                    disabled={pageNumber <= 1}
                                                >
                                                    ← Назад
                                                </button>
                                                <div className="page-info">
                                                    Страница {pageNumber} из {numPages || '...'}
                                                </div>
                                                <button
                                                    className="btn-secondary"
                                                    onClick={goToNextPage}
                                                    disabled={pageNumber >= (numPages || 1)}
                                                >
                                                    Вперед →
                                                </button>
                                            </div>

                                            <div className="document-actions">
                                                <button
                                                    className="btn-secondary"
                                                    onClick={() => handleDownloadDocument(selectedDocument)}
                                                >
                                                    <Download size={16} />
                                                    Скачать
                                                </button>
                                                <button
                                                    className="btn-secondary"
                                                    onClick={() => window.print()}
                                                >
                                                    <Printer size={16} />
                                                    Печать
                                                </button>
                                                {selectedDocument.status === 'PENDING_SIGNATURE' && (
                                                    <button
                                                        className="btn-primary"
                                                        onClick={() => {
                                                            setShowDocumentViewer(false);
                                                            handleSignDocument(selectedDocument.id, selectedDocument.tripId);
                                                        }}
                                                        disabled={signingDocument}
                                                    >
                                                        {signingDocument ? (
                                                            <Loader size={16} className="spinning" />
                                                        ) : (
                                                            <Check size={16} />
                                                        )}
                                                        Подписать
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {selectedDocument.mimeType && !selectedDocument.mimeType.includes('pdf') && (
                                    <div className="non-pdf-viewer">
                                        <div className="file-preview">
                                            <File size={64} />
                                            <h4>Предпросмотр недоступен</h4>
                                            <p>Документ в формате: {selectedDocument.mimeType}</p>
                                            <p>Для просмотра скачайте документ и откройте его в соответствующем приложении</p>
                                            <button
                                                className="btn-primary"
                                                onClick={() => handleDownloadDocument(selectedDocument)}
                                            >
                                                <Download size={16} />
                                                Скачать документ
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setShowDocumentViewer(false);
                                    setSelectedDocument(null);
                                    setPageNumber(1);
                                    setNumPages(null);
                                }}
                            >
                                Закрыть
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
                            <h3>Документы услуги #{selectedTripForDocuments.id}</h3>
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
                                    <div className="documents-summary">
                                        <span className="summary-item">
                                            <FileCheck size={16} style={{ color: colors.success }} />
                                            Подписано: {documents[selectedTripForDocuments.id]?.filter(d => d.status === 'SIGNED').length || 0}
                                        </span>
                                        <span className="summary-item">
                                            <FileSignature size={16} style={{ color: colors.warning }} />
                                            Ожидает: {documents[selectedTripForDocuments.id]?.filter(d => d.status === 'PENDING_SIGNATURE').length || 0}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {!documents[selectedTripForDocuments.id] || documents[selectedTripForDocuments.id].length === 0 ? (
                                <div className="no-documents">
                                    <FileText size={48} />
                                    <h4>Документы отсутствуют</h4>
                                    <p>Для этой услуги еще не добавлены документы</p>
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
                                                            <strong>{typeInfo.fullName}</strong>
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
                                                            <span>Подписан вами {formatDate(doc.signatureDate)}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="document-card-footer">
                                                    <div className="document-actions">
                                                        <button
                                                            className="btn-secondary small"
                                                            onClick={() => handleDownloadDocument(doc)}
                                                            title="Скачать документ"
                                                        >
                                                            <Download size={14} />
                                                            Скачать
                                                        </button>
                                                        {doc.status === 'PENDING_SIGNATURE' && (
                                                            <button
                                                                className="btn-primary small"
                                                                onClick={() => handleSignDocument(doc.id, selectedTripForDocuments.id)}
                                                                disabled={signingDocument}
                                                                title="Подписать документ"
                                                            >
                                                                {signingDocument ? (
                                                                    <Loader size={14} className="spinning" />
                                                                ) : (
                                                                    <Check size={14} />
                                                                )}
                                                                Подписать
                                                            </button>
                                                        )}
                                                        {doc.status === 'SIGNED' && (
                                                            <div className="document-signed-badge">
                                                                <CheckCircle size={14} />
                                                                <span>Подписано</span>
                                                            </div>
                                                        )}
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
        </div>
    );
};

export default ClientTripsPage;