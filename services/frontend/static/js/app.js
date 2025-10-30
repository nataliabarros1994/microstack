// ============================================================================
// MicroStack Dashboard - JavaScript Application
// ============================================================================

// API Configuration
const API_URLS = {
    auth: 'http://localhost:8001',
    survey: 'http://localhost:8002',
    response: 'http://localhost:8003'
};

// Global state
let currentUser = null;
let authToken = null;

// ============================================================================
// Initialize Application
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeForms();
    checkServicesHealth();
    loadUserFromStorage();

    // Auto-load data on dashboard
    loadSurveys();
    loadResponses();

    // Refresh services status every 30 seconds
    setInterval(checkServicesHealth, 30000);
});

// ============================================================================
// Navigation
// ============================================================================

function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            showSection(section);

            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // Update page title
            const titleMap = {
                'dashboard': 'Dashboard',
                'auth': 'Authentication',
                'surveys': 'Survey Management',
                'responses': 'Response Management',
                'api-docs': 'API Documentation'
            };
            document.getElementById('pageTitle').textContent = titleMap[section] || 'Dashboard';
        });
    });

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
}

function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));

    // Show selected section
    const targetSection = document.getElementById(`section-${sectionName}`);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// ============================================================================
// Form Handlers
// ============================================================================

function initializeForms() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    // Register form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);

    // Create survey form
    document.getElementById('createSurveyForm').addEventListener('submit', handleCreateSurvey);

    // Submit response form
    document.getElementById('submitResponseForm').addEventListener('submit', handleSubmitResponse);
}

// ============================================================================
// Authentication
// ============================================================================

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const resultDiv = document.getElementById('loginResult');

    try {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        const response = await fetch(`${API_URLS.auth}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.access_token;
            currentUser = { username };

            // Save to localStorage
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

            updateUserInfo();
            showResult(resultDiv, 'Login successful!', 'success', data);
            showToast('Login successful!', 'success');

            // Reset form
            e.target.reset();

            // Redirect to dashboard after 1 second
            setTimeout(() => showSection('dashboard'), 1000);
        } else {
            showResult(resultDiv, 'Login failed: ' + (data.detail || 'Unknown error'), 'error');
            showToast('Login failed', 'error');
        }
    } catch (error) {
        showResult(resultDiv, 'Error: ' + error.message, 'error');
        showToast('Connection error', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const fullName = document.getElementById('registerFullName').value;
    const password = document.getElementById('registerPassword').value;
    const resultDiv = document.getElementById('registerResult');

    try {
        const response = await fetch(`${API_URLS.auth}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username,
                email,
                full_name: fullName,
                password
            })
        });

        const data = await response.json();

        if (response.ok) {
            showResult(resultDiv, 'Registration successful! You can now login.', 'success', data);
            showToast('Registration successful!', 'success');
            e.target.reset();
        } else {
            showResult(resultDiv, 'Registration failed: ' + (data.detail || 'Unknown error'), 'error');
            showToast('Registration failed', 'error');
        }
    } catch (error) {
        showResult(resultDiv, 'Error: ' + error.message, 'error');
        showToast('Connection error', 'error');
    }
}

function logout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    updateUserInfo();
    showToast('Logged out successfully', 'success');
    showSection('dashboard');
}

function loadUserFromStorage() {
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('currentUser');

    if (savedToken && savedUser) {
        authToken = savedToken;
        currentUser = JSON.parse(savedUser);
        updateUserInfo();
    }
}

function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    const logoutBtn = document.getElementById('logoutBtn');

    if (currentUser) {
        userInfo.querySelector('span').textContent = currentUser.username;
        logoutBtn.style.display = 'block';
    } else {
        userInfo.querySelector('span').textContent = 'Not logged in';
        logoutBtn.style.display = 'none';
    }
}

// ============================================================================
// Survey Management
// ============================================================================

async function handleCreateSurvey(e) {
    e.preventDefault();

    const title = document.getElementById('surveyTitle').value;
    const description = document.getElementById('surveyDescription').value;
    const questionsText = document.getElementById('surveyQuestions').value;
    const resultDiv = document.getElementById('createSurveyResult');

    // Parse questions (one per line)
    const questions = questionsText.split('\n').filter(q => q.trim() !== '');

    try {
        const response = await fetch(`${API_URLS.survey}/create-survey`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title,
                description,
                questions
            })
        });

        const data = await response.json();

        if (response.ok) {
            showResult(resultDiv, 'Survey created successfully!', 'success', data);
            showToast('Survey created!', 'success');
            e.target.reset();
            loadSurveys(); // Reload surveys list
        } else {
            showResult(resultDiv, 'Failed to create survey: ' + (data.detail || 'Unknown error'), 'error');
            showToast('Failed to create survey', 'error');
        }
    } catch (error) {
        showResult(resultDiv, 'Error: ' + error.message, 'error');
        showToast('Connection error', 'error');
    }
}

async function loadSurveys() {
    const listContainer = document.getElementById('surveysList');

    try {
        listContainer.innerHTML = '<div class="loading-state"><span class="loading-spinner"></span><p>Loading surveys...</p></div>';

        const response = await fetch(`${API_URLS.survey}/list-surveys`);
        const data = await response.json();

        if (response.ok && data.surveys && data.surveys.length > 0) {
            listContainer.innerHTML = data.surveys.map(survey => `
                <div class="list-item">
                    <h4>${survey.title || 'Untitled Survey'}</h4>
                    <p><strong>ID:</strong> ${survey.id}</p>
                    <p><strong>Description:</strong> ${survey.description || 'No description'}</p>
                    <p><strong>Questions:</strong> ${survey.questions ? survey.questions.length : 0}</p>
                </div>
            `).join('');
        } else {
            listContainer.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No surveys found</p></div>';
        }
    } catch (error) {
        listContainer.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Error loading surveys: ${error.message}</p></div>`;
    }
}

// ============================================================================
// Response Management
// ============================================================================

async function handleSubmitResponse(e) {
    e.preventDefault();

    const surveyId = parseInt(document.getElementById('responseSurveyId').value);
    const userId = parseInt(document.getElementById('responseUserId').value);
    const answersText = document.getElementById('responseAnswers').value;
    const resultDiv = document.getElementById('submitResponseResult');

    try {
        // Parse JSON answers
        const answers = JSON.parse(answersText);

        const response = await fetch(`${API_URLS.response}/submit-response`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                survey_id: surveyId,
                user_id: userId,
                answers
            })
        });

        const data = await response.json();

        if (response.ok) {
            showResult(resultDiv, 'Response submitted successfully!', 'success', data);
            showToast('Response submitted!', 'success');
            e.target.reset();
            loadResponses(); // Reload responses list
        } else {
            showResult(resultDiv, 'Failed to submit response: ' + (data.detail || 'Unknown error'), 'error');
            showToast('Failed to submit response', 'error');
        }
    } catch (error) {
        if (error instanceof SyntaxError) {
            showResult(resultDiv, 'Invalid JSON format in answers field', 'error');
            showToast('Invalid JSON format', 'error');
        } else {
            showResult(resultDiv, 'Error: ' + error.message, 'error');
            showToast('Connection error', 'error');
        }
    }
}

async function loadResponses() {
    const listContainer = document.getElementById('responsesList');

    try {
        listContainer.innerHTML = '<div class="loading-state"><span class="loading-spinner"></span><p>Loading responses...</p></div>';

        const response = await fetch(`${API_URLS.response}/list-responses`);
        const data = await response.json();

        if (response.ok && data.responses && data.responses.length > 0) {
            listContainer.innerHTML = data.responses.map(resp => `
                <div class="list-item">
                    <h4>Response #${resp.id}</h4>
                    <p><strong>Survey ID:</strong> ${resp.survey_id}</p>
                    <p><strong>User ID:</strong> ${resp.user_id}</p>
                    <p><strong>Submitted:</strong> ${resp.submitted_at || 'Unknown'}</p>
                    <details>
                        <summary style="cursor: pointer; color: var(--primary-color); font-weight: 600;">View Answers</summary>
                        <pre style="margin-top: 8px; padding: 12px; background: #f8fafc; border-radius: 6px; overflow-x: auto;">${JSON.stringify(resp.answers, null, 2)}</pre>
                    </details>
                </div>
            `).join('');
        } else {
            listContainer.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>No responses found</p></div>';
        }
    } catch (error) {
        listContainer.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Error loading responses: ${error.message}</p></div>`;
    }
}

// ============================================================================
// Service Health Checks
// ============================================================================

async function checkServicesHealth() {
    const statusIndicator = document.getElementById('servicesStatus');
    const statusDot = statusIndicator.querySelector('.status-dot');
    const statusText = statusIndicator.querySelector('.status-text');

    try {
        // Check all three services
        const [authHealth, surveyHealth, responseHealth] = await Promise.allSettled([
            fetch(`${API_URLS.auth}/health`).then(r => r.json()),
            fetch(`${API_URLS.survey}/health`).then(r => r.json()),
            fetch(`${API_URLS.response}/health`).then(r => r.json())
        ]);

        // Update dashboard status cards
        updateServiceStatus('authStatus', authHealth);
        updateServiceStatus('surveyStatus', surveyHealth);
        updateServiceStatus('responseStatus', responseHealth);

        // Check if all services are healthy
        const allHealthy = [authHealth, surveyHealth, responseHealth].every(
            result => result.status === 'fulfilled' && result.value.status === 'healthy'
        );

        if (allHealthy) {
            statusDot.classList.remove('error');
            statusText.textContent = 'All services online';
        } else {
            statusDot.classList.add('error');
            statusText.textContent = 'Some services offline';
        }
    } catch (error) {
        statusDot.classList.add('error');
        statusText.textContent = 'Connection error';

        // Show error in status cards
        ['authStatus', 'surveyStatus', 'responseStatus'].forEach(id => {
            document.getElementById(id).innerHTML = '<span style="color: var(--danger-color);">Offline</span>';
        });
    }
}

function updateServiceStatus(elementId, healthResult) {
    const element = document.getElementById(elementId);

    if (healthResult.status === 'fulfilled' && healthResult.value.status === 'healthy') {
        element.innerHTML = '<span style="color: var(--success-color); font-weight: 700;">Online</span>';
    } else {
        element.innerHTML = '<span style="color: var(--danger-color); font-weight: 700;">Offline</span>';
    }
}

// ============================================================================
// UI Utilities
// ============================================================================

function showResult(element, message, type, data = null) {
    element.className = `result-message show ${type}`;

    let html = `<strong>${message}</strong>`;

    if (data) {
        html += `<pre>${JSON.stringify(data, null, 2)}</pre>`;
    }

    element.innerHTML = html;

    // Auto-hide after 10 seconds
    setTimeout(() => {
        element.classList.remove('show');
    }, 10000);
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================================================
// Export functions for inline use
// ============================================================================

window.showSection = showSection;
window.loadSurveys = loadSurveys;
window.loadResponses = loadResponses;
