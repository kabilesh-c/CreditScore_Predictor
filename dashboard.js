// ===== COMMON DASHBOARD FUNCTIONALITY =====

// ===== SIDEBAR TOGGLE =====
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const sidebarOverlay = document.getElementById('sidebarOverlay');

// Desktop sidebar toggle
if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        const icon = sidebarToggle.querySelector('i');
        
        if (sidebar.classList.contains('collapsed')) {
            icon.classList.remove('fa-angle-left');
            icon.classList.add('fa-angle-right');
        } else {
            icon.classList.remove('fa-angle-right');
            icon.classList.add('fa-angle-left');
        }
    });
}

// Mobile sidebar toggle
if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-active');
        sidebarOverlay.classList.toggle('active');
    });
}

// Close sidebar when clicking overlay
if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-active');
        sidebarOverlay.classList.remove('active');
    });
}

// ===== DARK MODE REMOVED =====
// App now uses permanent dark theme

// ===== NOTIFICATION FUNCTIONALITY =====
let notificationDropdown = null;
let notifications = [
    {
        id: 1,
        type: 'score',
        title: 'Credit Score Updated',
        message: 'Your credit score has been calculated successfully.',
        time: '2 minutes ago',
        unread: true,
        icon: 'fas fa-star',
        iconColor: '#00d4ff'
    },
    {
        id: 2,
        type: 'tip',
        title: 'New Credit Tip Available',
        message: 'Learn how to improve your payment history for better scores.',
        time: '1 hour ago',
        unread: true,
        icon: 'fas fa-lightbulb',
        iconColor: '#f59e0b'
    },
    {
        id: 3,
        type: 'achievement',
        title: 'Achievement Unlocked!',
        message: 'Congratulations! You\'ve completed 5 credit score calculations.',
        time: '3 hours ago',
        unread: false,
        icon: 'fas fa-trophy',
        iconColor: '#10b981'
    }
];

function toggleNotifications() {
    const dropdown = document.getElementById('notificationDropdown');
    if (dropdown) {
        dropdown.classList.toggle('show');

        // Close dropdown when clicking outside
        if (dropdown.classList.contains('show')) {
            document.addEventListener('click', closeNotificationsOnClickOutside);
        } else {
            document.removeEventListener('click', closeNotificationsOnClickOutside);
        }
    }
}

function closeNotificationsOnClickOutside(e) {
    const dropdown = document.getElementById('notificationDropdown');
    const notificationBtn = document.querySelector('.notification-btn');

    if (dropdown && notificationBtn && !dropdown.contains(e.target) && !notificationBtn.contains(e.target)) {
        dropdown.classList.remove('show');
        document.removeEventListener('click', closeNotificationsOnClickOutside);
    }
}

function loadNotifications() {
    const container = document.getElementById('notificationsList');
    if (!container) return;

    container.innerHTML = notifications.map(notification => `
        <div class="notification-item ${notification.unread ? 'unread' : ''}" onclick="markNotificationRead(${notification.id})">
            <div class="notification-icon" style="background: ${notification.iconColor}">
                <i class="${notification.icon}"></i>
            </div>
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
                <div class="notification-time">${notification.time}</div>
            </div>
        </div>
    `).join('');
}

function markNotificationRead(id) {
    const notification = notifications.find(n => n.id === id);
    if (notification) {
        notification.unread = false;
        loadNotifications();

        // Update badge
        updateNotificationBadge();
    }
}

function markAllRead() {
    notifications.forEach(n => n.unread = false);
    loadNotifications();
    updateNotificationBadge();
}

function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    const unreadCount = notifications.filter(n => n.unread).length;

    if (badge) {
        if (unreadCount > 0) {
            badge.classList.add('show');
            badge.setAttribute('data-count', unreadCount);
        } else {
            badge.classList.remove('show');
        }
    }
}

// Make sure function is available globally
if (typeof logout !== 'undefined') {
    console.log('Logout function is available');
}

// ===== UPDATE HISTORY COUNT BADGE =====
function updateHistoryCount() {
    const history = JSON.parse(localStorage.getItem('creditScoreHistory')) || [];
    const badges = document.querySelectorAll('#historyCount');
    badges.forEach(badge => {
        badge.textContent = history.length;
    });
}

// ===== CLEAR HISTORY FUNCTION =====
function clearHistory() {
    if (confirm('Are you sure you want to clear all your credit score history? This action cannot be undone.')) {
        localStorage.removeItem('creditScoreHistory');
        alert('History cleared successfully!');
        location.reload();
    }
}

// ===== GET LATEST SCORE =====
function getLatestScore() {
    const history = JSON.parse(localStorage.getItem('creditScoreHistory')) || [];
    return history.length > 0 ? history[0] : null;
}

// ===== GET ALL SCORES =====
function getAllScores() {
    return JSON.parse(localStorage.getItem('creditScoreHistory')) || [];
}

// ===== FORMAT DATE =====
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ===== CALCULATE AVERAGE SCORE =====
function calculateAverageScore() {
    const scores = getAllScores();
    if (scores.length === 0) return 0;
    
    const sum = scores.reduce((acc, record) => acc + record.score, 0);
    return Math.round(sum / scores.length);
}

// ===== GET HIGHEST SCORE =====
function getHighestScore() {
    const scores = getAllScores();
    if (scores.length === 0) return 0;
    
    return Math.max(...scores.map(record => record.score));
}

// ===== GET LOWEST SCORE =====
function getLowestScore() {
    const scores = getAllScores();
    if (scores.length === 0) return 0;
    
    return Math.min(...scores.map(record => record.score));
}

// ===== SCORE RATING TEXT =====
function getScoreRating(score) {
    if (score < 500) return 'Poor';
    if (score < 650) return 'Fair';
    if (score < 750) return 'Good';
    return 'Excellent';
}

// ===== SCORE COLOR =====
function getScoreColor(score) {
    if (score < 500) return '#EF4444';
    if (score < 650) return '#F59E0B';
    if (score < 750) return '#3B82F6';
    return '#10B981';
}

// ===== INITIALIZE ON LOAD =====
document.addEventListener('DOMContentLoaded', () => {
    updateHistoryCount();
    loadNotifications();
    updateNotificationBadge();

    // Update dashboard stats if on dashboard page
    const currentScore = document.getElementById('currentScore');
    if (currentScore) {
        const latest = getLatestScore();
        const scores = getAllScores();

        if (latest) {
            currentScore.textContent = latest.score;
            document.getElementById('scoreRating').textContent = getScoreRating(latest.score);
            document.getElementById('ratingChange').textContent = formatDate(latest.date);

            if (scores.length > 1) {
                const previous = scores[1].score;
                const change = latest.score - previous;
                const scoreChange = document.getElementById('scoreChange');
                if (change > 0) {
                    scoreChange.innerHTML = `<i class="fas fa-arrow-up"></i> +${change} points`;
                    scoreChange.className = 'stat-change positive';
                } else if (change < 0) {
                    scoreChange.innerHTML = `<i class="fas fa-arrow-down"></i> ${change} points`;
                    scoreChange.className = 'stat-change negative';
                } else {
                    scoreChange.innerHTML = 'No change';
                    scoreChange.className = 'stat-change';
                }
            }
        }

        document.getElementById('totalChecks').textContent = scores.length;

        if (latest) {
            document.getElementById('lastCheck').textContent = formatDate(latest.date);
        }
    }
});

// ===== CREATE SCORE TREND CHART (for dashboard) =====
if (document.getElementById('scoreTrendChart')) {
    const scores = getAllScores().slice(0, 10).reverse();

    const ctx = document.getElementById('scoreTrendChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: scores.map((_, i) => `Check ${i + 1}`),
            datasets: [{
                label: 'Credit Score',
                data: scores.map(record => record.score),
                borderColor: '#0084ff',
                backgroundColor: 'rgba(0, 212, 255, 0.1)',
                tension: 0.3,
                fill: {
                    target: 'origin',
                    above: 'rgba(0, 212, 255, 0.15)',
                    below: 'rgba(0, 212, 255, 0.05)'
                },
                pointRadius: 8,
                pointBackgroundColor: '#0084ff',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 3,
                pointHoverRadius: 10,
                pointHoverBorderWidth: 4,
                borderWidth: 4,
                borderCapStyle: 'round',
                borderJoinStyle: 'round'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(0, 0, 0, 0.9)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return `Score: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                        lineWidth: 1
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    },
                    border: {
                        color: 'rgba(255, 255, 255, 0.2)',
                        width: 1
                    }
                },
                y: {
                    beginAtZero: false,
                    min: 300,
                    max: 900,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                        lineWidth: 1
                    },
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.7)',
                        stepSize: 100,
                        font: {
                            size: 12,
                            weight: '500'
                        },
                        callback: function(value) {
                            return value;
                        }
                    },
                    border: {
                        color: 'rgba(255, 255, 255, 0.2)',
                        width: 1
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            elements: {
                point: {
                    hoverBorderWidth: 4
                },
                line: {
                    borderCapStyle: 'round',
                    borderJoinStyle: 'round'
                }
            }
        }
    });
}

// ===== POPULATE RECENT ACTIVITY (for dashboard) =====
const recentActivity = document.getElementById('recentActivity');
if (recentActivity) {
    const scores = getAllScores().slice(0, 5);

    if (scores.length > 0) {
        recentActivity.innerHTML = scores.map((record, index) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #0d3a4f; border: 1px solid rgba(0, 132, 255, 0.2); border-radius: 10px; margin-bottom: 10px;">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <div style="width: 50px; height: 50px; background: ${getScoreColor(record.score)}; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.2rem;">
                        ${record.score}
                    </div>
                    <div>
                        <h4 style="color: white; margin-bottom: 3px; font-size: 1rem;">${record.data.name}</h4>
                        <p style="color: rgba(255, 255, 255, 0.7); font-size: 0.8rem;">${getScoreRating(record.score)} Score</p>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div style="color: white; font-weight: 600; font-size: 0.9rem;">${record.score}</div>
                    <div style="color: rgba(255, 255, 255, 0.5); font-size: 0.75rem;">${formatDate(record.date)}</div>
                </div>
            </div>
        `).join('');
    } else {
        recentActivity.innerHTML = `
            <div style="text-align: center; padding: 40px; background: #0d3a4f; border: 1px solid rgba(0, 132, 255, 0.2); border-radius: 10px;">
                <i class="fas fa-chart-line" style="font-size: 3rem; color: rgba(255, 255, 255, 0.3); margin-bottom: 15px;"></i>
                <h4 style="color: white; margin-bottom: 10px;">No Activity Yet</h4>
                <p style="color: rgba(255, 255, 255, 0.7); margin-bottom: 20px;">Start by calculating your first credit score!</p>
                <a href="calculate.html" style="display: inline-block; padding: 10px 20px; background: linear-gradient(135deg, #0084ff, #00d4ff); color: white; text-decoration: none; border-radius: 8px; font-weight: 600; transition: all 0.3s;">Calculate Now</a>
            </div>
        `;
    }
}
