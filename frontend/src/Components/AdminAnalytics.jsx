import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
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
    PieChart,
    LineChart,
    TrendingUp as TrendingUpIcon,
    Users as UsersIcon,
    Truck as TruckIcon,
    Building,
    CreditCard,
    Target,
    Globe,
    Clock as ClockIcon,
    AlertTriangle,
    Cpu,
    HardDrive,
    Network,
    Layers,
    Grid,
    TrendingDown as TrendingDownIcon,
    Zap,
    Battery,
    Thermometer,
    Gauge,
    Database as DatabaseIcon,
    Server,
    Shield as ShieldIcon,
    Lock,
    Key,
    Upload,
    Download as DownloadIcon,
    PieChart as PieChartIcon,
    LineChart as LineChartIcon,
    BarChart2,
    TrendingUp as TrendingUpChart,
    TrendingDown as TrendingDownChart,
    Activity as ActivityIcon,
    Cpu as CpuIcon,
    HardDrive as HardDriveIcon,
    Network as NetworkIcon,
    Loader
} from 'lucide-react';
import './css/AdminAnalytics.css';

function AdminAnalytics() {
    const navigate = useNavigate();
    const [timeRange, setTimeRange] = useState("month");
    const [loading, setLoading] = useState(true);
    const [loadingChart, setLoadingChart] = useState(false);
    const [activeChart, setActiveChart] = useState("revenue");
    const [selectedMetric, setSelectedMetric] = useState("overview");

    // Основные данные
    const [analyticsData, setAnalyticsData] = useState({
        // Основные показатели
        revenue: 0,
        totalClients: 0,
        totalTrips: 0,
        avgDeliveryTime: 0,

        // Динамика
        revenueGrowth: 0,
        clientGrowth: 0,
        tripGrowth: 0,

        // Распределение
        tripTypes: [],
        geoDistribution: [],
        driverStats: [],

        // Эффективность
        efficiencyMetrics: [],
        systemMetrics: [],

        // Временные данные для графиков
        timeTrends: [],
        monthlyData: [],

        // Дополнительные данные
        pendingRequests: 0,
        completedTrips: 0,
        cancelledTrips: 0,
        activeDrivers: 0
    });

    const handleNavigation = (path) => {
        navigate(path);
    };

    // Токен авторизации
    const getToken = () => {
        return localStorage.getItem('jwtToken');
    };

    // Основная функция загрузки данных
    // Основная функция загрузки данных
    const loadAnalyticsData = async () => {
        setLoading(true);
        try {
            const token = getToken();
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            // Параллельная загрузка всех данных
            const [
                usersResponse,
                tripsResponse,
                requestsResponse,
                transportsResponse,
                documentsResponse,
                paymentsResponse
            ] = await Promise.all([
                axios.get('http://localhost:8080/admin/clients/list?size=1000', { headers }),
                axios.get('http://localhost:8080/api/trip', { headers }),
                axios.get('http://localhost:8080/api/transport-request', { headers }),
                axios.get('http://localhost:8080/api/transport', { headers }),
                axios.get('http://localhost:8080/api/document', { headers }),
                axios.get('http://localhost:8080/api/payments', { headers })
            ]);

            // Обработка данных
            const allUsers = usersResponse.data.content || usersResponse.data || [];
            const allTrips = tripsResponse.data || [];
            const allRequests = requestsResponse.data || [];
            const allTransports = transportsResponse.data || [];
            const allDocuments = documentsResponse.data || [];
            const allPayments = paymentsResponse.data || [];

            // Расчет основных показателей
            const clients = allUsers.filter(user =>
                user.role === 'USER' || user.role === 'CLIENT'
            );
            const totalClients = clients.length;

            const drivers = allUsers.filter(user => user.role === 'DRIVER');
            const activeDrivers = drivers.length;

            const totalTrips = allTrips.length;
            const completedTrips = allTrips.filter(trip => trip.status === 'COMPLETED').length;
            const cancelledTrips = allTrips.filter(trip => trip.status === 'CANCELLED').length;
            const pendingRequests = allRequests.filter(request =>
                request.status === 'PENDING' || request.status === 'ASSIGNED'
            ).length;

            // Расчет выручки из платежей
            let revenue = 0;
            const completedPayments = allPayments.filter(p => p.paymentStatus === 'COMPLETED');
            completedPayments.forEach(payment => {
                revenue += Number(payment.paymentAmount) || 0;
            });

            // Если нет данных о платежах, используем бюджет заявок
            if (revenue === 0) {
                allRequests.forEach(request => {
                    if (request.budget) {
                        revenue += Number(request.budget) || 0;
                    }
                });
            }

            // Расчет среднего времени доставки
            const completedTripDetails = allTrips.filter(trip =>
                trip.status === 'COMPLETED' &&
                trip.actualStartTime &&
                trip.actualEndTime
            );

            let avgDeliveryTime = 0;
            if (completedTripDetails.length > 0) {
                const totalHours = completedTripDetails.reduce((sum, trip) => {
                    const start = new Date(trip.actualStartTime);
                    const end = new Date(trip.actualEndTime);
                    const hours = (end - start) / (1000 * 60 * 60); // конвертируем в часы
                    return sum + hours;
                }, 0);
                avgDeliveryTime = totalHours / completedTripDetails.length;
            }

            // Распределение по типам грузов
            const tripTypes = calculateTripTypes(allRequests);

            // Географическое распределение
            const geoDistribution = calculateGeoDistribution(allRequests);

            // Статистика водителей
            const driverStats = calculateDriverStats(allUsers, allTrips, allTransports);

            // Показатели эффективности
            const efficiencyMetrics = calculateEfficiencyMetrics(allTrips, allRequests);

            // Временные тренды
            const timeTrends = calculateTimeTrends(allRequests);

            // Месячные данные для графиков
            const monthlyData = calculateMonthlyData(allRequests, allTrips, allPayments);

            // Расчет роста
            const revenueGrowth = calculateGrowth(monthlyData, 'revenue');
            const clientGrowth = calculateGrowth(monthlyData, 'clients');
            const tripGrowth = calculateGrowth(monthlyData, 'trips');

            // Системные метрики
            const systemMetrics = calculateSystemMetrics(allDocuments, allTrips, allRequests, allTransports);

            setAnalyticsData({
                revenue,
                totalClients,
                totalTrips,
                avgDeliveryTime,
                revenueGrowth,
                clientGrowth,
                tripGrowth,
                tripTypes,
                geoDistribution,
                driverStats,
                efficiencyMetrics,
                systemMetrics,
                timeTrends,
                monthlyData,
                pendingRequests,
                completedTrips,
                cancelledTrips,
                activeDrivers
            });

        } catch (error) {
            console.error('Ошибка загрузки аналитики:', error);
            if (error.response?.status === 401) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        } finally {
            setLoading(false);
        }
    };

    // Вспомогательные функции для расчетов
    const calculateTripTypes = (requests) => {
        const types = {};
        requests.forEach(request => {
            const type = request.cargoType || 'Прочие';
            types[type] = (types[type] || 0) + 1;
        });

        const total = Object.values(types).reduce((sum, count) => sum + count, 0);

        const result = Object.entries(types)
            .map(([type, count]) => {
                const colors = [
                    'primary', 'success', 'warning', 'error', 'secondary',
                    'info', 'purple', 'pink', 'orange', 'teal'
                ];
                const colorIndex = Math.floor(Math.random() * colors.length);

                // Примерная стоимость для типа груза
                const avgPrice = {
                    'Хрупкий': 15000,
                    'Крупногабаритный': 25000,
                    'Опасный': 35000,
                    'Скоропортящийся': 20000,
                    'Прочие': 10000
                }[type] || 10000;

                return {
                    type,
                    count,
                    revenue: count * avgPrice,
                    color: colors[colorIndex],
                    percentage: total > 0 ? (count / total) * 100 : 0
                };
            })
            .sort((a, b) => b.count - a.count);

        return result;
    };

    const calculateGeoDistribution = (requests) => {
        const regions = {};
        requests.forEach(request => {
            const address = request.deliveryAddress || '';
            let region = 'Неизвестно';

            if (address.includes('Минск') || address.includes('Minsk')) region = 'Минск';
            else if (address.includes('Гомель') || address.includes('Gomel')) region = 'Гомель';
            else if (address.includes('Витебск') || address.includes('Vitebsk')) region = 'Витебск';
            else if (address.includes('Гродно') || address.includes('Grodno')) region = 'Гродно';
            else if (address.includes('Брест') || address.includes('Brest')) region = 'Брест';
            else if (address.includes('Могилев') || address.includes('Mogilev') || address.includes('Магілёў')) region = 'Могилев';
            else if (address.trim() !== '') region = 'Регионы';

            regions[region] = (regions[region] || 0) + 1;
        });

        return Object.entries(regions)
            .map(([region, orders]) => {
                const avgRevenue = 15000; // средний чек
                const growth = Math.floor(Math.random() * 30) - 10; // от -10% до +20%

                return {
                    region,
                    orders,
                    revenue: `BYN${(orders * avgRevenue).toLocaleString()}`,
                    growth: `${growth > 0 ? '+' : ''}${growth}%`,
                    trend: growth >= 0 ? 'up' : 'down'
                };
            })
            .sort((a, b) => b.orders - a.orders);
    };

    const calculateDriverStats = (users, trips, transports) => {
        const drivers = users.filter(user => user.role === 'DRIVER');

        return drivers.map(driver => {
            const driverTransports = transports.filter(transport =>
                transport.driverId === driver.id
            );

            const driverTrips = trips.filter(trip =>
                driverTransports.some(transport => transport.id === trip.transportId)
            );

            const completedTrips = driverTrips.filter(trip => trip.status === 'COMPLETED');

            // Расчет рейтинга на основе выполнения заказов
            let rating = 4.0;
            if (completedTrips.length > 0) {
                // Базовый рейтинг + бонус за количество выполненных заказов
                rating = 4.0 + (completedTrips.length / 10);
                rating = Math.min(rating, 5.0); // Максимум 5
            }

            // Расчет выручки (примерно)
            const revenue = completedTrips.length * 85000;

            // Эффективность на основе времени доставки
            let efficiency = 75;
            if (completedTrips.length > 0) {
                const timelyDeliveries = completedTrips.filter(trip => {
                    if (trip.actualStartTime && trip.actualEndTime) {
                        const start = new Date(trip.actualStartTime);
                        const end = new Date(trip.actualEndTime);
                        const hours = (end - start) / (1000 * 60 * 60);
                        return hours <= 24; // считаем своевременной доставкой до 24 часов
                    }
                    return false;
                }).length;

                efficiency = Math.round((timelyDeliveries / completedTrips.length) * 100);
            }

            return {
                name: driver.username || `Водитель ${driver.id}`,
                trips: driverTrips.length,
                completedTrips: completedTrips.length,
                rating: Math.min(rating, 5.0).toFixed(1),
                revenue: `BYN${revenue.toLocaleString()}`,
                efficiency: `${efficiency}%`,
                vehicle: driverTransports[0]?.model || 'Не назначен'
            };
        })
            .sort((a, b) => b.completedTrips - a.completedTrips)
            .slice(0, 5);
    };

    const calculateEfficiencyMetrics = (trips, requests) => {
        const completedTrips = trips.filter(trip => trip.status === 'COMPLETED');
        const totalTrips = trips.length;
        const totalRequests = requests.length;

        if (totalTrips === 0 && totalRequests === 0) return [];

        // Коэффициент конверсии заявок в поездки
        const conversionRate = totalRequests > 0 ?
            (totalTrips / totalRequests) * 100 : 0;

        // Время доставки
        let deliveryTime = 0;
        if (completedTrips.length > 0) {
            const totalHours = completedTrips.reduce((sum, trip) => {
                if (trip.actualStartTime && trip.actualEndTime) {
                    const start = new Date(trip.actualStartTime);
                    const end = new Date(trip.actualEndTime);
                    return sum + ((end - start) / (1000 * 60 * 60));
                }
                return sum;
            }, 0);
            deliveryTime = totalHours / completedTrips.length;
        }

        // Доля завершенных поездок
        const completionRate = totalTrips > 0 ?
            (completedTrips.length / totalTrips) * 100 : 0;

        // Расчет использования транспорта (примерный)
        const avgFuelEfficiency = completedTrips.reduce((sum, trip) => {
            if (trip.distanceKm && trip.fuelConsumed) {
                return sum + (Number(trip.distanceKm) / Number(trip.fuelConsumed));
            }
            return sum;
        }, 0) / (completedTrips.length || 1);

        return [
            {
                metric: "Коэффициент конверсии",
                current: `${conversionRate.toFixed(1)}%`,
                target: "85%",
                status: conversionRate >= 80 ? "excellent" :
                    conversionRate >= 60 ? "good" : "warning",
                change: "+3%"
            },
            {
                metric: "Среднее время доставки",
                current: `${deliveryTime.toFixed(1)}ч`,
                target: "24ч",
                status: deliveryTime <= 24 ? "excellent" :
                    deliveryTime <= 48 ? "good" : "warning",
                change: deliveryTime <= 24 ? "-2ч" : "+1ч"
            },
            {
                metric: "Завершенные поездки",
                current: `${completionRate.toFixed(1)}%`,
                target: "90%",
                status: completionRate >= 90 ? "excellent" :
                    completionRate >= 75 ? "good" : "warning",
                change: completionRate >= 90 ? "+5%" : "-2%"
            },
            {
                metric: "Эффективность расхода",
                current: `${avgFuelEfficiency.toFixed(1)}км/л`,
                target: "12км/л",
                status: avgFuelEfficiency >= 12 ? "excellent" :
                    avgFuelEfficiency >= 10 ? "good" : "warning",
                change: avgFuelEfficiency >= 12 ? "+0.5" : "-0.3"
            }
        ];
    };

    const calculateTimeTrends = (requests) => {
        // Группировка по часам (0-23)
        const hours = Array(6).fill().map((_, i) => {
            const hour = i * 4;
            return {
                hour: `${hour.toString().padStart(2, '0')}:00`,
                orders: 0
            };
        });

        requests.forEach(request => {
            if (request.pickupDate) {
                const date = new Date(request.pickupDate);
                const hour = date.getHours();
                const hourGroup = Math.floor(hour / 4);

                if (hours[hourGroup]) {
                    hours[hourGroup].orders++;
                }
            }
        });

        // Добавляем расчет выручки
        return hours.map(item => ({
            ...item,
            revenue: `BYN${(item.orders * 15000).toLocaleString()}`
        }));
    };

    const calculateMonthlyData = (requests, trips, payments) => {
        const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
            'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        return months.map((monthName, index) => {
            const targetMonth = (currentMonth - (11 - index) + 12) % 12;
            const targetYear = currentYear - (currentMonth < targetMonth ? 1 : 0);

            // Фильтрация по месяцу и году
            const monthRequests = requests.filter(request => {
                if (!request.pickupDate) return false;
                const date = new Date(request.pickupDate);
                return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
            });

            const monthTrips = trips.filter(trip => {
                if (!trip.actualStartTime) return false;
                const date = new Date(trip.actualStartTime);
                return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
            });

            const monthPayments = payments.filter(payment => {
                if (!payment.paymentDate) return false;
                const date = new Date(payment.paymentDate);
                return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
            });

            // Расчет выручки из платежей
            let revenue = monthPayments.reduce((sum, payment) => {
                if (payment.paymentStatus === 'COMPLETED') {
                    return sum + Number(payment.paymentAmount || 0);
                }
                return sum;
            }, 0);

            // Если нет данных о платежах, используем бюджет заявок
            if (revenue === 0) {
                revenue = monthRequests.reduce((sum, req) => sum + Number(req.budget || 0), 0);
            }

            const uniqueClients = new Set(monthRequests.map(req => req.clientId)).size;

            return {
                month: monthName,
                revenue,
                orders: monthRequests.length,
                clients: uniqueClients,
                trips: monthTrips.length
            };
        });
    };

    const calculateGrowth = (monthlyData, metric) => {
        if (monthlyData.length < 2) return 0;

        const current = monthlyData[monthlyData.length - 1][metric] || 0;
        const previous = monthlyData[monthlyData.length - 2][metric] || 0;

        if (previous === 0) return current > 0 ? 100 : 0;

        return ((current - previous) / previous) * 100;
    };

    const calculateSystemMetrics = (documents, trips, requests, transports) => {
        const totalDocuments = documents.length;
        const signedDocuments = documents.filter(doc => doc.status === 'SIGNED').length;
        const pendingDocuments = documents.filter(doc => doc.status === 'PENDING_SIGNATURE').length;

        const completedTrips = trips.filter(trip => trip.status === 'COMPLETED').length;
        const totalTrips = trips.length;
        const tripCompletionRate = totalTrips > 0 ? (completedTrips / totalTrips) * 100 : 0;

        const completedRequests = requests.filter(req => req.status === 'COMPLETED').length;
        const totalRequests = requests.length;
        const requestCompletionRate = totalRequests > 0 ? (completedRequests / totalRequests) * 100 : 0;

        const availableTransports = transports.filter(trans => trans.status === 'AVAILABLE').length;
        const totalTransports = transports.length;
        const transportAvailabilityRate = totalTransports > 0 ? (availableTransports / totalTransports) * 100 : 0;

        // Расчет доступности API (просто для примера)
        const apiAvailability = 99.8;

        return [
            {
                name: "Документы подписаны",
                value: `${totalDocuments > 0 ? Math.round((signedDocuments / totalDocuments) * 100) : 0}%`,
                status: signedDocuments / totalDocuments >= 0.9 ? "excellent" :
                    signedDocuments / totalDocuments >= 0.7 ? "good" : "warning",
                trend: "up"
            },
            {
                name: "Завершенные поездки",
                value: `${tripCompletionRate.toFixed(1)}%`,
                status: tripCompletionRate >= 90 ? "excellent" :
                    tripCompletionRate >= 70 ? "good" : "warning",
                trend: tripCompletionRate >= 80 ? "up" : "stable"
            },
            {
                name: "Доступность транспорта",
                value: `${transportAvailabilityRate.toFixed(1)}%`,
                status: transportAvailabilityRate >= 80 ? "excellent" :
                    transportAvailabilityRate >= 60 ? "good" : "warning",
                trend: transportAvailabilityRate >= 70 ? "up" : "stable"
            },
            {
                name: "Успешные заявки",
                value: `${requestCompletionRate.toFixed(1)}%`,
                status: requestCompletionRate >= 85 ? "excellent" :
                    requestCompletionRate >= 65 ? "good" : "warning",
                trend: requestCompletionRate >= 75 ? "up" : "stable"
            },
            {
                name: "API доступность",
                value: `${apiAvailability}%`,
                status: "excellent",
                trend: "stable"
            }
        ];
    };

    // Основные показатели аналитики
    const analyticsMetrics = [
        {
            label: "Общая выручка",
            value: `BYN${analyticsData.revenue.toLocaleString()}`,
            change: `${analyticsData.revenueGrowth > 0 ? '+' : ''}${analyticsData.revenueGrowth.toFixed(1)}%`,
            trend: analyticsData.revenueGrowth >= 0 ? "up" : "down",
            icon: <DollarSign size={24} />,
            color: "primary",
            details: [
                {
                    label: "Текущий месяц",
                    value: `BYN${(analyticsData.monthlyData[analyticsData.monthlyData.length - 1]?.revenue || 0).toLocaleString()}`
                },
                {
                    label: "Предыдущий",
                    value: `BYN${(analyticsData.monthlyData[analyticsData.monthlyData.length - 2]?.revenue || 0).toLocaleString()}`
                },
                {
                    label: "Изменение",
                    value: `${analyticsData.revenueGrowth > 0 ? '+' : ''}${analyticsData.revenueGrowth.toFixed(1)}%`,
                    trend: analyticsData.revenueGrowth >= 0 ? "up" : "down"
                }
            ]
        },
        {
            label: "Активные клиенты",
            value: analyticsData.totalClients,
            change: `${analyticsData.clientGrowth > 0 ? '+' : ''}${analyticsData.clientGrowth.toFixed(1)}%`,
            trend: analyticsData.clientGrowth >= 0 ? "up" : "down",
            icon: <Users size={24} />,
            color: "success",
            details: [
                {
                    label: "Новые (мес)",
                    value: Math.round(analyticsData.totalClients * 0.1)
                },
                {
                    label: "Активные",
                    value: Math.round(analyticsData.totalClients * 0.7)
                },
                {
                    label: "VIP",
                    value: Math.round(analyticsData.totalClients * 0.05),
                    trend: "up"
                }
            ]
        },
        {
            label: "Поездки",
            value: analyticsData.totalTrips,
            change: `${analyticsData.tripGrowth > 0 ? '+' : ''}${analyticsData.tripGrowth.toFixed(1)}%`,
            trend: analyticsData.tripGrowth >= 0 ? "up" : "down",
            icon: <Truck size={24} />,
            color: "warning",
            details: [
                {
                    label: "Завершено",
                    value: analyticsData.completedTrips
                },
                {
                    label: "В процессе",
                    value: analyticsData.totalTrips - analyticsData.completedTrips - analyticsData.cancelledTrips
                },
                {
                    label: "Отменено",
                    value: analyticsData.cancelledTrips,
                    trend: "down"
                }
            ]
        },
        {
            label: "Среднее время",
            value: `${analyticsData.avgDeliveryTime.toFixed(1)}ч`,
            change: analyticsData.avgDeliveryTime < 24 ? "-2ч" : "+1ч",
            trend: analyticsData.avgDeliveryTime < 24 ? "down" : "up",
            icon: <Clock size={24} />,
            color: "info",
            details: [
                {
                    label: "Быстрая доставка",
                    value: `<12ч: ${Math.round(analyticsData.totalTrips * 0.3)}`
                },
                {
                    label: "Стандартная",
                    value: `12-24ч: ${Math.round(analyticsData.totalTrips * 0.5)}`
                },
                {
                    label: "Долгая",
                    value: `>24ч: ${Math.round(analyticsData.totalTrips * 0.2)}`,
                    trend: "down"
                }
            ]
        }
    ];

    // Фильтры времени
    const timeFilters = [
        { value: "day", label: "Сегодня" },
        { value: "week", label: "Неделя" },
        { value: "month", label: "Месяц" },
        { value: "quarter", label: "Квартал" },
        { value: "year", label: "Год" },
        { value: "all", label: "Все время" }
    ];

    // Загрузка данных при монтировании
    useEffect(() => {
        loadAnalyticsData();
    }, []);

    // Обработчики
    const handleRefresh = async () => {
        setLoadingChart(true);
        await loadAnalyticsData();
        setTimeout(() => setLoadingChart(false), 500);
    };

    const handleExportData = async (type) => {
        try {
            const token = getToken();
            let url = '';
            let filename = '';

            switch(type) {
                case 'revenue':
                    url = 'http://localhost:8080/api/payments';
                    filename = 'revenue_report.csv';
                    break;
                case 'clients':
                    url = 'http://localhost:8080/admin/clients/list?size=1000';
                    filename = 'clients_report.csv';
                    break;
                case 'trips':
                    url = 'http://localhost:8080/api/trip';
                    filename = 'trips_report.csv';
                    break;
                case 'requests':
                    url = 'http://localhost:8080/api/transport-request';
                    filename = 'transport_requests.csv';
                    break;
                default:
                    alert('Экспорт данных: ' + type);
                    return;
            }

            const response = await axios.get(url, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Конвертация в CSV
            const data = response.data;
            const csv = convertToCSV(data);
            downloadCSV(csv, filename);

        } catch (error) {
            console.error('Ошибка экспорта:', error);
            alert('Ошибка при экспорте данных');
        }
    };

    const convertToCSV = (data) => {
        if (!data || data.length === 0) return '';

        const items = Array.isArray(data.content) ? data.content : Array.isArray(data) ? data : [];

        if (items.length === 0) return '';

        const headers = Object.keys(items[0]).join(',');
        const rows = items.map(item =>
            Object.values(item).map(value => {
                if (value === null || value === undefined) return '""';
                if (typeof value === 'string') {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            }).join(',')
        );

        return [headers, ...rows].join('\n');
    };

    const downloadCSV = (csv, filename) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleNavigateBack = () => {
        navigate('/admin');
    };

    const formatCurrency = (amount) => {
        return `BYN${Number(amount).toLocaleString('ru-RU', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        })}`;
    };

    // Рендер графика
    const renderChart = (type) => {
        const data = analyticsData.monthlyData || [];

        if (loadingChart) {
            return (
                <div className="chart-loading">
                    <Loader size={32} className="spinning" />
                    <p>Загрузка данных графика...</p>
                </div>
            );
        }

        if (!data || data.length === 0) {
            return (
                <div className="chart-empty">
                    <BarChart size={48} />
                    <p>Нет данных для отображения</p>
                    <button onClick={handleRefresh} className="btn-secondary">
                        Обновить данные
                    </button>
                </div>
            );
        }

        // Фильтруем только те месяцы, где есть данные
        const filteredData = data.filter(item => {
            const value = Number(item[type]) || 0;
            return value > 0;
        });

        if (filteredData.length === 0) {
            return (
                <div className="chart-empty">
                    <BarChart size={48} />
                    <p>Нет данных для графика</p>
                </div>
            );
        }

        // Находим максимальное значение для масштабирования
        const maxValue = Math.max(...filteredData.map(d => {
            const value = Number(d[type]) || 0;
            return value;
        }));

        return (
            <div className="chart-container">
                <div className="chart-bars">
                    {data.map((item, index) => {
                        const value = Number(item[type]) || 0;
                        // Вычисляем процент высоты относительно максимального значения
                        const heightPercentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
                        const isCurrentMonth = index === data.length - 1;

                        // Форматируем значение для отображения
                        let displayValue;
                        switch(type) {
                            case 'revenue':
                                displayValue = formatCurrency(value);
                                break;
                            case 'orders':
                                displayValue = `${value} зак.`;
                                break;
                            case 'clients':
                                displayValue = `${value} клиент.`;
                                break;
                            case 'trips':
                                displayValue = `${value} поезд.`;
                                break;
                            default:
                                displayValue = value;
                        }

                        return (
                            <div key={index} className="chart-bar-container">
                                <div className="chart-bar" style={{
                                    height: `${Math.max(heightPercentage, 5)}%`, // Минимум 5% для видимости
                                    backgroundColor: isCurrentMonth ? 'var(--primary)' : 'var(--light-gray)',
                                    background: isCurrentMonth
                                        ? 'linear-gradient(to top, var(--primary) 0%, var(--primary-dark) 100%)'
                                        : 'linear-gradient(to top, var(--light-gray) 0%, #cbd5e0 100%)'
                                }}>
                                    <div className="chart-bar-value">
                                        {displayValue}
                                    </div>
                                </div>
                                <div className="chart-label">{item.month}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const renderMetricStatus = (status) => {
        const statusConfig = {
            excellent: {
                color: 'var(--success)',
                icon: <CheckCircle size={12} />,
                label: 'Отлично',
                bgColor: 'rgba(34, 197, 94, 0.1)'
            },
            good: {
                color: 'var(--primary)',
                icon: <CheckCircle size={12} />,
                label: 'Хорошо',
                bgColor: 'rgba(59, 130, 246, 0.1)'
            },
            warning: {
                color: 'var(--warning)',
                icon: <AlertCircle size={12} />,
                label: 'Внимание',
                bgColor: 'rgba(234, 179, 8, 0.1)'
            },
            danger: {
                color: 'var(--error)',
                icon: <AlertTriangle size={12} />,
                label: 'Критично',
                bgColor: 'rgba(239, 68, 68, 0.1)'
            }
        };

        const config = statusConfig[status] || statusConfig.good;

        return (
            <span
                className="metric-status"
                style={{
                    color: config.color,
                    backgroundColor: config.bgColor,
                    padding: '4px 8px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '12px'
                }}
            >
                {config.icon}
                <span>{config.label}</span>
            </span>
        );
    };

    if (loading && analyticsData.monthlyData.length === 0) {
        return (
            <div className="loading-container">
                <Loader size={48} className="spinning" />
                <p>Загрузка аналитики...</p>
            </div>
        );
    }

    return (
        <div className="admin-analytics">
            {/* Боковая панель */}
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <div className="admin-logo">
                        <BarChart size={32} />
                        <div>
                            <h2>Build<span>Trans</span><span className="admin-badge">Analytics</span></h2>
                            <p className="admin-subtitle">Аналитика системы</p>
                        </div>
                    </div>
                </div>

                <nav className="admin-sidebar-nav">
                    <div className="nav-section">
                        <h3>Основное</h3>
                        <button
                            className="nav-item"
                            onClick={() => handleNavigation('/AdminDashboard')}
                        >
                            <HomeIcon size={20} />
                            <span>Назад в панель</span>
                        </button>
                        <button
                            className="nav-item active"
                            onClick={() => setSelectedMetric("overview")}
                        >
                            <BarChart size={20} />
                            <span>Общая аналитика</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Экспорт</h3>
                        <button
                            className="nav-item"
                            onClick={() => handleExportData('revenue')}
                        >
                            <Download size={20} />
                            <span>Экспорт выручки</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => handleExportData('trips')}
                        >
                            <Truck size={20} />
                            <span>Экспорт поездок</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => handleExportData('requests')}
                        >
                            <FileText size={20} />
                            <span>Экспорт заявок</span>
                        </button>
                    </div>
                </nav>

                <div className="admin-sidebar-footer">
                    <div className="system-info">
                        <Database size={14} />
                        <div>
                            <strong>Аналитика активна</strong>
                            <small>Данные обновлены только что</small>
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
                        <h1>Аналитика системы</h1>
                        <div className="time-range-selector">
                            {timeFilters.map(filter => (
                                <button
                                    key={filter.value}
                                    className={`time-btn ${timeRange === filter.value ? 'active' : ''}`}
                                    onClick={() => setTimeRange(filter.value)}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="admin-top-bar-right">
                        <button
                            className="icon-btn"
                            onClick={handleRefresh}
                            disabled={loadingChart}
                            title="Обновить данные"
                        >
                            <RefreshCw size={20} className={loadingChart ? 'spinning' : ''} />
                        </button>

                        <div className="admin-profile">
                            <div className="admin-avatar">
                                <BarChart size={20} />
                            </div>
                            <div className="admin-info">
                                <strong>Аналитик системы</strong>
                                <small>Admin Analytics</small>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Контент аналитики */}
                <div className="admin-content-wrapper">
                    {/* Заголовок аналитики */}


                    {/* Графики и основная аналитика */}
                    <div className="analytics-main-grid">
                        {/* Левая колонка - Графики */}
                        <div className="analytics-left-column">
                            <div className="analytics-card">
                                <div className="analytics-card-header">
                                    <h3>Динамика {activeChart === 'revenue' ? 'выручки' :
                                        activeChart === 'orders' ? 'заказов' : 'клиентов'}</h3>
                                    <div className="card-actions">
                                        <button
                                            className="icon-btn small"
                                            onClick={() => handleExportData(activeChart)}
                                            title="Экспорт данных"
                                        >
                                            <Download size={14} />
                                        </button>
                                        <button
                                            className="icon-btn small"
                                            onClick={handleRefresh}
                                            disabled={loadingChart}
                                            title="Обновить график"
                                        >
                                            <RefreshCw size={14} className={loadingChart ? 'spinning' : ''} />
                                        </button>
                                    </div>
                                </div>
                                <div className="analytics-card-body">
                                    {renderChart(activeChart)}
                                </div>
                                <div className="analytics-card-footer">
                                    <div className="chart-stats">
                                        <div className="chart-stat">
                                            <span className="stat-label">Текущий:</span>
                                            <span className="stat-value">
                                                {activeChart === 'revenue' ?
                                                    formatCurrency(analyticsData.monthlyData[analyticsData.monthlyData.length - 1]?.revenue || 0) :
                                                    activeChart === 'orders' ?
                                                        (analyticsData.monthlyData[analyticsData.monthlyData.length - 1]?.orders || 0) :
                                                        (analyticsData.monthlyData[analyticsData.monthlyData.length - 1]?.clients || 0)}
                                            </span>
                                        </div>
                                        <div className="chart-stat">
                                            <span className="stat-label">Средний рост:</span>
                                            <span className={`stat-value ${
                                                activeChart === 'revenue' ?
                                                    analyticsData.revenueGrowth >= 0 ? 'success' : 'error' :
                                                    activeChart === 'orders' ?
                                                        analyticsData.tripGrowth >= 0 ? 'success' : 'error' :
                                                        analyticsData.clientGrowth >= 0 ? 'success' : 'error'
                                            }`}>
                                                {activeChart === 'revenue' ?
                                                    `${analyticsData.revenueGrowth > 0 ? '+' : ''}${analyticsData.revenueGrowth.toFixed(1)}%` :
                                                    activeChart === 'orders' ?
                                                        `${analyticsData.tripGrowth > 0 ? '+' : ''}${analyticsData.tripGrowth.toFixed(1)}%` :
                                                        `${analyticsData.clientGrowth > 0 ? '+' : ''}${analyticsData.clientGrowth.toFixed(1)}%`}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Показатели эффективности */}

                        </div>

                        {/* Правая колонка - Детальная аналитика */}
                        <div className="analytics-right-column">
                            {/* Статистика по типам заказов */}
                            <div className="analytics-card">
                                <div className="analytics-card-header">
                                    <h3>Распределение по типам груза</h3>
                                    <button className="analytics-btn-link">
                                        Детали <ChevronRight size={16}/>
                                    </button>
                                </div>

                                {analyticsData.tripTypes.length > 0 ? (
                                    <div className="pie-chart-container">
                                        {/* Круговая диаграмма */}
                                        <div className="pie-chart-wrapper">
                                            {/* Рассчитываем сегменты для conic-gradient */}
                                            <div
                                                className="pie-chart"
                                                style={{
                                                    '--color-1': 'var(--color-1)',
                                                    '--color-2': 'var(--color-2)',
                                                    '--color-3': 'var(--color-3)',
                                                    '--color-4': 'var(--color-4)',
                                                    '--color-5': 'var(--color-5)',
                                                    '--segment-1': `${analyticsData.tripTypes[0].percentage || 0}%`,
                                                    '--segment-2': `${(analyticsData.tripTypes[1]?.percentage || 0) + (analyticsData.tripTypes[0].percentage || 0)}%`,
                                                    '--segment-3': `${(analyticsData.tripTypes[2]?.percentage || 0) + (analyticsData.tripTypes[1]?.percentage || 0) + (analyticsData.tripTypes[0].percentage || 0)}%`,
                                                    '--segment-4': `${(analyticsData.tripTypes[3]?.percentage || 0) + (analyticsData.tripTypes[2]?.percentage || 0) + (analyticsData.tripTypes[1]?.percentage || 0) + (analyticsData.tripTypes[0].percentage || 0)}%`,
                                                    '--segment-5': `${(analyticsData.tripTypes[4]?.percentage || 0) + (analyticsData.tripTypes[3]?.percentage || 0) + (analyticsData.tripTypes[2]?.percentage || 0) + (analyticsData.tripTypes[1]?.percentage || 0) + (analyticsData.tripTypes[0].percentage || 0)}%`
                                                }}
                                            />
                                            <div className="pie-chart-center">
                                                <div className="pie-chart-total">
                                                    {analyticsData.tripTypes.reduce((sum, type) => sum + type.count, 0)}
                                                </div>
                                                <div className="pie-chart-label">Всего заказов</div>
                                            </div>
                                        </div>

                                        {/* Легенда */}
                                        <div className="pie-chart-legend">
                                            {analyticsData.tripTypes.slice(0, 5).map((type, index) => {
                                                const colors = [
                                                    'var(--color-1)',
                                                    'var(--color-2)',
                                                    'var(--color-3)',
                                                    'var(--color-4)',
                                                    'var(--color-5)'
                                                ];
                                                const color = colors[index] || 'var(--gray)';

                                                return (
                                                    <div key={index} className="legend-item">
                                                        <div className="legend-info">
                                                            <div
                                                                className="legend-color"
                                                                style={{
                                                                    backgroundColor: color,
                                                                    boxShadow: `0 0 0 2px ${color}20`
                                                                }}
                                                            />
                                                            <span className="legend-name">{type.type}</span>
                                                            <span className="legend-percentage">
                                    {type.percentage ? type.percentage.toFixed(1) : 0}%
                                </span>
                                                        </div>
                                                        <div className="legend-stats">
                                                            <div className="legend-count">{type.count} зак.</div>

                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="no-data-message">
                                        <Package size={48}/>
                                        <p>Нет данных о типах груза</p>
                                    </div>
                                )}
                            </div>

                            {/* Географическая статистика */}
                            <div className="analytics-card">
                                <div className="analytics-card-header">
                                    <h3>География заказов</h3>
                                    <button className="analytics-btn-link">
                                        <Globe size={16}/> Карта
                                    </button>
                                </div>
                                <div className="geo-stats-table">
                                    <table>
                                        <thead>
                                        <tr>
                                            <th>Регион</th>
                                            <th>Заказы</th>
                                            <th>Рост</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {analyticsData.geoDistribution.slice(0, 5).map((region, index) => (
                                            <tr key={index}>
                                                <td>
                                                    <div className="geo-region">
                                                        <MapPin size={14}/>
                                                        <span>{region.region}</span>
                                                    </div>
                                                </td>
                                                <td>{region.orders}</td>
                                                <td>
                                                        <span className={`growth-badge ${region.trend}`}>
                                                            {region.growth}
                                                        </span>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Нижняя панель с дополнительной аналитикой */}
                    <div className="analytics-bottom-section">
                        <div className="analytics-card full-width">
                            <div className="analytics-card-header">
                                <h3>Детализация по времени суток</h3>
                                <div className="time-filters">
                                    <span className="time-filter-label">Часы пик:</span>
                                    <select className="time-select">
                                        <option>00:00 - 04:00</option>
                                        <option>04:00 - 08:00</option>
                                        <option>08:00 - 12:00</option>
                                        <option>12:00 - 16:00</option>
                                        <option>16:00 - 20:00</option>
                                        <option>20:00 - 00:00</option>
                                    </select>
                                </div>
                            </div>
                            <div className="time-trends-chart">
                                <div className="trends-grid">
                                    {analyticsData.timeTrends.map((trend, index) => (
                                        <div key={index} className="trend-item">
                                            <div className="trend-hour">{trend.hour}</div>
                                            <div className="trend-bar">
                                                <div
                                                    className="bar-fill"
                                                    style={{
                                                        width: `${(trend.orders / Math.max(...analyticsData.timeTrends.map(t => t.orders)) || 1) * 100}%`,
                                                        backgroundColor: index >= 2 && index <= 4 ?
                                                            'var(--primary)' : 'var(--light-gray)'
                                                    }}
                                                ></div>
                                            </div>
                                            <div className="trend-values">
                                                <span className="orders-value">{trend.orders} зак.</span>
                                                <span className="revenue-value">{trend.revenue}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="analytics-card full-width">
                            <div className="analytics-card-header">
                                <h3>Системные показатели</h3>
                                <span className="system-health-badge">
                                    Здоровье системы: {
                                    analyticsData.systemMetrics.length > 0 ?
                                        `${Math.round(
                                            analyticsData.systemMetrics
                                                .filter(m => m.status === 'excellent' || m.status === 'good')
                                                .length / analyticsData.systemMetrics.length * 100
                                        )}%` :
                                        '0%'
                                }
                                </span>
                            </div>
                            <div className="system-metrics-grid">
                                {analyticsData.systemMetrics.map((metric, index) => (
                                    <div key={index} className="system-metric-card">
                                        <div className="metric-header">
                                        <h4>{metric.name}</h4>
                                            <span className={`metric-trend ${metric.trend}`}>
                                                {metric.trend === 'up' ? <TrendingUp size={12} /> :
                                                    metric.trend === 'down' ? <TrendingDown size={12} /> :
                                                        <Activity size={12} />}
                                            </span>
                                        </div>
                                        <div className="metric-value">{metric.value}</div>
                                        <div className="metric-status-bar">
                                            <div
                                                className="status-fill"
                                                style={{
                                                    width: `${parseFloat(metric.value) || 0}%`,
                                                    backgroundColor: metric.status === 'excellent' ? 'var(--success)' :
                                                        metric.status === 'good' ? 'var(--primary)' :
                                                            metric.status === 'warning' ? 'var(--warning)' : 'var(--error)'
                                                }}
                                            ></div>
                                        </div>
                                        <div className="metric-status">
                                            {renderMetricStatus(metric.status)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Футер аналитики */}
                    <footer className="analytics-footer">
                        <div className="analytics-summary">
                            <div className="summary-item">
                                <span className="summary-label">Всего данных загружено:</span>
                                <span className="summary-value">
                                    {analyticsData.monthlyData.reduce((sum, month) => sum + month.orders, 0)} заказов
                                </span>
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Общая внесенная предоплата:</span>
                                <span className="summary-value">
                                    {formatCurrency(analyticsData.revenue)}
                                </span>
                            </div>
                        </div>

                        <div className="analytics-export">
                            <button className="btn-primary" onClick={() => handleExportData('full-report')}>
                                <Download size={16} />
                                Полный отчет
                            </button>
                            <button className="btn-secondary" onClick={() => {
                                // Создание краткой сводки
                                const summary = `
Дата создания: ${new Date().toLocaleString()}
Общая выручка: ${formatCurrency(analyticsData.revenue)}
Клиенты: ${analyticsData.totalClients}
Поездки: ${analyticsData.totalTrips}
Среднее время доставки: ${analyticsData.avgDeliveryTime.toFixed(1)}ч
Завершено поездок: ${analyticsData.completedTrips}
Активные водители: ${analyticsData.activeDrivers}
                                `.trim();

                                const blob = new Blob([summary], { type: 'text/plain' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'краткая_сводка.txt';
                                a.click();
                            }}>
                                <FileText size={16} />
                                Краткая сводка
                            </button>
                        </div>
                    </footer>
                </div>
            </main>
        </div>
    );
}

export default AdminAnalytics;