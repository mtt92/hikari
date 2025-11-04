// Home Page - Track Assessment Status
document.addEventListener('DOMContentLoaded', function() {
    checkAssessmentStatus();
});

function checkAssessmentStatus() {
    // Check sleep quality assessment
    const sleepHistory = JSON.parse(localStorage.getItem('sleepAuditHistory') || '[]');
    const sleepStatus = document.getElementById('sleepStatus');
    const sleepStatusText = sleepStatus.querySelector('.status-text');
    
    let sleepCompleted = false;
    if (sleepHistory.length > 0) {
        // Get the most recent assessment
        const latestSleep = sleepHistory[sleepHistory.length - 1];
        sleepStatus.classList.add('completed');
        sleepStatusText.textContent = `Score: ${latestSleep.totalScore}/25`;
        sleepCompleted = true;
    }
    
    // Check metabolic flexibility assessment
    const metabolicHistory = JSON.parse(localStorage.getItem('metabolicAuditHistory') || '[]');
    const metabolicStatus = document.getElementById('metabolicStatus');
    const metabolicStatusText = metabolicStatus.querySelector('.status-text');
    
    let metabolicCompleted = false;
    if (metabolicHistory.length > 0) {
        // Get the most recent assessment
        const latestMetabolic = metabolicHistory[metabolicHistory.length - 1];
        metabolicStatus.classList.add('completed');
        metabolicStatusText.textContent = `Score: ${latestMetabolic.totalScore}/25`;
        metabolicCompleted = true;
    }
    
    // Update agent prompt based on completion status
    updateAgentPrompt(sleepCompleted, metabolicCompleted);
}

function updateAgentPrompt(sleepCompleted, metabolicCompleted) {
    const agentPrompt = document.getElementById('agentPrompt');
    const agentText = document.getElementById('agentText');
    
    if (sleepCompleted && metabolicCompleted) {
        // Both assessments completed
        agentPrompt.classList.add('completed');
        agentText.innerHTML = `
            Excellent work! 🎉 You've completed both assessments. 
            <strong>You can click on each assessment again</strong> to review your results, 
            see personalized recommendations, or retake the assessment to track your progress over time.
        `;
    } else if (sleepCompleted || metabolicCompleted) {
        // One assessment completed
        const remaining = !sleepCompleted ? 'Sleep Quality' : 'Metabolic Flexibility';
        agentText.innerHTML = `
            Great progress! You've completed one assessment. 
            <strong>Please complete the ${remaining} assessment</strong> by clicking on it below. 
            This will help me provide you with comprehensive health optimization insights!
        `;
    } else {
        // No assessments completed (default message)
        agentText.innerHTML = `
            Welcome! I'm your Hikari Agent. Let's get started on optimizing your health. 
            <strong>Please complete each assessment below</strong> by clicking on them. I'll analyze your responses 
            and provide personalized recommendations to help you thrive!
        `;
    }
}

// Refresh status when returning to this page
window.addEventListener('focus', function() {
    checkAssessmentStatus();
});

// Listen for storage changes (if user completes assessment in another tab)
window.addEventListener('storage', function(e) {
    if (e.key === 'sleepAuditHistory' || e.key === 'metabolicAuditHistory') {
        checkAssessmentStatus();
    }
});

