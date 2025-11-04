// Status Bar - Track Assessment Completion
document.addEventListener('DOMContentLoaded', function() {
    // Check localStorage for completed assessments
    checkAssessmentStatus();
});

function checkAssessmentStatus() {
    // Check sleep quality assessment
    const sleepHistory = JSON.parse(localStorage.getItem('sleepAuditHistory') || '[]');
    const sleepStatus = document.getElementById('sleepStatus');
    const sleepStatusText = sleepStatus.querySelector('.status-text');
    
    if (sleepHistory.length > 0) {
        // Get the most recent assessment
        const latestSleep = sleepHistory[sleepHistory.length - 1];
        sleepStatus.classList.add('completed');
        sleepStatusText.textContent = `Completed - Score: ${latestSleep.totalScore}/25`;
        
        // Add score detail if not already present
        if (!sleepStatusText.nextElementSibling || !sleepStatusText.nextElementSibling.classList.contains('status-score')) {
            const scoreDate = new Date(latestSleep.date).toLocaleDateString();
            const scoreDetail = document.createElement('p');
            scoreDetail.className = 'status-score';
            scoreDetail.textContent = `Last taken: ${scoreDate}`;
            sleepStatusText.parentNode.appendChild(scoreDetail);
        }
    }
    
    // Check metabolic flexibility assessment
    const metabolicHistory = JSON.parse(localStorage.getItem('metabolicAuditHistory') || '[]');
    const metabolicStatus = document.getElementById('metabolicStatus');
    const metabolicStatusText = metabolicStatus.querySelector('.status-text');
    
    if (metabolicHistory.length > 0) {
        // Get the most recent assessment
        const latestMetabolic = metabolicHistory[metabolicHistory.length - 1];
        metabolicStatus.classList.add('completed');
        metabolicStatusText.textContent = `Completed - Score: ${latestMetabolic.totalScore}/25`;
        
        // Add score detail if not already present
        if (!metabolicStatusText.nextElementSibling || !metabolicStatusText.nextElementSibling.classList.contains('status-score')) {
            const scoreDate = new Date(latestMetabolic.date).toLocaleDateString();
            const scoreDetail = document.createElement('p');
            scoreDetail.className = 'status-score';
            scoreDetail.textContent = `Last taken: ${scoreDate}`;
            metabolicStatusText.parentNode.appendChild(scoreDetail);
        }
    }
}

// Optional: Add event listener to refresh status when returning to this page
window.addEventListener('focus', function() {
    checkAssessmentStatus();
});

// Optional: Listen for storage changes (if user completes assessment in another tab)
window.addEventListener('storage', function(e) {
    if (e.key === 'sleepAuditHistory' || e.key === 'metabolicAuditHistory') {
        checkAssessmentStatus();
    }
});

