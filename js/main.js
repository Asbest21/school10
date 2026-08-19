// Инициализация данных
let students = JSON.parse(localStorage.getItem('students')) || [];
let votingHistory = JSON.parse(localStorage.getItem('votingHistory')) || {};

// Сохранить данные
function saveData() {
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('votingHistory', JSON.stringify(votingHistory));
}

// Загрузка топ-100 учеников
function loadTopStudents() {
    const topStudents = students
        .filter(s => s.status === 'approved')
        .sort((a, b) => (b.votes || 0) - (a.votes || 0))
        .slice(0, 100);
    
    const container = document.getElementById('topStudentsList');
    if (!container) return;
    
    container.innerHTML = topStudents.map((student, index) => `
        <div class="student-card">
            <h4>#${index + 1}</h4>
            <img src="${student.photo}" alt="${student.name}">
            <h3>${student.name}</h3>
            <p>${student.class} класс</p>
            <p>Голосов: ${student.votes || 0}</p>
            <p>Рейтинг: ${student.rating || 0}</p>
        </div>
    `).join('');
}

// Модальное окно регистрации
document.addEventListener('DOMContentLoaded', () => {
    loadTopStudents();
    
    // Добавить кнопку регистрации
    const hero = document.querySelector('.hero');
    if (hero) {
        const registerBtn = document.createElement('button');
        registerBtn.className = 'btn-primary';
        registerBtn.style.marginLeft = '1rem';
        registerBtn.textContent = 'Зарегистрироваться';
        registerBtn.onclick = openRegisterModal;
        hero.querySelector('p').after(registerBtn);
    }
    
    // Обработка формы регистрации
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegistration);
    }
    
    // Закрытие модального окна
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.onclick = closeRegisterModal;
    }
    
    // Закрытие по клику вне модального окна
    window.onclick = function(event) {
        const modal = document.getElementById('registerModal');
        if (event.target === modal) {
            closeRegisterModal();
        }
    }
});

// Открытие модального окна регистрации
function openRegisterModal() {
    const modal = document.getElementById('registerModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Закрытие модального окна
function closeRegisterModal() {
    const modal = document.getElementById('registerModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Обработка регистрации
function handleRegistration(e) {
    e.preventDefault();
    
    const name = document.getElementById('studentName').value;
    const classNumber = document.getElementById('studentClass').value;
    const photoInput = document.getElementById('studentPhoto');
    
    if (!photoInput.files || !photoInput.files[0]) {
        alert('Пожалуйста, загрузите фотографию');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const student = {
            id: Date.now(),
            name: name,
            class: classNumber,
            photo: e.target.result,
            status: 'pending',
            votes: 0,
            wins: 0,
            losses: 0,
            rating: 1000, // Начальный рейтинг ELO
            createdAt: new Date().toISOString()
        };
        
        students.push(student);
        saveData();
        
        alert('Ваша заявка отправлена на модерацию!');
        closeRegisterModal();
        document.getElementById('registerForm').reset();
    };
    
    reader.readAsDataURL(photoInput.files[0]);
}

// Проверка возможности голосования
function canVote() {
    const today = new Date().toDateString();
    const lastVoteDate = localStorage.getItem('lastVoteDate');
    
    if (lastVoteDate === today) {
        return false;
    }
    
    return true;
}

// Экспорт функций для других страниц
window.students = students;
window.saveData = saveData;
window.loadTopStudents = loadTopStudents;