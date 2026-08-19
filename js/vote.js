let currentPair = [];
let votesLeft = 10;
let votingActive = false;
let students = JSON.parse(localStorage.getItem('students')) || [];

// Загрузка пары для голосования
function loadVotingPair() {
    const approvedStudents = students.filter(s => s.status === 'approved');
    
    if (approvedStudents.length < 2) {
        alert('Недостаточно учеников для голосования. Дождитесь, пока администратор подтвердит больше заявок.');
        return;
    }
    
    // Случайный выбор двух разных учеников
    const shuffled = approvedStudents.sort(() => Math.random() - 0.5);
    currentPair = [shuffled[0], shuffled[1]];
    
    // Заполнение карточек
    document.getElementById('leftPhoto').src = currentPair[0].photo;
    document.getElementById('leftName').textContent = currentPair[0].name;
    document.getElementById('leftClass').textContent = currentPair[0].class + ' класс';
    
    document.getElementById('rightPhoto').src = currentPair[1].photo;
    document.getElementById('rightName').textContent = currentPair[1].name;
    document.getElementById('rightClass').textContent = currentPair[1].class + ' класс';
    
    document.getElementById('votesLeft').textContent = votesLeft;
}

// Голосование
function vote(choice) {
    if (!votingActive || votesLeft <= 0) {
        return;
    }
    
    const winner = choice === 'left' ? currentPair[0] : currentPair[1];
    const loser = choice === 'left' ? currentPair[1] : currentPair[0];
    
    // Обновление статистики
    winner.wins = (winner.wins || 0) + 1;
    winner.votes = (winner.votes || 0) + 1;
    loser.losses = (loser.losses || 0) + 1;
    
    // Обновление рейтинга ELO
    updateEloRating(winner, loser);
    
    // Сохранение данных
    localStorage.setItem('students', JSON.stringify(students));
    
    votesLeft--;
    document.getElementById('votesLeft').textContent = votesLeft;
    
    if (votesLeft <= 0) {
        endVoting();
    } else {
        loadVotingPair();
    }
    
    // Анимация
    animateChoice(choice);
}

// Обновление рейтинга ELO
function updateEloRating(winner, loser) {
    const K = 32;
    const expectedScore = 1 / (1 + Math.pow(10, (loser.rating - winner.rating) / 400));
    winner.rating = Math.round(winner.rating + K * (1 - expectedScore));
    loser.rating = Math.round(loser.rating + K * (0 - (1 - expectedScore)));
}

// Анимация выбора
function animateChoice(choice) {
    const card = document.getElementById(choice + 'Card');
    card.style.transform = 'scale(1.1)';
    card.style.boxShadow = '0 0 30px rgba(76, 175, 80, 0.5)';
    
    setTimeout(() => {
        card.style.transform = '';
        card.style.boxShadow = '';
    }, 500);
}

// Завершение голосования
function endVoting() {
    votingActive = false;
    localStorage.setItem('lastVoteDate', new Date().toDateString());
    
    document.querySelector('.vote-area').style.display = 'none';
    document.getElementById('voteResult').style.display = 'block';
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toDateString();
    const lastVoteDate = localStorage.getItem('lastVoteDate');
    
    if (lastVoteDate === today) {
        // Пользователь уже голосовал сегодня
        document.querySelector('.vote-area').style.display = 'none';
        document.getElementById('voteResult').style.display = 'block';
    } else {
        votingActive = true;
        loadVotingPair();
    }
});