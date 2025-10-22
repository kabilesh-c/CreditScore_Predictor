// ===== GLOBAL VARIABLES =====
let scoreChart = null;
let breakdownChart = null;
let growthChart = null;

// ===== PARTICLE BACKGROUND =====
function createParticles() {
    const container = document.getElementById('particles');
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 5 + 2;
        const left = Math.random() * 100;
        const delay = Math.random() * 20;
        const duration = Math.random() * 10 + 15;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${left}%`;
        particle.style.bottom = '0';
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        container.appendChild(particle);
    }
}

// ===== SCROLL EFFECTS =====
window.addEventListener('scroll', () => {
    const scrollTop = document.getElementById('scrollTop');
    if (window.pageYOffset > 300) {
        scrollTop.classList.add('show');
    } else {
        scrollTop.classList.remove('show');
    }

    // Animate elements on scroll
    const elements = document.querySelectorAll('.tip-card, .form-card, .score-card');
    elements.forEach(el => {
        const position = el.getBoundingClientRect();
        if (position.top < window.innerHeight - 100) {
            el.classList.add('fade-in');
        }
    });
});

document.getElementById('scrollTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== DARK MODE TOGGLE =====
const darkModeToggle = document.getElementById('darkModeToggle');
darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const icon = darkModeToggle.querySelector('i');
    
    if (document.body.classList.contains('dark-mode')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        localStorage.setItem('darkMode', 'enabled');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        localStorage.setItem('darkMode', 'disabled');
    }
});

// Check for saved dark mode preference
if (localStorage.getItem('darkMode') === 'enabled') {
    document.body.classList.add('dark-mode');
    darkModeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
}

// ===== SMOOTH SCROLL TO FORM =====
function scrollToForm() {
    document.getElementById('checkScore').scrollIntoView({ behavior: 'smooth' });
}

// ===== FORM VALIDATION =====
const form = document.getElementById('creditScoreForm');
const inputs = {
    name: document.getElementById('name'),
    age: document.getElementById('age'),
    income: document.getElementById('income'),
    loanAmount: document.getElementById('loanAmount'),
    creditUsage: document.getElementById('creditUsage'),
    activeLoans: document.getElementById('activeLoans'),
    paymentHistory: document.getElementById('paymentHistory')
};

function validateForm() {
    let isValid = true;

    // Name validation
    if (inputs.name.value.trim().length < 2) {
        showError('nameError', 'Please enter a valid name');
        isValid = false;
    } else {
        hideError('nameError');
    }

    // Age validation
    const age = parseInt(inputs.age.value);
    if (age < 18 || age > 100) {
        showError('ageError', 'Age must be between 18 and 100');
        isValid = false;
    } else {
        hideError('ageError');
    }

    // Income validation
    const income = parseFloat(inputs.income.value);
    if (income < 0) {
        showError('incomeError', 'Please enter a valid income');
        isValid = false;
    } else {
        hideError('incomeError');
    }

    // Credit usage validation
    const creditUsage = parseFloat(inputs.creditUsage.value);
    if (creditUsage < 0 || creditUsage > 100) {
        showError('creditError', 'Credit usage must be between 0 and 100%');
        isValid = false;
    } else {
        hideError('creditError');
    }

    // Active loans validation
    const activeLoans = parseInt(inputs.activeLoans.value);
    if (activeLoans < 0) {
        showError('loansError', 'Please enter a valid number');
        isValid = false;
    } else {
        hideError('loansError');
    }

    // Payment history validation
    if (!inputs.paymentHistory.value) {
        showError('historyError', 'Please select your payment history');
        isValid = false;
    } else {
        hideError('historyError');
    }

    return isValid;
}

function showError(id, message) {
    const errorElement = document.getElementById(id);
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

function hideError(id) {
    const errorElement = document.getElementById(id);
    errorElement.classList.remove('show');
}

// ===== CREDIT SCORE CALCULATION =====
function calculateCreditScore(data) {
    let score = 300; // Base score

    // Income factor (0-200 points)
    const incomePoints = Math.min((data.income / 1000) * 10, 200);
    score += incomePoints;

    // Payment history (0-200 points)
    const paymentHistoryMultiplier = parseFloat(data.paymentHistory);
    score += paymentHistoryMultiplier * 50;

    // Loan amount factor (reduces score)
    const loanAmount = parseFloat(data.loanAmount) || 0;
    const loanPenalty = Math.min((loanAmount / 2000) * 5, 150);
    score -= loanPenalty;

    // Credit usage factor (reduces score if high)
    const creditUsage = parseFloat(data.creditUsage);
    if (creditUsage > 30) {
        score -= (creditUsage - 30) * 2;
    } else {
        score += 30; // Bonus for low usage
    }

    // Active loans factor
    const activeLoans = parseInt(data.activeLoans);
    if (activeLoans > 3) {
        score -= (activeLoans - 3) * 15;
    }

    // Age bonus (25-45 is optimal)
    const age = parseInt(data.age);
    if (age >= 25 && age <= 45) {
        score += 50;
    } else if (age >= 18 && age < 25) {
        score += 20;
    } else if (age > 45 && age <= 60) {
        score += 30;
    }

    // Normalize score between 300 and 900
    score = Math.max(300, Math.min(900, Math.round(score)));

    return score;
}

// ===== FORM SUBMISSION =====
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) {
        return;
    }

    // Show loading state
    const button = form.querySelector('.calculate-button');
    const buttonText = button.querySelector('.button-text');
    const buttonLoader = button.querySelector('.button-loader');
    
    button.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';

    // Collect form data
    const formData = {
        name: inputs.name.value,
        age: inputs.age.value,
        income: inputs.income.value,
        loanAmount: inputs.loanAmount.value || 0,
        creditUsage: inputs.creditUsage.value,
        activeLoans: inputs.activeLoans.value,
        paymentHistory: inputs.paymentHistory.value
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Calculate score
    const score = calculateCreditScore(formData);

    // Save to history
    saveToHistory(score, formData);

    // Display results
    displayResults(score, formData);

    // Reset button
    button.disabled = false;
    buttonText.style.display = 'inline';
    buttonLoader.style.display = 'none';

    // Scroll to results
    setTimeout(() => {
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    }, 300);
});

// ===== DISPLAY RESULTS =====
function displayResults(score, data) {
    const resultsSection = document.getElementById('results');
    resultsSection.style.display = 'block';

    // Animate score number
    animateScore(score);

    // Display rating
    displayRating(score);

    // Create gauge chart
    createScoreGauge(score);

    // Generate suggestions
    generateSuggestions(score, data);

    // Create breakdown chart
    createBreakdownChart(data);

    // Display user summary
    displayUserSummary(data);

    // Trigger confetti if excellent score
    if (score > 750) {
        createConfetti();
    }
}

// ===== ANIMATE SCORE =====
function animateScore(targetScore) {
    const scoreElement = document.getElementById('scoreNumber');
    const duration = 2000;
    const startTime = Date.now();
    const startScore = 0;

    function update() {
        const currentTime = Date.now();
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const currentScore = Math.floor(startScore + (targetScore - startScore) * easeOutQuart(progress));
        scoreElement.textContent = currentScore;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    update();
}

function easeOutQuart(x) {
    return 1 - Math.pow(1 - x, 4);
}

// ===== DISPLAY RATING =====
function displayRating(score) {
    const ratingElement = document.getElementById('scoreRating');
    let rating, color;

    if (score < 500) {
        rating = 'Poor';
        color = '#EF4444';
    } else if (score < 650) {
        rating = 'Fair';
        color = '#F59E0B';
    } else if (score < 750) {
        rating = 'Good';
        color = '#3B82F6';
    } else {
        rating = 'Excellent';
        color = '#10B981';
    }

    ratingElement.textContent = rating;
    ratingElement.style.color = color;
}

// ===== CREATE SCORE GAUGE =====
function createScoreGauge(score) {
    const canvas = document.getElementById('scoreGauge');
    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = 300;
    canvas.height = 300;

    if (scoreChart) {
        scoreChart.destroy();
    }

    const percentage = ((score - 300) / 600) * 100;

    scoreChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [percentage, 100 - percentage],
                backgroundColor: [
                    getScoreColor(score),
                    '#E2E8F0'
                ],
                borderWidth: 0
            }]
        },
        options: {
            cutout: '80%',
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: false
                }
            }
        }
    });
}

function getScoreColor(score) {
    if (score < 500) return '#EF4444';
    if (score < 650) return '#F59E0B';
    if (score < 750) return '#3B82F6';
    return '#10B981';
}

// ===== GENERATE SUGGESTIONS =====
function generateSuggestions(score, data) {
    const suggestionsContainer = document.getElementById('suggestions');
    suggestionsContainer.innerHTML = '';

    const suggestions = [];

    if (score < 500) {
        suggestions.push({
            icon: 'fa-exclamation-triangle',
            title: 'Immediate Action Required',
            text: 'Your credit score needs significant improvement. Focus on paying all bills on time and reducing credit card balances.'
        });
    } else if (score < 700) {
        suggestions.push({
            icon: 'fa-chart-line',
            title: 'Good Progress, Keep Going',
            text: 'You\'re on the right track! Maintain consistent payment patterns and avoid opening new credit accounts.'
        });
    } else {
        suggestions.push({
            icon: 'fa-trophy',
            title: 'Excellent Credit Health!',
            text: 'You have a strong credit profile. Continue your good financial habits to maintain this excellent score.'
        });
    }

    // Credit usage suggestions
    if (parseFloat(data.creditUsage) > 30) {
        suggestions.push({
            icon: 'fa-credit-card',
            title: 'Lower Your Credit Utilization',
            text: `Your current usage is ${data.creditUsage}%. Try to keep it below 30% for optimal credit health.`
        });
    }

    // Active loans suggestions
    if (parseInt(data.activeLoans) > 3) {
        suggestions.push({
            icon: 'fa-hand-holding-usd',
            title: 'Consolidate Your Loans',
            text: 'Consider consolidating multiple loans into one to simplify payments and potentially reduce interest rates.'
        });
    }

    // Payment history suggestions
    if (parseFloat(data.paymentHistory) < 3) {
        suggestions.push({
            icon: 'fa-clock',
            title: 'Set Up Payment Reminders',
            text: 'Never miss a payment by setting up automatic payments or calendar reminders for all your bills.'
        });
    }

    // Age-specific advice
    const age = parseInt(data.age);
    if (age < 30) {
        suggestions.push({
            icon: 'fa-seedling',
            title: 'Build Credit History',
            text: 'You\'re young! Focus on building a solid credit history now. It will benefit you for decades.'
        });
    }

    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item fade-in';
        item.innerHTML = `
            <i class="fas ${suggestion.icon}"></i>
            <div class="suggestion-content">
                <h5>${suggestion.title}</h5>
                <p>${suggestion.text}</p>
            </div>
        `;
        suggestionsContainer.appendChild(item);
    });
}

// ===== CREATE BREAKDOWN CHART =====
function createBreakdownChart(data) {
    const canvas = document.getElementById('breakdownChart');
    const ctx = canvas.getContext('2d');

    if (breakdownChart) {
        breakdownChart.destroy();
    }

    breakdownChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Payment History', 'Credit Usage', 'Income', 'Loan Burden', 'Active Loans'],
            datasets: [{
                data: [35, 30, 15, 15, 5],
                backgroundColor: [
                    '#10B981',
                    '#3B82F6',
                    '#8B5CF6',
                    '#F59E0B',
                    '#EF4444'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

// ===== DISPLAY USER SUMMARY =====
function displayUserSummary(data) {
    const summaryContainer = document.getElementById('userSummary');
    
    const paymentHistoryLabels = {
        '4': 'Excellent',
        '3': 'Good',
        '2': 'Average',
        '1': 'Poor'
    };

    summaryContainer.innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Name</span>
            <span class="summary-value">${data.name}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Age</span>
            <span class="summary-value">${data.age} years</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Monthly Income</span>
            <span class="summary-value">$${parseFloat(data.income).toLocaleString()}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Total Loans</span>
            <span class="summary-value">$${parseFloat(data.loanAmount).toLocaleString()}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Credit Usage</span>
            <span class="summary-value">${data.creditUsage}%</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Active Loans</span>
            <span class="summary-value">${data.activeLoans}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Payment History</span>
            <span class="summary-value">${paymentHistoryLabels[data.paymentHistory]}</span>
        </div>
    `;
}

// ===== CONFETTI ANIMATION =====
function createConfetti() {
    const container = document.getElementById('confetti');
    container.innerHTML = '';
    const colors = ['#00C9A7', '#4F46E5', '#10B981', '#F59E0B', '#EF4444'];
    
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 3 + 's';
        container.appendChild(confetti);
    }

    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

// ===== SAVE TO HISTORY =====
function saveToHistory(score, data) {
    let history = JSON.parse(localStorage.getItem('creditScoreHistory')) || [];
    
    const record = {
        score: score,
        data: data,
        date: new Date().toISOString(),
        timestamp: Date.now()
    };

    history.unshift(record);
    
    // Keep only last 10 records
    if (history.length > 10) {
        history = history.slice(0, 10);
    }

    localStorage.setItem('creditScoreHistory', JSON.stringify(history));
}

// ===== VIEW HISTORY =====
function viewHistory() {
    const modal = document.getElementById('historyModal');
    const historyContent = document.getElementById('historyContent');
    
    const history = JSON.parse(localStorage.getItem('creditScoreHistory')) || [];

    if (history.length === 0) {
        historyContent.innerHTML = '<p style="text-align: center; color: #64748B;">No history found. Calculate your score to get started!</p>';
    } else {
        historyContent.innerHTML = history.map(record => {
            const date = new Date(record.date);
            const formattedDate = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            return `
                <div class="history-item">
                    <div class="history-header">
                        <span class="history-score">${record.score}</span>
                        <span class="history-date">${formattedDate}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Name:</span>
                        <span class="summary-value">${record.data.name}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Income:</span>
                        <span class="summary-value">$${parseFloat(record.data.income).toLocaleString()}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    modal.classList.add('show');
}

function closeHistoryModal() {
    document.getElementById('historyModal').classList.remove('show');
}

// Close modal on outside click
document.getElementById('historyModal').addEventListener('click', (e) => {
    if (e.target.id === 'historyModal') {
        closeHistoryModal();
    }
});

// ===== RECALCULATE =====
function recalculate() {
    document.getElementById('results').style.display = 'none';
    document.getElementById('checkScore').scrollIntoView({ behavior: 'smooth' });
}

// ===== DOWNLOAD REPORT =====
async function downloadReport() {
    const scoreCard = document.getElementById('scoreCard');
    
    try {
        const canvas = await html2canvas(scoreCard, {
            scale: 2,
            backgroundColor: '#ffffff'
        });

        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');

        const imgWidth = 190;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
        
        const score = document.getElementById('scoreNumber').textContent;
        pdf.save(`Credit_Score_Report_${score}.pdf`);
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
    }
}

// ===== GROWTH CHART =====
function createGrowthChart() {
    const canvas = document.getElementById('growthChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');

    if (growthChart) {
        growthChart.destroy();
    }

    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'],
            datasets: [{
                label: 'Potential Score Growth',
                data: [650, 670, 695, 720, 745, 770],
                borderColor: '#00C9A7',
                backgroundColor: 'rgba(0, 201, 167, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointBackgroundColor: '#00C9A7',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 600,
                    max: 800,
                    ticks: {
                        stepSize: 50
                    }
                }
            }
        }
    });
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    createGrowthChart();

    // Add fade-in animation to sections
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.tip-card, .form-card').forEach(el => {
        observer.observe(el);
    });
});
