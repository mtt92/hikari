// Calendar View - 24h Plan JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('📅 Calendar View Loaded');
    initCalendar();
});

// Default schedule
const defaultSchedule = {
    wakeTime: '07:00',
    sleepTime: '23:00',
    firstMeal: '09:00',
    lastMeal: '19:00',
    activities: [
        { time: '07:00', icon: '⏰', title: 'Wake up (consistent time)', desc: 'Set alarm for same time daily, even on weekends', period: 'morning' },
        { time: '07:30', icon: '☀️', title: 'Morning light exposure', desc: '10-15 minutes of natural light, no sunglasses', period: 'morning' },
        { time: '08:00', icon: '🧘', title: 'Morning movement', desc: 'Light stretching or 5-minute breathwork', period: 'morning' },
        { time: '09:00', icon: '🍳', title: 'First meal (protein-rich)', desc: '30-40g protein to stabilize glucose', period: 'morning' },
        { time: '12:00', icon: '🥗', title: 'Lunch', desc: 'Balanced meal with protein, fiber, healthy fats', period: 'afternoon' },
        { time: '14:00', icon: '🚶', title: 'Afternoon walk', desc: '10-15 minutes outdoors, boost energy', period: 'afternoon' },
        { time: '17:30', icon: '🏃', title: 'Workout', desc: 'Exercise before 6 PM for better sleep', period: 'afternoon' },
        { time: '19:00', icon: '🍽️', title: 'Last meal', desc: 'Finish eating 3+ hours before bed', period: 'evening' },
        { time: '21:00', icon: '💡', title: 'Dim lights', desc: 'Switch to warm, dim lighting for melatonin', period: 'evening' },
        { time: '22:00', icon: '📱', title: 'Screen-free wind-down', desc: 'No screens 60 min before bed, read or journal', period: 'evening' },
        { time: '23:00', icon: '😴', title: 'Bedtime', desc: 'Consistent sleep time, 7-9 hours target', period: 'night' }
    ]
};

// Initialize calendar
function initCalendar() {
    // Load user schedule or use default
    const savedSchedule = loadSchedule();
    const schedule = savedSchedule || defaultSchedule;
    
    // Generate timeline
    generateTimeline(schedule);
    
    // Setup interactions
    setupInteractions();
    
    // Update counts
    updatePeriodCounts();
    
    // Check today's completions
    checkTodayCompletions();
}

// Generate timeline items
function generateTimeline(schedule) {
    const container = document.getElementById('timelineContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    schedule.activities.forEach((activity, index) => {
        const isLast = index === schedule.activities.length - 1;
        const timelineItem = createTimelineItem(activity, isLast);
        container.appendChild(timelineItem);
    });
}

// Create timeline item element
function createTimelineItem(activity, isLast) {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.dataset.time = activity.time;
    item.dataset.period = activity.period;
    
    const dotClass = `${activity.period}-dot`;
    
    item.innerHTML = `
        <div class="timeline-marker">
            <div class="timeline-dot ${dotClass}"></div>
            ${!isLast ? '<div class="timeline-line"></div>' : ''}
        </div>
        <div class="timeline-content">
            <div class="timeline-time">${formatTime(activity.time)}</div>
            <div class="timeline-action" data-action="${activity.title}">
                <span class="timeline-icon">${activity.icon}</span>
                <div class="timeline-text-wrapper">
                    <span class="timeline-text">${activity.title}</span>
                    <span class="timeline-desc">${activity.desc}</span>
                </div>
            </div>
        </div>
    `;
    
    return item;
}

// Format time for display
function formatTime(time) {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
}

// Setup interactions
function setupInteractions() {
    // Make timeline items clickable
    document.querySelectorAll('.timeline-action').forEach(action => {
        action.addEventListener('click', function() {
            toggleActionCompletion(this);
        });
    });
    
    // Time blocks clickable
    document.querySelectorAll('.time-block').forEach(block => {
        block.addEventListener('click', function() {
            const period = this.dataset.period;
            if (period) {
                scrollToTimePeriod(period);
            }
        });
    });
    
    // Edit modal
    const modal = document.getElementById('editModal');
    if (modal) {
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.onclick = function() {
                modal.style.display = 'none';
            };
        }
        
        window.onclick = function(event) {
            if (event.target == modal) {
                modal.style.display = 'none';
            }
        };
    }
}

// Toggle action completion
function toggleActionCompletion(actionElement) {
    actionElement.classList.toggle('completed');
    
    const actionText = actionElement.querySelector('.timeline-text').textContent;
    const completed = actionElement.classList.contains('completed');
    
    // Add visual feedback
    if (completed) {
        actionElement.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
        actionElement.style.borderLeftColor = '#10b981';
    } else {
        actionElement.style.background = '#f9fafb';
        actionElement.style.borderLeftColor = '#667eea';
    }
    
    // Save completion
    saveActionCompletion(actionText, completed);
    
    // Show notification
    showNotification(completed ? `✅ ${actionText} completed!` : `⏹️ ${actionText} unchecked`);
}

// Save action completion
function saveActionCompletion(actionText, completed) {
    const today = new Date().toISOString().split('T')[0];
    const completions = JSON.parse(localStorage.getItem('calendarCompletions') || '{}');
    
    if (!completions[today]) {
        completions[today] = [];
    }
    
    if (completed) {
        if (!completions[today].includes(actionText)) {
            completions[today].push(actionText);
        }
    } else {
        completions[today] = completions[today].filter(item => item !== actionText);
    }
    
    localStorage.setItem('calendarCompletions', JSON.stringify(completions));
    
    // Update dashboard if needed
    updateDashboardData();
}

// Check today's completions
function checkTodayCompletions() {
    const today = new Date().toISOString().split('T')[0];
    const completions = JSON.parse(localStorage.getItem('calendarCompletions') || '{}');
    const todayCompletions = completions[today] || [];
    
    // Mark completed actions
    document.querySelectorAll('.timeline-action').forEach(action => {
        const actionText = action.querySelector('.timeline-text').textContent;
        if (todayCompletions.includes(actionText)) {
            action.classList.add('completed');
            action.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
            action.style.borderLeftColor = '#10b981';
        }
    });
}

// Scroll to specific time period
function scrollToTimePeriod(period) {
    const firstItem = document.querySelector(`.timeline-item[data-period="${period}"]`);
    
    if (firstItem) {
        firstItem.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
        
        // Highlight the period
        firstItem.style.animation = 'pulse 0.5s ease-out';
        setTimeout(() => {
            firstItem.style.animation = '';
        }, 500);
    }
}

// Update period counts
function updatePeriodCounts() {
    const periods = ['morning', 'afternoon', 'evening'];
    
    periods.forEach(period => {
        const count = document.querySelectorAll(`.timeline-item[data-period="${period}"]`).length;
        const countElement = document.querySelector(`.${period}-count`);
        if (countElement) {
            countElement.textContent = count;
        }
    });
}

// Edit mode
function editMode() {
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.style.display = 'block';
        loadScheduleToForm();
    } else {
        // Create modal if it doesn't exist
        createEditModal();
    }
}

// Create edit modal
function createEditModal() {
    const modalHTML = `
        <div id="editModal" class="modal">
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Edit Your Schedule</h2>
                <div class="edit-form">
                    <label>
                        Wake Time:
                        <input type="time" id="wakeTime" value="07:00">
                    </label>
                    <label>
                        Sleep Time:
                        <input type="time" id="sleepTime" value="23:00">
                    </label>
                    <label>
                        First Meal:
                        <input type="time" id="firstMeal" value="09:00">
                    </label>
                    <label>
                        Last Meal:
                        <input type="time" id="lastMeal" value="19:00">
                    </label>
                    <button onclick="saveSchedule()" class="btn-primary">Save Changes</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
        }
        
        .modal-content {
            background-color: white;
            margin: 10% auto;
            padding: 30px;
            border-radius: 20px;
            width: 80%;
            max-width: 500px;
            animation: slideUp 0.3s ease-out;
        }
        
        .close {
            color: #aaa;
            float: right;
            font-size: 28px;
            font-weight: bold;
            cursor: pointer;
        }
        
        .close:hover {
            color: #667eea;
        }
        
        .edit-form {
            display: flex;
            flex-direction: column;
            gap: 20px;
            margin-top: 20px;
        }
        
        .edit-form label {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-weight: 500;
        }
        
        .edit-form input {
            padding: 10px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            font-size: 16px;
            width: 150px;
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(50px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
    
    // Setup close functionality
    const modal = document.getElementById('editModal');
    const closeBtn = modal.querySelector('.close');
    closeBtn.onclick = function() {
        modal.style.display = 'none';
    };
    
    // Show modal
    modal.style.display = 'block';
}

// Load schedule to form
function loadScheduleToForm() {
    const schedule = loadSchedule() || defaultSchedule;
    
    document.getElementById('wakeTime').value = schedule.wakeTime;
    document.getElementById('sleepTime').value = schedule.sleepTime;
    document.getElementById('firstMeal').value = schedule.firstMeal;
    document.getElementById('lastMeal').value = schedule.lastMeal;
}

// Save schedule
function saveSchedule() {
    const schedule = {
        wakeTime: document.getElementById('wakeTime').value,
        sleepTime: document.getElementById('sleepTime').value,
        firstMeal: document.getElementById('firstMeal').value,
        lastMeal: document.getElementById('lastMeal').value,
        activities: generateActivitiesFromTimes(
            document.getElementById('wakeTime').value,
            document.getElementById('sleepTime').value,
            document.getElementById('firstMeal').value,
            document.getElementById('lastMeal').value
        )
    };
    
    localStorage.setItem('userSchedule', JSON.stringify(schedule));
    
    // Regenerate timeline
    generateTimeline(schedule);
    setupInteractions();
    updatePeriodCounts();
    
    // Close modal
    document.getElementById('editModal').style.display = 'none';
    
    showNotification('✅ Schedule updated successfully!');
}

// Generate activities based on times
function generateActivitiesFromTimes(wake, sleep, firstMeal, lastMeal) {
    // Calculate other times based on inputs
    const activities = [];
    
    activities.push({ time: wake, icon: '⏰', title: 'Wake up (consistent time)', desc: 'Set alarm for same time daily', period: 'morning' });
    
    // Add 30 minutes for morning light
    const lightTime = addMinutes(wake, 30);
    activities.push({ time: lightTime, icon: '☀️', title: 'Morning light exposure', desc: '10-15 minutes of natural light', period: 'morning' });
    
    // Add movement before first meal
    const movementTime = addMinutes(wake, 60);
    activities.push({ time: movementTime, icon: '🧘', title: 'Morning movement', desc: 'Light stretching or breathwork', period: 'morning' });
    
    activities.push({ time: firstMeal, icon: '🍳', title: 'First meal (protein-rich)', desc: '30-40g protein to stabilize glucose', period: 'morning' });
    
    // Lunch halfway between meals
    const lunchTime = calculateMidpoint(firstMeal, lastMeal);
    activities.push({ time: lunchTime, icon: '🥗', title: 'Lunch', desc: 'Balanced meal', period: 'afternoon' });
    
    activities.push({ time: lastMeal, icon: '🍽️', title: 'Last meal', desc: 'Finish eating 3+ hours before bed', period: 'evening' });
    
    // Dim lights 2 hours before sleep
    const dimTime = addMinutes(sleep, -120);
    activities.push({ time: dimTime, icon: '💡', title: 'Dim lights', desc: 'Switch to warm, dim lighting', period: 'evening' });
    
    // Screen-free 1 hour before sleep
    const screenFreeTime = addMinutes(sleep, -60);
    activities.push({ time: screenFreeTime, icon: '📱', title: 'Screen-free wind-down', desc: 'No screens before bed', period: 'evening' });
    
    activities.push({ time: sleep, icon: '😴', title: 'Bedtime', desc: 'Consistent sleep time', period: 'night' });
    
    // Sort by time
    activities.sort((a, b) => a.time.localeCompare(b.time));
    
    return activities;
}

// Helper functions
function addMinutes(time, minutes) {
    const [hours, mins] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins + minutes);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function calculateMidpoint(time1, time2) {
    const [h1, m1] = time1.split(':').map(Number);
    const [h2, m2] = time2.split(':').map(Number);
    const minutes1 = h1 * 60 + m1;
    const minutes2 = h2 * 60 + m2;
    const midpoint = Math.floor((minutes1 + minutes2) / 2);
    const hours = Math.floor(midpoint / 60);
    const minutes = midpoint % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// Load schedule
function loadSchedule() {
    const saved = localStorage.getItem('userSchedule');
    return saved ? JSON.parse(saved) : null;
}

// Update dashboard data
function updateDashboardData() {
    // This will be called when actions are completed
    // Can be expanded to sync with dashboard
    const event = new CustomEvent('calendarUpdate', {
        detail: { message: 'Calendar action updated' }
    });
    window.dispatchEvent(event);
}

// Show notification
function showNotification(message, duration = 3000) {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 2000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, duration);
}

// Export for use in other scripts
window.CalendarView = {
    loadSchedule,
    scrollToTimePeriod,
    checkTodayCompletions,
    updatePeriodCounts
};