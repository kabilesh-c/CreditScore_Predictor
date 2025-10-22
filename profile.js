// ===== PROFILE PAGE =====

document.addEventListener('DOMContentLoaded', () => {
    loadProfileStats();
});

// ===== LOAD PROFILE STATS =====
function loadProfileStats() {
    const scores = getAllScores();
    
    // Total Calculations
    document.getElementById('profileTotalCalc').textContent = scores.length;
    document.getElementById('statCalc').textContent = scores.length;
    
    // Last Activity
    if (scores.length > 0) {
        const lastActivity = formatDate(scores[0].date);
        document.getElementById('profileLastActivity').textContent = lastActivity;
    }
    
    // Average Score
    const avgScore = calculateAverageScore();
    if (avgScore > 0) {
        document.getElementById('statAvgScore').textContent = avgScore;
    }
    
    // Highest Score
    const highScore = getHighestScore();
    if (highScore > 0) {
        document.getElementById('statHighScore').textContent = highScore;
    }
    
    // Calculate days active (from first calculation to now)
    if (scores.length > 0) {
        const firstDate = new Date(scores[scores.length - 1].date);
        const now = new Date();
        const diffTime = Math.abs(now - firstDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        document.getElementById('statDaysActive').textContent = diffDays;
    }
}
