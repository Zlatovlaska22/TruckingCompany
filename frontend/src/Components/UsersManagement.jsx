import { useState, useEffect } from "react";
import axios from "axios";
import * as XLSX from 'xlsx'; // Для экспорта в Excel
import { saveAs } from 'file-saver'; // Для сохранения файла
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
    Bell,
    Search,
    Filter,
    UserPlus,
    Edit,
    Trash2,
    Eye,
    MoreVertical,
    Download,
    Upload,
    Shield,
    User,
    Users,
    Mail,
    Phone,
    Calendar,
    CheckCircle,
    XCircle,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Lock,
    Unlock,
    AlertCircle,
    BarChart,
    Home as HomeIcon,
    Truck,
    MapPin,
    FileText,
    Settings,
    LogOut,
    Database,
    Package
} from "lucide-react";
import "./css/UsersManagement.css";
import {useNavigate} from "react-router-dom";

function UsersManagement() {

    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("users");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [usersPerPage, setUsersPerPage] = useState(5);
    const [editingRoleId, setEditingRoleId] = useState(null);

    // Добавляем состояние для модального окна
    const [showExportModal, setShowExportModal] = useState(false);
    const handleNavigation = (path) => {
        navigate(path);
    };

    // Состояния для данных из API
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Роли пользователей
    const roles = [
        { value: "all", label: "Все роли" },
        { value: "ADMIN", label: "Администраторы" },
        { value: "DRIVER", label: "Водители" },
        { value: "USER", label: "Клиенты" }
    ];

    // Статусы пользователей
    const statuses = [
        { value: "all", label: "Все статусы" },
        { value: "active", label: "Активные" },
        { value: "inactive", label: "Неактивные" },
        { value: "suspended", label: "Заблокированные" }
    ];

    // Загрузка пользователей из API
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                page: currentPage,
                size: usersPerPage,
            };

            // Добавляем фильтры если они есть
            if (searchTerm) {
                params.name = searchTerm;
            }

            if (filterRole && filterRole !== "all") {
                params.role = filterRole;
            }

            const response = await axios.get("http://localhost:8080/admin/clients/list", { params });
            const userData = response.data;

            setUsers(userData.content || []);
            setTotalUsers(userData.totalElements || 0);
            setTotalPages(userData.totalPages || 1);
        } catch (err) {
            setError(err.message);
            console.error("Ошибка загрузки пользователей:", err);
        } finally {
            setLoading(false);
        }
    };

    // Загрузка статистики
    const fetchDashboardStats = async () => {
        try {
            const response = await axios.get("http://localhost:8080/admin/clients/dashboard");
            setTotalUsers(response.data.totalUsers || 0);
        } catch (err) {
            console.error("Ошибка загрузки статистики:", err);
        }
    };

    // Изменение роли пользователя
    const handleChangeRole = async (userId, newRole) => {
        try {
            await axios.post("http://localhost:8080/admin/clients/change-role", {
                clientId: userId,
                newRole: newRole
            });

            // Обновляем пользователя в списке
            setUsers(prevUsers =>
                prevUsers.map(user =>
                    user.id === userId ? { ...user, role: newRole } : user
                )
            );

            // Закрываем режим редактирования
            setEditingRoleId(null);

            alert("Роль успешно изменена");
        } catch (err) {
            alert(`Ошибка: ${err.response?.data || err.message}`);
        }
    };

    // Эффекты для загрузки данных
    useEffect(() => {
        fetchUsers();
    }, [currentPage, usersPerPage, searchTerm, filterRole]);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    // Обработчики изменений
    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(0); // Сброс на первую страницу при поиске
    };

    const handleFilterRoleChange = (e) => {
        setFilterRole(e.target.value);
        setCurrentPage(0);
    };

    const handleFilterStatusChange = (e) => {
        setFilterStatus(e.target.value);
        setCurrentPage(0);
    };

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleUsersPerPageChange = (value) => {
        setUsersPerPage(Number(value));
        setCurrentPage(0); // Сброс на первую страницу
    };

    // Форматирование данных из API
    const formatUserData = (user) => {
        // Преобразование роли из бэкенда в читаемый формат
        const getRoleLabel = (role) => {
            switch(role) {
                case 'ADMIN': return 'Администратор';
                case 'DRIVER': return 'Водитель';
                case 'USER': return 'Клиент';
                default: return role;
            }
        };

        // Форматирование даты
        const formatDate = (dateString) => {
            if (!dateString) return 'Не указана';
            try {
                const date = new Date(dateString);
                return date.toLocaleDateString('ru-RU');
            } catch (e) {
                return dateString;
            }
        };

        // Получение цвета аватара
        const getAvatarColor = (id) => {
            const colors = ['#f0b429', '#38a169', '#3182ce', '#9b59b6', '#e74c3c', '#3498db'];
            return colors[id % colors.length];
        };

        // Получение статуса (предполагаем, что есть поле enabled)
        const getStatus = (user) => {
            return user.enabled ? 'active' : 'inactive';
        };

        return {
            id: user.id,
            name: user.name || user.username || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
            email: user.email,
            phone: user.phone || user.phoneNumber || 'Не указан',
            role: user.role,
            roleLabel: getRoleLabel(user.role),
            registrationDate: formatDate(user.createdAt || user.registrationDate),
            lastLogin: formatDate(user.lastLogin),
            status: getStatus(user),
            orders: user.orderCount || 0,
            avatarColor: getAvatarColor(user.id),
            enabled: user.enabled
        };
    };

    // Маппинг данных из API
    const formattedUsers = users.map(formatUserData);

    // Статистика по пользователям (динамическая)
    const userStats = [
        {
            label: "Всего пользователей",
            value: totalUsers,
            icon: <Users size={24} />,
            color: "primary"
        },
        {
            label: "Активных",
            value: formattedUsers.filter(u => u.status === "active").length,
            icon: <CheckCircle size={24} />,
            color: "success"
        },
        {
            label: "Клиентов",
            value: formattedUsers.filter(u => u.role === "USER").length,
            icon: <User size={24} />,
            color: "info"
        },
        {
            label: "Водителей",
            value: formattedUsers.filter(u => u.role === "DRIVER").length,
            icon: <Shield size={24} />,
            color: "warning"
        }
    ];

    // Обработчики действий
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedUsers(formattedUsers.map(user => user.id));
        } else {
            setSelectedUsers([]);
        }
    };

    const handleSelectUser = (userId) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const handleEditUser = (userId) => {
        alert(`Редактирование пользователя: ${userId}`);
        // Логика редактирования пользователя
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm(`Вы уверены, что хотите удалить пользователя?`)) {
            try {
                // Здесь будет вызов API для удаления
                // await axios.delete(`http://localhost:8080/admin/clients/${userId}`);
                fetchUsers(); // Перезагружаем список
                alert(`Пользователь удален`);
            } catch (err) {
                alert(`Ошибка: ${err.message}`);
            }
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        try {
            // Здесь будет вызов API для изменения статуса
            // await axios.put(`http://localhost:8080/admin/clients/${userId}/status`, {
            //     enabled: currentStatus !== "active"
            // });
            fetchUsers(); // Перезагружаем список
            alert(`Статус пользователя изменен`);
        } catch (err) {
            alert(`Ошибка: ${err.message}`);
        }
    };

    const handleExportUsers = (format = 'excel') => {
        if (formattedUsers.length === 0) {
            alert("Нет данных для экспорта");
            return;
        }

        const exportData = formattedUsers.map(user => ({
            'ID': user.id,
            'Имя': user.name,
            'Email': user.email,
            'Телефон': user.phone,
            'Роль': user.roleLabel,
            'Статус': getStatusLabel(user.status),
            'Дата регистрации': user.registrationDate,
            'Последний вход': user.lastLogin || 'Не указан',
            'Количество заказов': user.orders,
            'Активен': user.enabled ? 'Да' : 'Нет'
        }));

        // Создаем рабочую книгу Excel
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Пользователи");

        // Настраиваем ширину столбцов
        const colWidths = [
            { wch: 10 }, // ID
            { wch: 25 }, // Имя
            { wch: 30 }, // Email
            { wch: 15 }, // Телефон
            { wch: 15 }, // Роль
            { wch: 15 }, // Статус
            { wch: 15 }, // Дата регистрации
            { wch: 15 }, // Последний вход
            { wch: 10 }, // Заказы
            { wch: 10 }  // Активен
        ];
        worksheet['!cols'] = colWidths;

        // Генерируем имя файла с датой
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0];
        const timeStr = date.toTimeString().split(' ')[0].replace(/:/g, '-');
        const filename = `users_export_${dateStr}_${timeStr}`;

        try {
            if (format === 'excel') {
                // Экспорт в Excel
                const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
                const data = new Blob([excelBuffer], {
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                });
                saveAs(data, `${filename}.xlsx`);
                alert("Файл Excel успешно экспортирован!");
            } else {
                // Экспорт в CSV
                const csv = XLSX.utils.sheet_to_csv(worksheet);
                const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
                saveAs(blob, `${filename}.csv`);
                alert("Файл CSV успешно экспортирован!");
            }

            // Логируем действие экспорта
            console.log(`Экспортировано ${exportData.length} пользователей в формате ${format.toUpperCase()}`);

        } catch (error) {
            console.error("Ошибка при экспорте:", error);
            alert("Ошибка при экспорте файла");
        }
    };

    // Экспорт только выбранных пользователей
    const handleExportSelected = () => {
        if (selectedUsers.length === 0) {
            alert("Выберите пользователей для экспорта");
            return;
        }

        const selectedData = formattedUsers
            .filter(user => selectedUsers.includes(user.id))
            .map(user => ({
                'ID': user.id,
                'Имя': user.name,
                'Email': user.email,
                'Телефон': user.phone,
                'Роль': user.roleLabel,
                'Статус': getStatusLabel(user.status),
                'Дата регистрации': user.registrationDate
            }));

        const worksheet = XLSX.utils.json_to_sheet(selectedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Выбранные пользователи");

        const date = new Date();
        const filename = `selected_users_${date.toISOString().split('T')[0]}`;

        try {
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const data = new Blob([excelBuffer], {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            });
            saveAs(data, `${filename}.xlsx`);
            alert(`Экспортировано ${selectedData.length} пользователей`);
        } catch (error) {
            alert("Ошибка при экспорте");
        }
    };

    // Экспорт в PDF (если нужно)
    const handleExportPDF = async () => {
        try {
            if (formattedUsers.length === 0) {
                alert("Нет данных для экспорта");
                return;
            }

            // Создаем временный элемент для рендеринга таблицы
            const pdfContainer = document.createElement('div');
            pdfContainer.style.position = 'absolute';
            pdfContainer.style.left = '-9999px';
            pdfContainer.style.top = '0';
            pdfContainer.style.width = '800px';
            pdfContainer.style.backgroundColor = 'white';
            pdfContainer.style.padding = '20px';
            pdfContainer.style.fontFamily = 'Arial, sans-serif';

            // Создаем заголовок
            const title = document.createElement('h1');
            title.textContent = 'Отчет по пользователям';
            title.style.textAlign = 'center';
            title.style.color = '#1f2937';
            title.style.marginBottom = '20px';
            title.style.fontSize = '24px';

            // Создаем информацию о дате
            const dateInfo = document.createElement('p');
            dateInfo.textContent = `Дата экспорта: ${new Date().toLocaleDateString('ru-RU')}`;
            dateInfo.style.textAlign = 'center';
            dateInfo.style.color = '#6b7280';
            dateInfo.style.marginBottom = '30px';

            // Создаем таблицу
            const table = document.createElement('table');
            table.style.width = '100%';
            table.style.borderCollapse = 'collapse';
            table.style.marginBottom = '30px';

            // Заголовок таблицы
            const thead = document.createElement('thead');
            const headerRow = document.createElement('tr');
            headerRow.style.backgroundColor = '#f3f4f6';

            const headers = ['ID', 'Имя', 'Email', 'Телефон', 'Роль', 'Статус', 'Дата регистрации'];

            headers.forEach(headerText => {
                const th = document.createElement('th');
                th.textContent = headerText;
                th.style.padding = '12px';
                th.style.textAlign = 'left';
                th.style.borderBottom = '2px solid #e5e7eb';
                th.style.fontWeight = 'bold';
                th.style.color = '#1f2937';
                headerRow.appendChild(th);
            });

            thead.appendChild(headerRow);
            table.appendChild(thead);

            // Тело таблицы
            const tbody = document.createElement('tbody');

            formattedUsers.forEach((user, index) => {
                const row = document.createElement('tr');
                if (index % 2 === 0) {
                    row.style.backgroundColor = '#f9fafb';
                }

                const cells = [
                    user.id,
                    user.name,
                    user.email,
                    user.phone,
                    user.roleLabel,
                    getStatusLabel(user.status),
                    user.registrationDate
                ];

                cells.forEach(cellText => {
                    const td = document.createElement('td');
                    td.textContent = cellText;
                    td.style.padding = '10px 12px';
                    td.style.borderBottom = '1px solid #e5e7eb';
                    td.style.color = '#374151';
                    row.appendChild(td);
                });

                tbody.appendChild(row);
            });

            table.appendChild(tbody);

            // Создаем статистику
            const statsDiv = document.createElement('div');
            statsDiv.style.marginTop = '30px';
            statsDiv.style.padding = '20px';
            statsDiv.style.backgroundColor = '#f3f4f6';
            statsDiv.style.borderRadius = '8px';

            const statsTitle = document.createElement('h3');
            statsTitle.textContent = 'Статистика';
            statsTitle.style.marginBottom = '15px';
            statsTitle.style.color = '#1f2937';

            const statsList = document.createElement('div');
            statsList.style.display = 'grid';
            statsList.style.gridTemplateColumns = 'repeat(2, 1fr)';
            statsList.style.gap = '10px';

            const statsItems = [
                `Всего пользователей: ${formattedUsers.length}`,
                `Активных: ${formattedUsers.filter(u => u.status === "active").length}`,
                `Клиентов: ${formattedUsers.filter(u => u.role === "USER").length}`,
                `Водителей: ${formattedUsers.filter(u => u.role === "DRIVER").length}`,
                `Администраторов: ${formattedUsers.filter(u => u.role === "ADMIN").length}`,
            ];

            statsItems.forEach(item => {
                const statItem = document.createElement('div');
                statItem.textContent = item;
                statItem.style.padding = '8px';
                statItem.style.backgroundColor = 'white';
                statItem.style.borderRadius = '4px';
                statItem.style.color = '#374151';
                statsList.appendChild(statItem);
            });

            statsDiv.appendChild(statsTitle);
            statsDiv.appendChild(statsList);

            // Собираем все элементы
            pdfContainer.appendChild(title);
            pdfContainer.appendChild(dateInfo);
            pdfContainer.appendChild(table);
            pdfContainer.appendChild(statsDiv);

            // Добавляем в DOM
            document.body.appendChild(pdfContainer);

            // Конвертируем в canvas
            const canvas = await html2canvas(pdfContainer, {
                scale: 2, // Для лучшего качества
                useCORS: true,
                logging: false
            });

            // Создаем PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const imgWidth = 297; // A4 width in mm
            const pageHeight = 210; // A4 height in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = 0;

            // Добавляем первую страницу
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            // Добавляем дополнительные страницы если нужно
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            // Генерируем имя файла
            const date = new Date();
            const dateStr = date.toISOString().split('T')[0];
            const timeStr = date.toTimeString().split(' ')[0].replace(/:/g, '-');
            const filename = `users_report_${dateStr}_${timeStr}.pdf`;

            // Сохраняем PDF
            pdf.save(filename);

            // Удаляем временный элемент
            document.body.removeChild(pdfContainer);

            alert("PDF файл успешно создан!");

        } catch (error) {
            console.error("Ошибка при создании PDF:", error);
            alert("Ошибка при создании PDF файла");
        }
    };

    const handleBulkAction = (action) => {
        if (selectedUsers.length === 0) {
            alert("Выберите хотя бы одного пользователя");
            return;
        }

        switch(action) {
            case "activate":
                alert(`Активировано пользователей: ${selectedUsers.length}`);
                break;
            case "deactivate":
                alert(`Деактивировано пользователей: ${selectedUsers.length}`);
                break;
            case "delete":
                if (window.confirm(`Удалить ${selectedUsers.length} пользователей?`)) {
                    alert(`Удалено пользователей: ${selectedUsers.length}`);
                }
                break;
        }
    };

    const getInitials = (name) => {
        return name
            .split(" ")
            .map(word => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    const getStatusBadgeClass = (status) => {
        switch(status) {
            case "active": return "status-active";
            case "inactive": return "status-inactive";
            case "suspended": return "status-suspended";
            default: return "";
        }
    };

    const getStatusLabel = (status) => {
        switch(status) {
            case "active": return "Активен";
            case "inactive": return "Неактивен";
            case "suspended": return "Заблокирован";
            default: return status;
        }
    };

    const getRoleBadgeClass = (role) => {
        switch(role) {
            case "ADMIN": return "role-admin";
            case "MANAGER": return "role-manager";
            case "DRIVER": return "role-driver";
            case "USER": return "role-client";
            default: return "";
        }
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
                            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => handleNavigation('/adminDashboard')}
                        >
                            <HomeIcon size={20} />
                            <span>Обзор системы</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                            onClick={() => setActiveTab('dashboard')}
                        >
                            <BarChart size={20} />
                            <span>Аналитика</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
                            onClick={() => setActiveTab('orders')}
                        >
                            <Package size={20} />
                            <span>Все заказы</span>
                        </button>
                    </div>

                    <div className="nav-section">
                        <h3>Управление</h3>
                        <button
                            className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
                            onClick={() => setActiveTab('users')}
                        >
                            <Users size={20}/>
                            <span>Пользователи</span>
                            <span className="badge">{totalUsers}</span>
                        </button>
                        <button
                            className="nav-item"
                            onClick={() => window.location.href = '/transportManagement'}
                        >
                            <User size={20}/>
                            <span>Транспорт</span>
                        </button>
                        <button
                            className={`nav-item ${activeTab === 'dispatch' ? 'active' : ''}`}
                            onClick={() => setActiveTab('dispatch')}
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
                        <button
                            className={`nav-item ${activeTab === 'logs' ? 'active' : ''}`}
                            onClick={() => setActiveTab('logs')}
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
                        <h1>Управление пользователями</h1>
                        <div className="breadcrumbs">
                            <span>Панель управления</span>
                            <ChevronRight size={14} />
                            <span className="active">Пользователи</span>
                        </div>
                    </div>

                    <div className="admin-top-bar-right">
                        <div className="search-bar">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Поиск пользователей..."
                                value={searchTerm}
                                onChange={handleSearch}
                            />
                        </div>

                        <button className="notification-btn">
                            <Bell size={20} />
                            <span className="notification-badge">3</span>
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

                {/* Контент страницы управления пользователями */}
                <div className="users-management">
                    {/* Заголовок и управление */}
                    <div className="management-header">
                        <div className="header-left">
                            <h1>Управление пользователями</h1>
                            <p>Всего пользователей: {totalUsers} • Активных: {formattedUsers.filter(u => u.status === "active").length}</p>
                        </div>
                        <div className="header-right">

                            <button
                                className="btn-secondary"
                                onClick={() => setShowExportModal(true)}
                            >
                                <Download size={18}/>
                                Экспорт
                            </button>
                        </div>
                    </div>

                    {/* Статистика */}
                    <div className="stats-grid">
                        {userStats.map((stat, index) => (
                            <div key={index} className="stat-card">
                                <div className={`stat-icon ${stat.color}`}>
                                    {stat.icon}
                                </div>
                                <div className="stat-content">
                                    <div className="stat-value">{stat.value}</div>
                                    <div className="stat-label">{stat.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Индикатор загрузки/ошибки */}
                    {loading && (
                        <div className="loading-indicator">
                            <RefreshCw size={24} className="spinning" />
                            <span>Загрузка пользователей...</span>
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            <AlertCircle size={24} />
                            <div>
                                <strong>Ошибка загрузки данных</strong>
                                <p>{error}</p>
                            </div>
                            <button onClick={fetchUsers} className="btn-outline">
                                Повторить
                            </button>
                        </div>
                    )}

                    {/* Панель управления */}
                    {!loading && !error && (
                        <>
                            <div className="control-panel">
                                <div className="search-filters">
                                    <div className="search-box">
                                        <Search size={20} />
                                        <input
                                            type="text"
                                            placeholder="Поиск по имени, email..."
                                            value={searchTerm}
                                            onChange={handleSearch}
                                        />
                                    </div>

                                    <div className="filter-group">
                                        <Filter size={18} />
                                        <select
                                            className="filter-select"
                                            value={filterRole}
                                            onChange={handleFilterRoleChange}
                                        >
                                            {roles.map(role => (
                                                <option key={role.value} value={role.value}>
                                                    {role.label}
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
                                            {statuses.map(status => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="filter-group">
                                        <select
                                            className="filter-select"
                                            value={usersPerPage}
                                            onChange={(e) => handleUsersPerPageChange(e.target.value)}
                                        >
                                            <option value="5">5 на странице</option>
                                            <option value="10">10 на странице</option>
                                            <option value="25">25 на странице</option>
                                        </select>
                                    </div>

                                    <button className="btn-outline" onClick={fetchUsers}>
                                        <RefreshCw size={18} />
                                        Обновить
                                    </button>
                                </div>

                                {/* Массовые действия */}
                                {selectedUsers.length > 0 && (
                                    <div className="bulk-actions">
                                        <div className="selected-count">
                                            Выбрано: <strong>{selectedUsers.length}</strong> пользователей
                                        </div>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-success"
                                                onClick={() => handleBulkAction("activate")}
                                            >
                                                <CheckCircle size={18} />
                                                Активировать
                                            </button>
                                            <button
                                                className="btn-warning"
                                                onClick={() => handleBulkAction("deactivate")}
                                            >
                                                <XCircle size={18} />
                                                Деактивировать
                                            </button>
                                            <button
                                                className="btn-danger"
                                                onClick={() => handleBulkAction("delete")}
                                            >
                                                <Trash2 size={18} />
                                                Удалить
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Таблица пользователей */}
                            <div className="users-table-container">
                                <table className="users-table">
                                    <thead>
                                    <tr>
                                        <th width="50">
                                            <input
                                                type="checkbox"
                                                onChange={handleSelectAll}
                                                checked={selectedUsers.length === formattedUsers.length && formattedUsers.length > 0}
                                            />
                                        </th>
                                        <th>Пользователь</th>
                                        <th>Роль</th>
                                        <th>Контакт</th>
                                        <th>Дата регистрации</th>
                                        <th>Статус</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {formattedUsers.length > 0 ? (
                                        formattedUsers.map(user => (
                                            <tr key={user.id}>
                                                <td>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedUsers.includes(user.id)}
                                                        onChange={() => handleSelectUser(user.id)}
                                                    />
                                                </td>
                                                <td>
                                                    <div className="user-info">
                                                        <div
                                                            className="user-avatar"
                                                            style={{backgroundColor: user.avatarColor}}
                                                        >
                                                            {getInitials(user.name)}
                                                        </div>
                                                        <div className="user-details">
                                                            <strong>{user.name}</strong>
                                                            <small>ID: {user.id}</small>
                                                            {user.orders > 0 && (
                                                                <div className="user-orders">
                                                                    <BarChart size={12}/>
                                                                    <span>{user.orders} заказов</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="role-cell">
                                                        {editingRoleId === user.id ? (
                                                            <div className="role-edit-mode">
                                                                <select
                                                                    className="role-edit-select"
                                                                    value={user.role}
                                                                    onChange={(e) => handleChangeRole(user.id, e.target.value)}
                                                                    autoFocus
                                                                >
                                                                    <option value="USER">Клиент</option>
                                                                    <option value="DRIVER">Водитель</option>
                                                                    <option value="ADMIN">Администратор</option>
                                                                </select>
                                                                <button
                                                                    className="role-edit-cancel"
                                                                    onClick={() => setEditingRoleId(null)}
                                                                    title="Отмена"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                className={`role-badge-button ${getRoleBadgeClass(user.role)}`}
                                                                onClick={() => setEditingRoleId(user.id)}
                                                                title="Нажмите для изменения роли"
                                                            >
                                                                {user.roleLabel}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="contact-info">
                                                        <div className="contact-item">
                                                            <Mail size={14}/>
                                                            <span>{user.email}</span>
                                                        </div>
                                                        <div className="contact-item">
                                                            <Phone size={14}/>
                                                            <span>{user.phone}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="date-info">
                                                        <Calendar size={14}/>
                                                        <span>{user.registrationDate}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="status-cell">
                                                            <span
                                                                className={`status-badge ${getStatusBadgeClass(user.status)}`}>
                                                                {getStatusLabel(user.status)}
                                                            </span>
                                                        <button
                                                            className="status-toggle"
                                                            onClick={() => handleToggleStatus(user.id, user.status)}
                                                            title={user.status === "active" ? "Деактивировать" : "Активировать"}
                                                        >
                                                            {user.status === "active" ? <Unlock size={14}/> :
                                                                <Lock size={14}/>}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="no-results">
                                                <div className="no-results-content">
                                                    <Users size={48}/>
                                                    <h3>Пользователи не найдены</h3>
                                                    <p>Попробуйте изменить параметры поиска</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Пагинация */}
                            {totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                        className="pagination-btn"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 0}
                                    >
                                        <ChevronLeft size={18} />
                                        Назад
                                    </button>

                                    <div className="page-numbers">
                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNumber;
                                            if (totalPages <= 5) {
                                                pageNumber = i;
                                            } else if (currentPage <= 2) {
                                                pageNumber = i;
                                            } else if (currentPage >= totalPages - 3) {
                                                pageNumber = totalPages - 5 + i;
                                            } else {
                                                pageNumber = currentPage - 2 + i;
                                            }

                                            return (
                                                <button
                                                    key={pageNumber}
                                                    className={`page-number ${currentPage === pageNumber ? 'active' : ''}`}
                                                    onClick={() => handlePageChange(pageNumber)}
                                                >
                                                    {pageNumber + 1}
                                                </button>
                                            );
                                        })}

                                        {totalPages > 5 && currentPage < totalPages - 3 && (
                                            <>
                                                <span className="page-dots">...</span>
                                                <button
                                                    className="page-number"
                                                    onClick={() => handlePageChange(totalPages - 1)}
                                                >
                                                    {totalPages}
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    <button
                                        className="pagination-btn"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages - 1}
                                    >
                                        Вперед
                                        <ChevronRight size={18} />
                                    </button>

                                    <div className="page-info">
                                        Страница {currentPage + 1} из {totalPages}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>

            {/* Модальное окно экспорта */}
            {showExportModal && (
                <div className="modal-overlay" onClick={() => setShowExportModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Экспорт данных</h3>
                            <button
                                className="modal-close"
                                onClick={() => setShowExportModal(false)}
                            >
                                &times;
                            </button>
                        </div>

                        <div className="modal-body">
                            <p>Выберите формат экспорта:</p>

                            <div className="export-options">
                                <button
                                    className="export-option"
                                    onClick={() => {
                                        handleExportUsers();
                                        setShowExportModal(false);
                                    }}
                                >
                                    <div className="export-option-icon excel">
                                        <FileText size={24} />
                                    </div>
                                    <div className="export-option-text">
                                        <strong>Экспорт всех (Excel)</strong>
                                        <small>Все пользователи в формате XLSX</small>
                                    </div>
                                </button>

                                <button
                                    className="export-option"
                                    onClick={() => {
                                        handleExportSelected();
                                        setShowExportModal(false);
                                    }}
                                    disabled={selectedUsers.length === 0}
                                >
                                    <div className="export-option-icon selected">
                                        <Download size={24} />
                                    </div>
                                    <div className="export-option-text">
                                        <strong>Экспорт выбранных</strong>
                                        <small>
                                            {selectedUsers.length > 0
                                                ? `${selectedUsers.length} пользователей`
                                                : 'Выберите пользователей'}
                                        </small>
                                    </div>
                                </button>

                                <button
                                    className="export-option"
                                    onClick={() => {
                                        handleExportUsers('csv');
                                        setShowExportModal(false);
                                    }}
                                >
                                    <div className="export-option-icon csv">
                                        <FileText size={24} />
                                    </div>
                                    <div className="export-option-text">
                                        <strong>Экспорт в CSV</strong>
                                        <small>Формат, совместимый с таблицами</small>
                                    </div>
                                </button>

                                <button
                                    className="export-option"
                                    onClick={() => {
                                        handleExportPDF();
                                        setShowExportModal(false);
                                    }}
                                >
                                    <div className="export-option-icon pdf">
                                        <FileText size={24} />
                                    </div>
                                    <div className="export-option-text">
                                        <strong>Экспорт в PDF</strong>
                                        <small>Для печати и документооборота</small>
                                    </div>
                                </button>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowExportModal(false)}
                            >
                                Отмена
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UsersManagement;