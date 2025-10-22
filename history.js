// ===== HISTORY PAGE =====

document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    setupSortFilter();
});

// ===== LOAD HISTORY =====
function loadHistory() {
    let scores = getAllScores();
    
    if (scores.length === 0) {
        // Empty state is already in HTML
        return;
    }

    displayHistory(scores);
}

// ===== DISPLAY HISTORY =====
function displayHistory(scores) {
    const timeline = document.getElementById('historyTimeline');
    
    timeline.innerHTML = scores.map((record, index) => {
        const date = new Date(record.date);
        const rating = getScoreRating(record.score);
        const color = getScoreColor(record.score);
        
        return `
            <div class="history-item" style="background: #0d3a4f; border: 1px solid rgba(0, 132, 255, 0.2); padding: 25px; border-radius: 15px; margin-bottom: 20px; border-left: 5px solid ${color};">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 20px;">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                            <div style="width: 80px; height: 80px; background: linear-gradient(135deg, ${color}, ${color}99); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                                <span style="font-size: 1.8rem; font-weight: 700; color: white;">${record.score}</span>
                            </div>
                            <div>
                                <h3 style="font-size: 1.4rem; margin-bottom: 5px; color: white;">${record.data.name}</h3>
                                <p style="color: rgba(255, 255, 255, 0.7); font-size: 0.9rem;">
                                    <i class="fas fa-calendar"></i> ${formatDate(record.date)}
                                </p>
                            </div>
                        </div>
                        
                        <div style="display: inline-block; padding: 8px 20px; background: ${color}20; color: ${color}; border-radius: 20px; font-weight: 600; margin-bottom: 15px;">
                            ${rating}
                        </div>
                    </div>
                    
                    <button onclick="deleteRecord(${index})" style="background: #FEE2E2; color: #EF4444; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer; font-size: 0.9rem; transition: var(--transition);">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; padding: 20px; background: #0d3a4f; border-radius: 10px; border: 1px solid rgba(0, 132, 255, 0.2);">
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem; margin-bottom: 3px;">Age</p>
                        <p style="font-weight: 600; color: white;">${record.data.age} years</p>
                    </div>
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem; margin-bottom: 3px;">Monthly Income</p>
                        <p style="font-weight: 600; color: white;">$${parseFloat(record.data.income).toLocaleString()}</p>
                    </div>
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem; margin-bottom: 3px;">Loan Amount</p>
                        <p style="font-weight: 600; color: white;">$${parseFloat(record.data.loanAmount || 0).toLocaleString()}</p>
                    </div>
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem; margin-bottom: 3px;">Credit Usage</p>
                        <p style="font-weight: 600; color: white;">${record.data.creditUsage}%</p>
                    </div>
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem; margin-bottom: 3px;">Active Loans</p>
                        <p style="font-weight: 600; color: white;">${record.data.activeLoans}</p>
                    </div>
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.6); font-size: 0.85rem; margin-bottom: 3px;">Payment History</p>
                        <p style="font-weight: 600; color: white;">${getPaymentLabel(record.data.paymentHistory)}</p>
                    </div>
                </div>

                ${index < scores.length - 1 && scores[index + 1] ? `
                    <div style="margin-top: 15px; padding: 12px; background: ${record.score > scores[index + 1].score ? '#D1FAE5' : '#FEE2E2'}; border-radius: 8px;">
                        <p style="color: ${record.score > scores[index + 1].score ? '#10B981' : '#EF4444'}; font-weight: 600; font-size: 0.9rem;">
                            <i class="fas fa-arrow-${record.score > scores[index + 1].score ? 'up' : 'down'}"></i>
                            ${Math.abs(record.score - scores[index + 1].score)} points ${record.score > scores[index + 1].score ? 'increase' : 'decrease'} from previous check
                        </p>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// ===== GET PAYMENT LABEL =====
function getPaymentLabel(value) {
    const labels = {
        '4': 'Excellent',
        '3': 'Good',
        '2': 'Average',
        '1': 'Poor'
    };
    return labels[value] || 'Unknown';
}

// ===== DELETE RECORD =====
function deleteRecord(index) {
    if (confirm('Are you sure you want to delete this record?')) {
        let scores = getAllScores();
        scores.splice(index, 1);
        localStorage.setItem('creditScoreHistory', JSON.stringify(scores));
        updateHistoryCount();
        loadHistory();
    }
}

// ===== SETUP SORT FILTER =====
function setupSortFilter() {
    const sortFilter = document.getElementById('sortFilter');
    if (!sortFilter) return;

    sortFilter.addEventListener('change', (e) => {
        let scores = getAllScores();
        
        switch(e.target.value) {
            case 'newest':
                // Already in newest first order
                break;
            case 'oldest':
                scores.reverse();
                break;
            case 'highest':
                scores.sort((a, b) => b.score - a.score);
                break;
            case 'lowest':
                scores.sort((a, b) => a.score - b.score);
                break;
        }
        
        displayHistory(scores);
    });
}
