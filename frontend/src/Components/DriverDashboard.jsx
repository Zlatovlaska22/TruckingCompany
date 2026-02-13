import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Truck,
    MapPin,
    Clock,
    Package,
    Navigation,
    Phone,
    User,
    Bell,
    LogOut,
    FileText,
    CheckCircle,
    AlertCircle,
    Battery,
    Thermometer,
    Fuel,
    ChevronRight,
    Play,
    Pause,
    RefreshCw,
    MessageSquare,
    Star,
    Shield,
    Loader,
    AlertTriangle,
    HardDrive,
    HelpCircle,
    Check,
    X,
    Volume2,
    Maximize2,
    Activity
} from "lucide-react";
import "./css/DriverDashboard.css";

function DriverDashboard() {
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [isOnDuty, setIsOnDuty] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingData, setLoadingData] = useState(false);

    // Состояние для видео
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [currentVideoTime, setCurrentVideoTime] = useState(0);
    const [videoDuration, setVideoDuration] = useState(0);
    const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);

    // Данные пользователя
    const [userData, setUserData] = useState(null);
    const [driverInfo, setDriverInfo] = useState({
        name: "Загрузка...",
        id: "DRV-000"
    });

    // Данные транспортного средства
    const [vehicleData, setVehicleData] = useState(null);
    const [vehicleStatus, setVehicleStatus] = useState({
        fuel: 0,
        temperature: 0,
        battery: 0,
        mileage: 0,
        status: "unknown"
    });

    // Текущие и будущие поездки
    const [currentTrip, setCurrentTrip] = useState(null);
    const [upcomingTrips, setUpcomingTrips] = useState([]);

    // Документы и уведомления
    const [documents, setDocuments] = useState([]);
    const [notifications, setNotifications] = useState([]);

    // Тест по ПДД - обновленные вопросы с видео-контентом


    const [pddScore, setPddScore] = useState(0);
    const [showPddResults, setShowPddResults] = useState(false);
    const [selectedVideo, setSelectedVideo] = useState({
        id: 1,
        title: "Основы безопасного вождения грузового транспорта",
        description: "Полный обзор правил дорожного движения для водителей грузовых автомобилей",
        duration: "15:30",
        url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4", // Тестовое видео
        thumbnail: "https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
    });

    // Видео материалы
    const [videos, setVideos] = useState([
        {
            id: 1,
            title: "Основы безопасного вождения грузового транспорта",
            description: "Полный обзор правил дорожного движения для водителей грузовых автомобилей",
            duration: "15:30",
            url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
            thumbnail: "https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            category: "Безопасность"
        },
        {
            id: 2,
            title: "Экстренное торможение и маневрирование",
            description: "Техники безопасного управления грузовым автомобилем в экстренных ситуациях",
            duration: "12:45",
            url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
            thumbnail: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            category: "Безопасность"
        },
        {
            id: 3,
            title: "Погрузка и крепление груза",
            description: "Правила безопасной погрузки и крепления различных видов грузов",
            duration: "18:20",
            url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
            thumbnail: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            category: "Грузоперевозки"
        }
    ]);

    // Функции для работы с видео
    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isVideoPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsVideoPlaying(!isVideoPlaying);
        }
    };

    const handleVideoEnd = () => {
        setIsVideoPlaying(false);
        setCurrentVideoTime(0);
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setVideoDuration(videoRef.current.duration);
        }
    };

    const handleSeek = (time) => {
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentVideoTime(time);
        }
    };

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (videoRef.current) {
            videoRef.current.volume = newVolume;
        }
    };

    const toggleMute = () => {
        setIsMuted(!isMuted);
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            videoRef.current.requestFullscreen();
            setIsVideoFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsVideoFullscreen(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSelectVideo = (video) => {
        setSelectedVideo(video);
        setIsVideoPlaying(false);
        setCurrentVideoTime(0);

        // Если видео уже загружено, меняем источник
        if (videoRef.current) {
            videoRef.current.src = video.url;
            videoRef.current.load();
        }
    };

    const handleJumpToQuestion = (question) => {
        if (videoRef.current) {
            handleSeek(question.videoTime);
            if (!isVideoPlaying) {
                handlePlayPause();
            }
        }
    };

    // Остальные функции остаются без изменений...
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

    const getToken = () => {
        return localStorage.getItem('jwtToken');
    };

    const loadDriverData = async () => {
        setLoadingData(true);
        try {
            const token = getToken();
            if (!token) {
                navigate('/');
                return;
            }

            const decoded = decodeJWT(token);
            const driverId = decoded?.userId || decoded?.id;
            const username = decoded?.username || decoded?.sub;

            if (!driverId) {
                console.error("Не удалось получить ID водителя из токена");
                return;
            }

            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            // Упрощенная загрузка данных
            const [tripsResponse, transportResponse] = await Promise.all([
                axios.get('http://localhost:8080/api/trip', { headers }).catch(() => ({ data: [] })),
                axios.get('http://localhost:8080/api/transport', { headers }).catch(() => ({ data: [] }))
            ]);

            setDriverInfo({
                name: username || `Водитель ${driverId}`,
                id: `DRV-${String(driverId).padStart(3, '0')}`
            });

            const transports = transportResponse.data || [];
            const driverTransport = transports.find(t => t.driverId === parseInt(driverId));
            setVehicleData(driverTransport);

            if (driverTransport) {
                setVehicleStatus({
                    fuel: 75 + Math.random() * 25,
                    temperature: -10 + Math.random() * 20,
                    battery: 80 + Math.random() * 20,
                    mileage: driverTransport.mileage || 125430,
                    status: driverTransport.status || 'AVAILABLE'
                });
            }

            const allTrips = tripsResponse.data || [];
            const driverTrips = allTrips.filter(trip =>
                trip.driverId === parseInt(driverId) ||
                trip.transport?.driverId === parseInt(driverId)
            );

            const current = driverTrips.find(trip => trip.status === 'IN_PROGRESS');
            setCurrentTrip(current || null);

            const upcoming = driverTrips.filter(trip => trip.status === 'SCHEDULED');
            setUpcomingTrips(upcoming.slice(0, 2));

            const newNotifications = [
                ...upcoming.map(trip => ({
                    type: "info",
                    message: `Новый рейс: ${trip.id}`,
                    time: "10 мин назад"
                })),
                {
                    type: "warning",
                    message: vehicleStatus.fuel < 30 ? "Низкий уровень топлива" : "Погода: ожидается снегопад",
                    time: "1 час назад"
                }
            ];
            setNotifications(newNotifications);

        } catch (error) {
            console.error("Ошибка загрузки данных водителя:", error);
            if (error.response?.status === 401) {
                localStorage.removeItem('jwtToken');
                navigate('/');
            }
        } finally {
            setLoading(false);
            setLoadingData(false);
        }
    };

    useEffect(() => {
        loadDriverData();
        const interval = setInterval(() => {
            if (isOnDuty) {
                loadDriverData();
            }
        }, 30000);

        // Очистка при размонтировании
        return () => {
            clearInterval(interval);
            if (videoRef.current) {
                videoRef.current.pause();
            }
        };
    }, [isOnDuty]);

    // Остальные обработчики...
    const handleStartDuty = async () => {
        try {
            const token = getToken();
            const headers = { Authorization: `Bearer ${token}` };

            if (vehicleData) {
                await axios.put(`http://localhost:8080/api/transport/${vehicleData.id}`, {
                    ...vehicleData,
                    status: 'IN_TRANSIT'
                }, { headers });
            }

            setIsOnDuty(true);
        } catch (error) {
            console.error("Ошибка начала смены:", error);
        }
    };

    const handleEndDuty = async () => {
        try {
            const token = getToken();
            const headers = { Authorization: `Bearer ${token}` };

            if (vehicleData) {
                await axios.put(`http://localhost:8080/api/transport/${vehicleData.id}`, {
                    ...vehicleData,
                    status: 'AVAILABLE'
                }, { headers });
            }

            setIsOnDuty(false);
        } catch (error) {
            console.error("Ошибка завершения смены:", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        navigate('/');
    };

    const handleRefreshData = () => {
        loadDriverData();
    };

    const handleContactDispatcher = () => {
        alert("Диспетчер: +7 999 911-22-33");
    };

    if (loading) {
        return (
            <div className="loading-container">
                <Loader size={48} className="spinning" />
                <p>Загрузка панели водителя...</p>
            </div>
        );
    }

    return (
        <div className="driver-dashboard">
            {/* Боковая панель */}
            <aside className="driver-sidebar">
                <div className="driver-sidebar-header">
                    <div className="driver-logo">
                        <Truck size={32} />
                        <div>
                            <h2>Build<span>Trans</span></h2>
                            <p className="driver-subtitle">Панель водителя</p>
                        </div>
                    </div>
                </div>

                <div className="driver-profile-card">
                    <div className="driver-avatar">
                        <User size={24} />
                    </div>
                    <div className="driver-info">
                        <h3>{driverInfo.name}</h3>
                        <p className="driver-id">{driverInfo.id}</p>
                        <div className="driver-status">
                            <span className={`status-dot ${isOnDuty ? 'online' : 'offline'}`}></span>
                            <span>{isOnDuty ? 'На смене' : 'Вне смены'}</span>
                        </div>
                    </div>
                </div>

                <nav className="driver-sidebar-nav">
                    <div className="nav-section">
                        <h3>Основное</h3>
                        <button className="nav-item" onClick={() => navigate('/driver/trips')}>
                            <Package size={20} />
                            <span>Мои рейсы</span>
                        </button>
                        <button className="nav-item" onClick={() => navigate('/driver/transport')}>
                            <Truck size={20} />
                            <span>Мой транспорт</span>
                        </button>
                        <button className="nav-item active" onClick={() => navigate('/driver/safety')}>
                            <Shield size={20} />
                            <span>Безопасность</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <button className="nav-item danger" onClick={handleLogout}>
                            <LogOut size={20} />
                            <span>Выйти</span>
                        </button>
                    </div>
                </nav>

                <div className="driver-sidebar-footer">
                    <div className="emergency-contact">
                        <Phone size={16} />
                        <div>
                            <strong>Экстренная связь</strong>
                            <small>+7 999 911-22-33</small>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Основной контент */}
            <main className="driver-main-content">
                <header className="driver-top-bar">
                    <div className="driver-top-bar-left">
                        <h1>Безопасность и обучение</h1>
                        <div className="vehicle-info">
                            <Shield size={18} />
                            <span>Тестирование по ПДД и обучающие материалы</span>
                        </div>
                    </div>

                    <div className="driver-top-bar-right">
                        <button className="icon-btn" onClick={handleRefreshData} disabled={loadingData}>
                            <RefreshCw size={20} className={loadingData ? 'spinning' : ''} />
                        </button>
                        <button className="emergency-btn" onClick={handleContactDispatcher}>
                            <Phone size={18} />
                            Диспетчер
                        </button>
                    </div>
                </header>

                <div className="driver-content-wrapper">
                    <div className="driver-content-grid">
                        {/* Левая колонка - Видео и тест */}
                        <div className="left-column">
                            {/* Видеоплеер */}
                            <div className="pdd-video-card">
                                <div className="card-header">
                                    <h3>{selectedVideo.title}</h3>
                                    <HelpCircle size={18} />
                                </div>

                                <div className="video-player-container">
                                    <div className="video-wrapper">
                                        <video
                                            ref={videoRef}
                                            src={selectedVideo.url}
                                            poster={selectedVideo.thumbnail}
                                            className="video-element"
                                            onPlay={() => setIsVideoPlaying(true)}
                                            onPause={() => setIsVideoPlaying(false)}
                                            onEnded={handleVideoEnd}
                                            onLoadedMetadata={handleLoadedMetadata}
                                            controls={false} // Скрываем стандартные контролы
                                        />

                                        <div className="video-controls-overlay">
                                            <button
                                                className="video-play-btn"
                                                onClick={handlePlayPause}
                                            >
                                                {isVideoPlaying ? <Pause size={24} /> : <Play size={24} />}
                                            </button>
                                        </div>

                                        <div className="video-controls">
                                            <div className="video-progress-bar">
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max={videoDuration || 100}
                                                    value={currentVideoTime}
                                                    onChange={(e) => handleSeek(parseFloat(e.target.value))}
                                                    className="progress-slider"
                                                />
                                            </div>

                                            <div className="video-controls-bottom">
                                                <div className="time-display">
                                                    <span>{formatTime(currentVideoTime)}</span>
                                                    <span> / </span>
                                                    <span>{formatTime(videoDuration)}</span>
                                                </div>

                                                <div className="control-buttons">
                                                    <button
                                                        className="control-btn"
                                                        onClick={toggleMute}
                                                        title={isMuted ? "Включить звук" : "Выключить звук"}
                                                    >
                                                        <Volume2 size={18} />
                                                    </button>

                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="1"
                                                        step="0.1"
                                                        value={volume}
                                                        onChange={handleVolumeChange}
                                                        className="volume-slider"
                                                    />

                                                    <button
                                                        className="control-btn"
                                                        onClick={toggleFullscreen}
                                                        title="Полноэкранный режим"
                                                    >
                                                        <Maximize2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="video-info">
                                        <h4>{selectedVideo.title}</h4>
                                        <p>{selectedVideo.description}</p>
                                        <div className="video-meta">
                                            <span className="video-duration-badge">
                                                <Clock size={14} />
                                                {selectedVideo.duration}
                                            </span>
                                            <span className="video-category">
                                                {selectedVideo.category}
                                            </span>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                        {/* Правая колонка - Дополнительные видео и уведомления */}
                        <div className="right-column">
                            {/* Библиотека видео */}
                            <div className="videos-library-card">
                                <div className="card-header">
                                    <h3>Обучающие материалы</h3>
                                    <Play size={18} />
                                </div>

                                <div className="videos-list">
                                    {videos.map(video => (
                                        <div
                                            key={video.id}
                                            className={`video-item ${selectedVideo.id === video.id ? 'active' : ''}`}
                                            onClick={() => handleSelectVideo(video)}
                                        >
                                            <div className="video-thumb">
                                                <img src={video.thumbnail} alt={video.title} />
                                                <div className="video-duration-overlay">
                                                    <Clock size={12} />
                                                    {video.duration}
                                                </div>
                                            </div>
                                            <div className="video-item-info">
                                                <h4>{video.title}</h4>
                                                <p>{video.description.substring(0, 80)}...</p>
                                                <div className="video-item-meta">
                                                    <span className="category-badge">{video.category}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Футер */}
                    <footer className="driver-footer">
                        <div className="footer-info">
                            <p>© 2024 BuildTrans • Водитель: {driverInfo.name} • ID: {driverInfo.id}</p>
                            <div className="footer-status">
                                <span className="learning-status">
                                    {isVideoPlaying ? 'Сейчас смотрите: ' + selectedVideo.title : 'Обучение приостановлено'}
                                </span>
                            </div>
                        </div>
                    </footer>
                </div>
            </main>
        </div>
    );
}

export default DriverDashboard;