const ADMIN_PASSWORD = 'admin123'; // Измените на свой пароль
let students = JSON.parse(localStorage.getItem('students')) || [];

// Вход администратора
document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const password = document.getElementById('adminPassword').value;
    
    if (password === ADMIN_PASSWORD) {
        document.getElementById('adminLogin').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        loadAdminData();
    } else {
        alert('Неверный пароль!');
    }
});

// Переключение вкладок
function showTab(tabName) {
    // Скрыть все вкладки
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });
    
    // Показать выбранную вкладку
    document.getElementById(tabName + 'Tab').style.display = 'block';
    
    // Обновить активную кнопку
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Загрузить данные для вкладки
    if (tabName === 'pending') loadPendingStudents();
    if (tabName === 'approved') loadApprovedStudents();
    if (tabName === 'rejected') loadRejectedStudents();
    if (tabName === 'statistics') loadStatistics();
}

// Загрузка данных администратора
function loadAdminData() {
    loadPendingStudents();
    loadApprovedStudents();
    loadRejectedStudents();
    loadStatistics();
}

// Загрузка ожидающих модерации
function loadPendingStudents() {
    const pending = students.filter(s => s.status === 'pending');
    const container = document.getElementById('pendingStudents');
    
    if (pending.length === 0) {
        container.innerHTML = '<p>Нет заявок на модерацию</p>';
        return;
    }
    
    container.innerHTML = pending.map(student => `
        <div class="admin-card">
            <img src="${student.photo}" alt="${student.name}">
            <div class="admin-card-info">
                <h4>${student.name}</h4>
                <p>Класс: ${student.class}</p>
                <p>Дата: ${new Date(student.createdAt).toLocaleDateString()}</p>
            </div>
            <div class="admin-card-actions">
                <button class="action-btn approve-btn" onclick="approveStudent(${student.id})">✓</button>
                <button class="action-btn reject-btn" onclick="rejectStudent(${student.id})">✗</button>
            </div>
        </div>
    `).join('');
}

// Загрузка подтвержденных
function loadApprovedStudents() {
    const approved = students.filter(s => s.status === 'approved');
    const container = document.getElementById('approvedStudents');
    
    if (approved.length === 0) {
        container.innerHTML = '<p>Нет подтвержденных учеников</p>';
        return;
    }
    
    container.innerHTML = approved.map(student => `
        <div class="admin-card">
            <img src="${student.photo}" alt="${student.name}">
            <div class="admin-card-info">
                <h4>${student.name}</h4>
                <p>Класс: ${student.class}</p>
                <p>Рейтинг: ${student.rating || 1000}</p>
                <p>Голоса: ${student.votes || 0}</p>
            </div>
            <div class="admin-card-actions">
                <button class="action-btn delete-btn" onclick="deleteStudent(${student.id})">Удалить</button>
            </div>
        </div>
    `).join('');
}

// Загрузка отклоненных
function loadRejectedStudents() {
    const rejected = students.filter(s => s.status === 'rejected');
    const container = document.getElementById('rejectedStudents');
    
    if (rejected.length === 0) {
        container.innerHTML = '<p>Нет отклоненных учеников</p>';
        return;
    }
    
    container.innerHTML = rejected.map(student => `
        <div class="admin-card">
            <img src="${student.photo}" alt="${student.name}">
            <div class="admin-card-info">
                <h4>${student.name}</h4>
                <p>Класс: ${student.class}</p>
            </div>
            <div class="admin-card-actions">
                <button class="action-btn approve-btn" onclick="approveStudent(${student.id})">Восстановить</button>
            </div>
        </div>
    `).join('');
}

// Загрузка статистики
function loadStatistics() {
    const container = document.getElementById('statistics');
    const totalStudents = students.filter(s => s.status === 'approved').length;
    const totalVotes = students.reduce((sum, s) => sum + (s.votes || 0), 0);
    const pendingCount = students.filter(s => s.status === 'pending').length;
    
    container.innerHTML = `
        <h4>Общая статистика:</h4>
        <p>Всего учеников: ${totalStudents}</p>
        <p>Всего голосов: ${totalVotes}</p>
        <p>Ожидают модерации: ${pendingCount}</p>
        <p>Дата последнего обновления: ${new Date().toLocaleString()}</p>
    `;
}

// Подтверждение ученика
function approveStudent(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        student.status = 'approved';
        localStorage.setItem('students', JSON.stringify(students));
        loadAdminData();
        alert('Ученик подтвержден!');
    }
}

// Отклонение ученика
function rejectStudent(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        student.status = 'rejected';
        localStorage.setItem('students', JSON.stringify(students));
        loadAdminData();
        alert('Ученик отклонен!');
    }
}

// Удаление ученика
function deleteStudent(id) {
    if (confirm('Вы уверены, что хотите удалить этого ученика?')) {
        students = students.filter(s => s.id !== id);
        localStorage.setItem('students', JSON.stringify(students));
        loadAdminData();
        alert('Ученик удален!');
    }
}

// Проверка авторизации при загрузке
document.addEventListener('DOMContentLoaded', () => {
    // Если есть сохраненная сессия, показать панель
    const sessionActive = sessionStorage.getItem('adminSession');
    if (sessionActive === 'true') {
        document.getElementById('adminLogin').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        loadAdminData();
    }
});