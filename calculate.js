// ===== CREDIT SCORE CALCULATION =====

let scoreChart = null;
let breakdownChart = null;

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
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
    }, 300);
});

// ===== DISPLAY RESULTS =====
function displayResults(score, data) {
    const resultsSection = document.getElementById('resultsSection');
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
    
    // Keep only last 20 records
    if (history.length > 20) {
        history = history.slice(0, 20);
    }

    localStorage.setItem('creditScoreHistory', JSON.stringify(history));
    updateHistoryCount();
}

// ===== RECALCULATE =====
function recalculate() {
    document.getElementById('resultsSection').style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
