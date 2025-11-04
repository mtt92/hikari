// ============================================
// HIKARI AGENT - DASHBOARD JAVASCRIPT
// Ready to Use - Paths Corrected
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initDashboard();
    loadUserData();
    setupInteractions();
    animateProgressRing();
});

// ============================================
// INITIALIZE DASHBOARD
// ============================================

function initDashboard() {
    console.log('🌟 Hikari Dashboard Initialized');
    
    // Animate metrics on load
    animateMetrics();
    
    // Load today's date
    updateDate();
}

// ============================================
// LOAD USER DATA
// ============================================

function loadUserData() {
    // Check for actual user data in localStorage
    const sleepHistory = JSON.parse(localStorage.getItem('sleepAuditHistory') || '[]');
    const metabolicHistory = JSON.parse(localStorage.getItem('metabolicAuditHistory') || '[]');
    
    if (sleepHistory.length > 0 || metabolicHistory.length > 0) {
        console.log('✅ User data found');
        updateDashboardWithRealData(sleepHistory, metabolicHistory);
    } else {
        console.log('📊 Using demo data - Complete an assessment to see your real data');
    }
}

function updateDashboardWithRealData(sleepHistory, metabolicHistory) {
    // Get latest assessment scores
    const latestSleep = sleepHistory[sleepHistory.length - 1];
    const latestMetabolic = metabolicHistory[metabolicHistory.length - 1];
    
    // Update sleep metric
    if (latestSleep) {
        document.querySelector('.metric-card:nth-child(1) .score-value').textContent = latestSleep.totalScore;
        calculateTrend(sleepHistory, '.metric-card:nth-child(1) .metric-trend');
    }
    
    // Update metabolic metric
    if (latestMetabolic) {
        document.querySelector('.metric-card:nth-child(2) .score-value').textContent = latestMetabolic.totalScore;
        calculateTrend(metabolicHistory, '.metric-card:nth-child(2) .metric-trend');
    }
    
    // Update consistency score
    const consistency = calculateConsistency(sleepHistory, metabolicHistory);
    document.querySelector('.metric-card:nth-child(3) .score-value').textContent = consistency;
    
    // Update streak
    const streak = calculateStreak(sleepHistory, metabolicHistory);
    document.querySelector('.metric-card:nth-child(4) .score-value').textContent = streak;
    
    // Update progress ring
    const progressRing = document.querySelector('.progress-bar');
    if (progressRing) {
        progressRing.style.setProperty('--progress', consistency);
        document.querySelector('.progress-value').textContent = `${consistency}%`;
    }
    
    // Update stats
    updateQuickStats(sleepHistory, metabolicHistory);
}

// ============================================
// CALCULATIONS
// ============================================

function calculateTrend(history, selector) {
    if (history.length < 2) return;
    
    const latest = history[history.length - 1].totalScore;
    const previous = history[history.length - 2].totalScore;
    const diff = latest - previous;
    
    const trendElement = document.querySelector(selector);
    if (!trendElement) return;
    
    const trendValue = trendElement.querySelector('.trend-value');
    const trendIcon = trendElement.querySelector('.trend-icon');
    
    if (diff > 0) {
        trendElement.classList.remove('negative');
        trendElement.classList.add('positive');
        trendIcon.textContent = '↗';
        trendValue.textContent = `+${diff}`;
    } else if (diff < 0) {
        trendElement.classList.remove('positive');
        trendElement.classList.add('negative');
        trendIcon.textContent = '↘';
        trendValue.textContent = `${diff}`;
    } else {
        trendIcon.textContent = '→';
        trendValue.textContent = '0';
    }
}

function calculateConsistency(sleepHistory, metabolicHistory) {
    const totalPossible = 14; // 2 assessments per week
    const completed = sleepHistory.length + metabolicHistory.length;
    const weeklyCompleted = Math.min(completed, totalPossible);
    
    return Math.min(Math.round((weeklyCompleted / totalPossible) * 100), 100);
}

function calculateStreak(sleepHistory, metabolicHistory) {
    // Simplified: count consecutive days with at least one assessment
    const allHistory = [...sleepHistory, ...metabolicHistory];
    if (allHistory.length === 0) return 0;
    
    // Sort by date
    allHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let streak = 1;
    let currentDate = new Date(allHistory[0].date);
    
    for (let i = 1; i < allHistory.length; i++) {
        const prevDate = new Date(allHistory[i].date);
        const diffDays = Math.floor((currentDate - prevDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            streak++;
            currentDate = prevDate;
        } else if (diffDays > 1) {
            break;
        }
    }
    
    return streak;
}

function updateQuickStats(sleepHistory, metabolicHistory) {
    // Total assessments
    const totalAssessments = sleepHistory.length + metabolicHistory.length;
    document.querySelector('.stat-item:nth-child(1) .stat-value').textContent = totalAssessments;
    
    // Average sleep score
    if (sleepHistory.length > 0) {
        const avgSleep = Math.round(
            sleepHistory.reduce((sum, item) => sum + item.totalScore, 0) / sleepHistory.length
        );
        document.querySelector('.stat-item:nth-child(2) .stat-value').textContent = `${avgSleep}/25`;
    }
    
    // Actions completed
    const actionsCompleted = document.querySelectorAll('.action-item.completed').length;
    const totalActions = document.querySelectorAll('.action-item').length;
    document.querySelector('.stat-item:nth-child(4) .stat-value').textContent = 
        `${actionsCompleted}/${totalActions}`;
}

// ============================================
// INTERACTIONS
// ============================================

function setupInteractions() {
    // Action items - toggle completion
    document.querySelectorAll('.action-item.pending').forEach(item => {
        item.addEventListener('click', function() {
            toggleActionItem(this);
        });
    });
    
    // Metric cards - click to see details
    document.querySelectorAll('.metric-card').forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('.metric-title').textContent;
            console.log(`📊 Clicked: ${title}`);
            // Future: Navigate to detailed view
        });
    });
    
    // New Assessment button
    const newAssessmentBtn = document.querySelector('.btn-primary');
    if (newAssessmentBtn) {
        newAssessmentBtn.addEventListener('click', function() {
            // Navigate to assessment selection (path corrected!)
            window.location.href = '../index.html';
        });
    }
}

function toggleActionItem(item) {
    item.classList.remove('pending');
    item.classList.add('completed');
    
    // Update badge
    const badge = item.querySelector('.action-badge');
    badge.textContent = '✓';
    
    // Save to localStorage
    saveActionCompletion(item);
    
    // Update stats
    updateCompletionStats();
    
    // Show success feedback
    showNotification('Action completed! 🎉', 'success');
}

function saveActionCompletion(item) {
    const actionTitle = item.querySelector('.action-title').textContent;
    const completedActions = JSON.parse(localStorage.getItem('completedActions') || '{}');
    const today = new Date().toISOString().split('T')[0];
    
    if (!completedActions[today]) {
        completedActions[today] = [];
    }
    
    if (!completedActions[today].includes(actionTitle)) {
        completedActions[today].push(actionTitle);
        localStorage.setItem('completedActions', JSON.stringify(completedActions));
    }
}

function updateCompletionStats() {
    const completed = document.querySelectorAll('.action-item.completed').length;
    const total = document.querySelectorAll('.action-item').length;
    
    // Update quick stats
    document.querySelector('.stat-item:nth-child(4) .stat-value').textContent = 
        `${completed}/${total}`;
    
    // Update consistency if all actions completed
    if (completed === total) {
        showNotification('All actions completed for today! Amazing! 🔥', 'success');
    }
}

// ============================================
// ANIMATIONS
// ============================================

function animateMetrics() {
    const metricCards = document.querySelectorAll('.metric-card');
    
    metricCards.forEach((card, index) => {
        setTimeout(() => {
            card.style.animation = 'slideUp 0.5s ease-out';
        }, index * 100);
    });
}

function animateProgressRing() {
    const progressBar = document.querySelector('.progress-bar');
    if (!progressBar) return;
    
    // Animate from 0 to target value
    const targetProgress = parseInt(progressBar.style.getPropertyValue('--progress') || '78');
    let currentProgress = 0;
    
    const interval = setInterval(() => {
        if (currentProgress >= targetProgress) {
            clearInterval(interval);
            return;
        }
        
        currentProgress += 2;
        progressBar.style.setProperty('--progress', Math.min(currentProgress, targetProgress));
    }, 20);
}

// ============================================
// UTILITIES
// ============================================

function updateDate() {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = today.toLocaleDateString('en-US', options);
    
    console.log('📅 Today:', dateString);
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#667eea'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

// ============================================
// EXPORT FUNCTIONS (if needed by other scripts)
// ============================================

window.HikariDashboard = {
    loadUserData,
    updateDashboardWithRealData,
    showNotification
};