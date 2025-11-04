// Health Assessment Agent - Conversational Flow
document.addEventListener('DOMContentLoaded', function() {
    const conversationContainer = document.getElementById('conversationContainer');
    const typingIndicator = document.getElementById('typingIndicator');
    
    let currentQuestion = 0;
    let answers = {};
    
    // Determine assessment type from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    let assessmentType = urlParams.get('type') || 'sleep'; // Default to sleep
    
    // Validate assessment type
    if (assessmentType !== 'sleep' && assessmentType !== 'metabolic') {
        assessmentType = 'sleep';
    }

    // Assessment question sets
    const assessments = {
        sleep: {
            name: 'Sleep Quality',
            storageKey: 'sleepAuditHistory',
            questions: [
                {
                    id: 'regularity',
                    question: 'How consistent is your sleep schedule?',
                    description: 'Do you go to bed and wake up at the same time daily?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Set a consistent sleep schedule, even on weekends. Your body thrives on routine.'
                },
                {
                    id: 'environment',
                    question: 'How optimized is your sleep environment?',
                    description: 'Is your bedroom dark, cool, quiet, and EMF-minimized?',
                    labels: ['Poor', 'Fair', 'Good', 'Very Good', 'Optimal'],
                    tips: 'Optimize your bedroom: blackout curtains, keep it cool (18-20°C), and minimize electronic devices.'
                },
                {
                    id: 'winddown',
                    question: 'Do you have a pre-sleep wind-down routine?',
                    description: 'Are you screen-free for 60 minutes before bed?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Replace screens with reading, meditation, or gentle stretching. Blue light disrupts melatonin production.'
                },
                {
                    id: 'nutrition',
                    question: 'How\'s your meal timing before sleep?',
                    description: 'Do you finish eating at least 2-3 hours before bed?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Give your body time to digest before sleep. Late meals can disrupt deep sleep cycles.'
                },
                {
                    id: 'light',
                    question: 'Do you get early morning light exposure?',
                    description: 'Do you get natural light within 30 minutes of waking?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Get 10-15 minutes of natural light exposure early to set your circadian rhythm for the day.'
                }
            ]
        },
        metabolic: {
            name: 'Metabolic Flexibility',
            storageKey: 'metabolicAuditHistory',
            questions: [
                {
                    id: 'fasting',
                    question: 'Can you go 4-6 hours without eating and maintain energy?',
                    description: 'Do you feel stable and energized between meals without snacking?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Reduce meal frequency and avoid constant snacking. Incorporate time-restricted eating (TRE) with 8-10 hour daily eating windows. This improves insulin sensitivity and metabolic flexibility.'
                },
                {
                    id: 'morning_energy',
                    question: 'Do you wake up feeling refreshed and alert?',
                    description: 'Can you start your day with energy without relying on stimulants?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: '12-16 hour overnight fasts stimulate autophagy and mitophagy. This helps your body efficiently switch between fuel sources and enhances morning energy levels.'
                },
                {
                    id: 'focus_stability',
                    question: 'Do you experience stable focus without caffeine spikes?',
                    description: 'Can you maintain concentration throughout the day without stimulants?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Prioritize protein and fiber at meals to slow glucose spikes. Stable blood sugar leads to stable energy and focus. Consider high-intensity interval training (HIIT) to enhance mitochondrial density.'
                },
                {
                    id: 'post_meal_energy',
                    question: 'Do you rarely experience energy crashes after meals?',
                    description: 'Do you maintain steady energy levels after eating?',
                    labels: ['Never', 'Rarely', 'Sometimes', 'Usually', 'Always'],
                    tips: 'Large glucose spikes followed by crashes indicate poor metabolic flexibility. Focus on balanced meals with adequate protein, healthy fats, and fiber. Avoid refined carbohydrates and added sugars.'
                },
                {
                    id: 'metabolic_resilience',
                    question: 'How well do you handle metabolic stress?',
                    description: 'Can you adapt to changes in meal timing or physical demands?',
                    labels: ['Poorly', 'Fair', 'Good', 'Very Good', 'Excellent'],
                    tips: 'Integrate micro-stressors like cold showers or short fasts, followed by parasympathetic recovery (sleep, breathwork, meditation). Measure your heart rate variability (HRV) as a marker of metabolic resilience.'
                }
            ]
        }
    };

    const questions = assessments[assessmentType].questions;

    // Update page title and subtitle based on assessment type
    if (assessmentType === 'metabolic') {
        document.title = 'Metabolic Flexibility Self-Audit - Hikari Agent';
        const subtitle = document.querySelector('.subtitle');
        if (subtitle) {
            subtitle.textContent = "Let's assess your metabolic flexibility together";
        }
        const footer = document.querySelector('footer p');
        if (footer) {
            footer.textContent = 'Fueling energy and longevity through metabolic optimization.';
        }
        // Update intro message
        const introMessage = document.querySelector('.intro-message .message-bubble');
        if (introMessage) {
            introMessage.innerHTML = `
                <p>Hi! I'm Hikari, your health optimization agent. ⚡</p>
                <p>Metabolic flexibility is your body's ability to efficiently switch between burning glucose and fat for energy. This is crucial for sustained energy, cognitive performance, and longevity.</p>
                <p>I'll ask you 5 questions about your metabolic health. Please rate yourself honestly from 1 to 5 for each one.</p>
                <p>Ready? Let's begin!</p>
            `;
        }
    }

    // Start the conversation after a delay
    setTimeout(() => {
        askNextQuestion();
    }, 1500);

    function showTypingIndicator() {
        typingIndicator.style.display = 'flex';
        scrollToBottom();
    }

    function hideTypingIndicator() {
        typingIndicator.style.display = 'none';
    }

    function scrollToBottom() {
        setTimeout(() => {
            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth'
            });
        }, 100);
    }

    function askNextQuestion() {
        if (currentQuestion >= questions.length) {
            showResults();
            return;
        }

        const questionData = questions[currentQuestion];
        
        // Show typing indicator
        showTypingIndicator();

        // Simulate agent "thinking" time
        setTimeout(() => {
            hideTypingIndicator();
            
            // Create question element
            const questionElement = createQuestionElement(questionData, currentQuestion);
            conversationContainer.appendChild(questionElement);
            
            scrollToBottom();
        }, 800 + Math.random() * 600); // Random delay between 800-1400ms
    }

    function createQuestionElement(questionData, index) {
        const container = document.createElement('div');
        container.className = 'question-container';
        
        container.innerHTML = `
            <div class="agent-message">
                <div class="agent-avatar-small">
                    <svg class="agent-icon-small" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="40" fill="url(#agentGradient)"/>
                        <circle cx="38" cy="42" r="4" fill="white"/>
                        <circle cx="62" cy="42" r="4" fill="white"/>
                        <path d="M 35 60 Q 50 70 65 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
                    </svg>
                </div>
                <div class="message-bubble question-bubble-new">
                    <h3>${questionData.question}</h3>
                    <p class="description">${questionData.description}</p>
                </div>
            </div>
            
            <div class="user-response">
                <div class="slider-container">
                    <input type="range" min="1" max="5" value="3" class="slider" id="${questionData.id}" data-index="${index}">
                    <div class="slider-value" id="value-${index}">3</div>
                    <div class="slider-labels">
                        ${questionData.labels.map((label, i) => `<span>${i + 1}<br><small>${label}</small></span>`).join('')}
                    </div>
                </div>
                <button class="next-button" id="next-${index}" disabled>
                    <span>Continue</span>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M7 4l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </button>
            </div>
        `;

        // Add event listeners after element is created
        setTimeout(() => {
            const slider = container.querySelector(`#${questionData.id}`);
            const valueDisplay = container.querySelector(`#value-${index}`);
            const nextButton = container.querySelector(`#next-${index}`);

            slider.addEventListener('input', function() {
                valueDisplay.textContent = this.value;
                nextButton.disabled = false;
                nextButton.classList.add('enabled');
            });

            nextButton.addEventListener('click', function() {
                if (!this.disabled) {
                    handleAnswer(questionData.id, parseInt(slider.value), index, questionData);
                    this.disabled = true;
                }
            });
        }, 0);

        return container;
    }

    function handleAnswer(questionId, value, index, questionData) {
        answers[questionId] = {
            value: value,
            question: questionData
        };

        // Show user's response
        const responseElement = document.createElement('div');
        responseElement.className = 'user-message';
        responseElement.innerHTML = `
            <div class="user-bubble">
                <div class="user-response-text">
                    <strong>${value}/5</strong> - ${questionData.labels[value - 1]}
                </div>
            </div>
        `;
        
        conversationContainer.appendChild(responseElement);
        scrollToBottom();

        // Optionally show acknowledgment
        if (currentQuestion < questions.length - 1) {
            setTimeout(() => {
                showAcknowledgment(value, questionData.labels[value - 1]);
            }, 500);
        }

        currentQuestion++;
        
        // Ask next question
        setTimeout(() => {
            askNextQuestion();
        }, currentQuestion < questions.length ? 1500 : 1000);
    }

    function showAcknowledgment(score, label) {
        const acks = {
            5: ['Excellent!', 'Great job!', 'Outstanding!', 'Perfect!'],
            4: ['Very good!', 'Well done!', 'Great!', 'Nice!'],
            3: ['Got it.', 'Understood.', 'Thanks.', 'Noted.'],
            2: ['I see.', 'Okay.', 'Understood.', 'Thanks.'],
            1: ['I understand.', 'Noted.', 'Thanks for being honest.', 'Okay.']
        };

        const ackMessage = acks[score][Math.floor(Math.random() * acks[score].length)];

        showTypingIndicator();
        
        setTimeout(() => {
            hideTypingIndicator();
            
            const ackElement = document.createElement('div');
            ackElement.className = 'agent-message acknowledgment';
            ackElement.innerHTML = `
                <div class="agent-avatar-small">
                    <svg class="agent-icon-small" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="40" fill="url(#agentGradient)"/>
                        <circle cx="38" cy="42" r="4" fill="white"/>
                        <circle cx="62" cy="42" r="4" fill="white"/>
                        <path d="M 35 60 Q 50 70 65 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
                    </svg>
                </div>
                <div class="message-bubble ack-bubble">
                    <p>${ackMessage}</p>
                </div>
            `;
            
            conversationContainer.appendChild(ackElement);
            scrollToBottom();
        }, 400);
    }

    function showResults() {
        showTypingIndicator();

        setTimeout(() => {
            hideTypingIndicator();

            // Calculate total score
            let totalScore = 0;
            Object.values(answers).forEach(answer => {
                totalScore += answer.value;
            });

            const assessmentName = assessments[assessmentType].name;
            const analyzeText = assessmentType === 'sleep' ? 'your sleep quality...' : 'your metabolic flexibility...';

            // Show score message
            const scoreMessage = document.createElement('div');
            scoreMessage.className = 'agent-message';
            scoreMessage.innerHTML = `
                <div class="agent-avatar-small">
                    <svg class="agent-icon-small" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="40" fill="url(#agentGradient)"/>
                        <circle cx="38" cy="42" r="4" fill="white"/>
                        <circle cx="62" cy="42" r="4" fill="white"/>
                        <path d="M 35 60 Q 50 70 65 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
                    </svg>
                </div>
                <div class="message-bubble results-bubble">
                    <h3>Thank you for your answers!</h3>
                    <p>Let me analyze ${analyzeText}</p>
                    <div class="total-score">
                        <p class="score-label">Your Total Score</p>
                        <div class="score-circle">
                            <span id="totalScore">${totalScore}</span>
                            <span class="max-score">/25</span>
                        </div>
                    </div>
                </div>
            `;
            
            conversationContainer.appendChild(scoreMessage);
            scrollToBottom();

            // Show assessment
            setTimeout(() => {
                showAssessment(totalScore);
            }, 1500);
        }, 1000);
    }

    function showAssessment(totalScore) {
        showTypingIndicator();

        let assessmentData = getAssessmentData(totalScore);

        setTimeout(() => {
            hideTypingIndicator();

            const assessmentElement = document.createElement('div');
            assessmentElement.className = 'agent-message';
            assessmentElement.innerHTML = `
                <div class="agent-avatar-small">
                    <svg class="agent-icon-small" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="40" fill="url(#agentGradient)"/>
                        <circle cx="38" cy="42" r="4" fill="white"/>
                        <circle cx="62" cy="42" r="4" fill="white"/>
                        <path d="M 35 60 Q 50 70 65 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
                    </svg>
                </div>
                <div class="message-bubble assessment ${assessmentData.class}">
                    <h3>${assessmentData.title}</h3>
                    <p>${assessmentData.text}</p>
                </div>
            `;
            
            conversationContainer.appendChild(assessmentElement);
            scrollToBottom();

            // Show recommendations
            setTimeout(() => {
                showRecommendations();
            }, 1500);
        }, 1000);
    }

    function getAssessmentData(score) {
        if (assessmentType === 'sleep') {
            if (score >= 23) {
                return {
                    class: 'excellent',
                    title: 'Excellent Sleep Hygiene! 🌟',
                    text: 'Outstanding! You have strong sleep habits in place. Your sleep hygiene is supporting optimal energy, focus, and metabolism. Keep up the consistency.'
                };
            } else if (score >= 20) {
                return {
                    class: 'excellent',
                    title: 'Very Good Sleep Hygiene ✨',
                    text: 'Great work! Your sleep habits are solid. Fine-tune the few areas where you scored lower to achieve peak performance.'
                };
            } else if (score >= 17) {
                return {
                    class: '',
                    title: 'Good Sleep Hygiene 👍',
                    text: 'You\'re doing well, but there\'s potential for improvement. Focus on the priority areas I\'ll share next to enhance your recovery and daily energy.'
                };
            } else if (score >= 15) {
                return {
                    class: 'warning',
                    title: 'Moderate Sleep Hygiene ⚠️',
                    text: 'You\'re on the right track, but there\'s room for improvement. The areas where you scored lowest could be limiting your energy, focus, and metabolism.'
                };
            } else if (score >= 10) {
                return {
                    class: 'warning',
                    title: 'Sleep Hygiene Needs Attention ⚠️',
                    text: 'Your sleep hygiene has significant room for improvement. This may be limiting your energy, cognitive performance, and overall health. Let\'s work on the priority areas.'
                };
            } else {
                return {
                    class: 'danger',
                    title: 'Critical: Sleep Hygiene is a Bottleneck 🚨',
                    text: 'Your sleep quality is likely holding back your health and performance significantly. This should be your highest priority for optimization. Let\'s start with small, consistent changes.'
                };
            }
        } else if (assessmentType === 'metabolic') {
            if (score >= 23) {
                return {
                    class: 'excellent',
                    title: 'Excellent Metabolic Flexibility! 🔥',
                    text: 'Outstanding! You\'ve achieved true metabolic flexibility. Your body efficiently switches between burning glucose and fat for fuel. This supports optimal energy, cognitive performance, and longevity.'
                };
            } else if (score >= 20) {
                return {
                    class: 'excellent',
                    title: 'Very Good Metabolic Flexibility ⚡',
                    text: 'Impressive! Your metabolic health is strong. You\'re effectively managing insulin and maintaining stable energy. Fine-tune the remaining areas to optimize further.'
                };
            } else if (score >= 17) {
                return {
                    class: '',
                    title: 'Good Metabolic Flexibility 👍',
                    text: 'You\'re on the right path! Your body shows signs of metabolic flexibility, but there\'s room for improvement. Focus on the priority areas to enhance your metabolic resilience.'
                };
            } else if (score >= 15) {
                return {
                    class: 'warning',
                    title: 'Moderate Metabolic Flexibility ⚠️',
                    text: 'Your metabolism is showing signs of glucose dependency. The areas where you scored lowest may be limiting your energy stability and metabolic health. Let\'s work on building flexibility.'
                };
            } else if (score >= 10) {
                return {
                    class: 'warning',
                    title: 'Metabolic Flexibility Needs Attention ⚠️',
                    text: 'Your body is likely stuck in "glucose dependency" mode. This affects your energy levels, focus, and overall health. The good news: metabolic flexibility can be rebuilt with consistent changes.'
                };
            } else {
                return {
                    class: 'danger',
                    title: 'Critical: Metabolic Inflexibility 🚨',
                    text: 'Your metabolic health needs immediate attention. Glucose dependency is significantly limiting your energy, focus, and longevity. Start with small, consistent changes to rebuild metabolic flexibility. This should be a top priority.'
                };
            }
        }
    }

    function showRecommendations() {
        // Find lowest scoring areas
        const sortedAnswers = Object.entries(answers)
            .map(([id, data]) => ({ id, ...data }))
            .sort((a, b) => a.value - b.value);

        const recommendations = sortedAnswers
            .filter(item => item.value < 4)
            .slice(0, 3);

        const excellenceMessage = assessmentType === 'sleep' 
            ? 'Your sleep hygiene is excellent across all dimensions. Maintain these habits for sustained health and performance. Consider tracking your progress weekly to ensure consistency.'
            : 'Your metabolic flexibility is excellent across all dimensions. Maintain these habits for sustained energy, cognitive performance, and longevity. Consider tracking your progress weekly to ensure consistency.';

        const improvementIntro = assessmentType === 'sleep'
            ? 'Focus on these priority areas to improve your sleep quality:'
            : 'Focus on these priority areas to improve your metabolic flexibility:';

        if (recommendations.length === 0) {
            // All scores are high
            showTypingIndicator();
            setTimeout(() => {
                hideTypingIndicator();
                
                const recElement = document.createElement('div');
                recElement.className = 'agent-message';
                recElement.innerHTML = `
                    <div class="agent-avatar-small">
                        <svg class="agent-icon-small" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="50" cy="50" r="40" fill="url(#agentGradient)"/>
                            <circle cx="38" cy="42" r="4" fill="white"/>
                            <circle cx="62" cy="42" r="4" fill="white"/>
                            <path d="M 35 60 Q 50 70 65 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
                        </svg>
                    </div>
                    <div class="message-bubble recommendations">
                        <h3>Keep it up! 🎉</h3>
                        <p>${excellenceMessage}</p>
                    </div>
                `;
                
                conversationContainer.appendChild(recElement);
                scrollToBottom();
                
                showSaveButton();
            }, 1000);
            return;
        }

        showTypingIndicator();

        setTimeout(() => {
            hideTypingIndicator();

            const recList = recommendations.map(item => 
                `<li><strong>${item.question.question}:</strong> ${item.question.tips}</li>`
            ).join('');

            const recElement = document.createElement('div');
            recElement.className = 'agent-message';
            recElement.innerHTML = `
                <div class="agent-avatar-small">
                    <svg class="agent-icon-small" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="50" r="40" fill="url(#agentGradient)"/>
                        <circle cx="38" cy="42" r="4" fill="white"/>
                        <circle cx="62" cy="42" r="4" fill="white"/>
                        <path d="M 35 60 Q 50 70 65 60" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
                    </svg>
                </div>
                <div class="message-bubble recommendations">
                    <h3>My recommendations for you:</h3>
                    <p>${improvementIntro}</p>
                    <ul>${recList}</ul>
                </div>
            `;
            
            conversationContainer.appendChild(recElement);
            scrollToBottom();

            showSaveButton();
        }, 1200);
    }

    function showSaveButton() {
        // Automatically save results
        saveResults();
        
        // Show the "Back to home" button after a brief delay
        setTimeout(() => {
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'button-container';
            buttonContainer.innerHTML = `
                <button class="action-button" id="homeButton">
                    <span>🏠</span> Back to Home
                </button>
            `;
            
            conversationContainer.appendChild(buttonContainer);
            scrollToBottom();

            // Add event listener
            document.getElementById('homeButton').addEventListener('click', goToHome);
        }, 500);
    }

    function saveResults() {
        const results = {
            date: new Date().toISOString(),
            assessmentType: assessmentType,
            answers: answers,
            totalScore: Object.values(answers).reduce((sum, a) => sum + a.value, 0)
        };

        // Save to localStorage using the correct storage key
        const storageKey = assessments[assessmentType].storageKey;
        const savedResults = JSON.parse(localStorage.getItem(storageKey) || '[]');
        savedResults.push(results);
        localStorage.setItem(storageKey, JSON.stringify(savedResults));
    }

    function goToHome() {
        // Navigate back to the home page
        window.location.href = '../index.html';
    }
});
