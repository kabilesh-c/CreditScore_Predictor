// ===== ANALYTICS PAGE =====

let scoreHistoryChart = null;
let scoreDistributionChart = null;
let factorImpactChart = null;
let projectionChart = null;

// ===== LOAD ANALYTICS DATA =====
document.addEventListener('DOMContentLoaded', () => {
    loadAnalytics();
    createScoreHistoryChart();
    createScoreDistributionChart();
    createFactorImpactChart();
    createProjectionChart();
});

// ===== LOAD ANALYTICS =====
function loadAnalytics() {
    const scores = getAllScores();
    
    if (scores.length === 0) {
        // Show empty state
        document.getElementById('avgScore').textContent = '---';
        document.getElementById('maxScore').textContent = '---';
        document.getElementById('scoreChange').textContent = '---';
        return;
    }

    // Calculate stats
    const avgScore = calculateAverageScore();
    const maxScore = getHighestScore();
    
    document.getElementById('avgScore').textContent = avgScore;
    document.getElementById('maxScore').textContent = maxScore;
    
    // Calculate score change
    if (scores.length >= 2) {
        const change = scores[0].score - scores[1].score;
        const changeElement = document.getElementById('scoreChange');
        
        if (change > 0) {
            changeElement.textContent = `+${change}`;
            changeElement.style.color = '#10B981';
        } else if (change < 0) {
            changeElement.textContent = change;
            changeElement.style.color = '#EF4444';
        } else {
            changeElement.textContent = '0';
        }
    }

    // Load financial health indicators
    if (scores.length > 0) {
        const latest = scores[0];
        loadFinancialHealth(latest.data);
        loadRecommendations(latest.score, latest.data);
    }
}

// ===== SCORE HISTORY CHART =====
function createScoreHistoryChart() {
    const canvas = document.getElementById('scoreHistoryChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const scores = getAllScores().reverse();

    if (scoreHistoryChart) {
        scoreHistoryChart.destroy();
    }

    scoreHistoryChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: scores.map((record, i) => {
                const date = new Date(record.date);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }),
            datasets: [{
                label: 'Credit Score',
                data: scores.map(record => record.score),
                borderColor: '#00C9A7',
                backgroundColor: 'rgba(0, 201, 167, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointBackgroundColor: '#00C9A7',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 7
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
                    min: 300,
                    max: 900,
                    ticks: {
                        stepSize: 100
                    }
                }
            }
        }
    });
}

// ===== SCORE DISTRIBUTION CHART =====
function createScoreDistributionChart() {
    const canvas = document.getElementById('scoreDistributionChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const scores = getAllScores();

    // Count scores in each range
    let poor = 0, fair = 0, good = 0, excellent = 0;
    
    scores.forEach(record => {
        if (record.score < 500) poor++;
        else if (record.score < 650) fair++;
        else if (record.score < 750) good++;
        else excellent++;
    });

    if (scoreDistributionChart) {
        scoreDistributionChart.destroy();
    }

    scoreDistributionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Poor (300-500)', 'Fair (501-650)', 'Good (651-750)', 'Excellent (751-900)'],
            datasets: [{
                data: [poor, fair, good, excellent],
                backgroundColor: [
                    '#EF4444',
                    '#F59E0B',
                    '#3B82F6',
                    '#10B981'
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

// ===== FACTOR IMPACT CHART =====
function createFactorImpactChart() {
    const canvas = document.getElementById('factorImpactChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');

    if (factorImpactChart) {
        factorImpactChart.destroy();
    }

    factorImpactChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Payment History', 'Credit Utilization', 'Income Level', 'Debt-to-Income', 'Credit Age', 'New Credit'],
            datasets: [{
                label: 'Impact on Score (%)',
                data: [35, 30, 15, 10, 10, 10],
                backgroundColor: [
                    '#10B981',
                    '#3B82F6',
                    '#8B5CF6',
                    '#F59E0B',
                    '#00C9A7',
                    '#EF4444'
                ],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    max: 40,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// ===== FINANCIAL HEALTH INDICATORS =====
function loadFinancialHealth(data) {
    // Payment History Score (based on payment history field)
    const paymentScore = (parseFloat(data.paymentHistory) / 4) * 100;
    document.getElementById('paymentScore').textContent = Math.round(paymentScore) + '%';
    document.getElementById('paymentBar').style.width = paymentScore + '%';

    // Credit Utilization Score (inverse - lower is better)
    const utilizationScore = Math.max(0, 100 - parseFloat(data.creditUsage));
    document.getElementById('utilizationScore').textContent = Math.round(utilizationScore) + '%';
    document.getElementById('utilizationBar').style.width = utilizationScore + '%';

    // Income Stability Score (normalized)
    const incomeScore = Math.min((parseFloat(data.income) / 10000) * 100, 100);
    document.getElementById('incomeScore').textContent = Math.round(incomeScore) + '%';
    document.getElementById('incomeBar').style.width = incomeScore + '%';

    // Debt Management Score
    const loanAmount = parseFloat(data.loanAmount) || 0;
    const debtScore = Math.max(0, 100 - (loanAmount / parseFloat(data.income)) * 10);
    document.getElementById('debtScore').textContent = Math.round(debtScore) + '%';
    document.getElementById('debtBar').style.width = debtScore + '%';
}

// ===== LOAD RECOMMENDATIONS =====
function loadRecommendations(score, data) {
    const container = document.getElementById('topRecommendations');
    const recommendations = [];

    // Based on score
    if (score < 650) {
        recommendations.push({
            icon: 'fa-exclamation-circle',
            color: '#EF4444',
            title: 'Focus on Payment History',
            text: 'Payment history is the most important factor. Set up automatic payments to never miss a due date.'
        });
    }

    // Based on credit usage
    if (parseFloat(data.creditUsage) > 30) {
        recommendations.push({
            icon: 'fa-credit-card',
            color: '#F59E0B',
            title: 'Reduce Credit Utilization',
            text: `Your usage is at ${data.creditUsage}%. Pay down balances to below 30% of your total credit limit.`
        });
    }

    // Based on active loans
    if (parseInt(data.activeLoans) > 3) {
        recommendations.push({
            icon: 'fa-compress-alt',
            color: '#3B82F6',
            title: 'Consolidate Loans',
            text: 'Multiple active loans can hurt your score. Consider debt consolidation to simplify payments.'
        });
    }

    // Income-based recommendation
    if (parseFloat(data.income) < 3000) {
        recommendations.push({
            icon: 'fa-arrow-up',
            color: '#10B981',
            title: 'Increase Income Sources',
            text: 'Higher income provides better debt management capacity. Consider side income or career advancement.'
        });
    }

    if (recommendations.length === 0) {
        recommendations.push({
            icon: 'fa-check-circle',
            color: '#10B981',
            title: 'Excellent Financial Health',
            text: 'Keep up the great work! Continue your responsible credit habits.'
        });
    }

    container.innerHTML = recommendations.map(rec => `
        <div style="padding: 15px; background: #F0F9FF; border-radius: 10px; border-left: 4px solid ${rec.color};">
            <h4 style="margin-bottom: 5px; color: var(--text-dark);">
                <i class="fas ${rec.icon}" style="color: ${rec.color};"></i>
                ${rec.title}
            </h4>
            <p style="font-size: 0.9rem; color: #64748B;">
                ${rec.text}
            </p>
        </div>
    `).join('');
}

// ===== PROJECTION CHART =====
function createProjectionChart() {
    const canvas = document.getElementById('projectionChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const scores = getAllScores();
    
    // Get current score or use 650 as default
    const currentScore = scores.length > 0 ? scores[0].score : 650;
    
    // Calculate projected improvement
    const projectedScores = [currentScore];
    for (let i = 1; i <= 6; i++) {
        const improvement = Math.min(20, (900 - currentScore) / 10);
        projectedScores.push(Math.min(900, projectedScores[i-1] + improvement));
    }

    if (projectionChart) {
        projectionChart.destroy();
    }

    projectionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Now', 'Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'],
            datasets: [{
                label: 'Projected Score',
                data: projectedScores,
                borderColor: '#8B5CF6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointBackgroundColor: '#8B5CF6',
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
                    min: Math.max(300, currentScore - 50),
                    max: 900,
                    ticks: {
                        stepSize: 50
                    }
                }
            }
        }
    });
}
