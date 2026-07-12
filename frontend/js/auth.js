const API_URL = 'http://localhost:5000/api';

async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_URL}${endpoint}`, options);
    const responseData = await response.json();

    if (!response.ok) {
        throw new Error(responseData.message || 'Request failed');
    }

    return responseData;
}

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

// Get current user
function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Protect pages - redirect to login if not authenticated
function protectPage() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    updateNavigation();
    return true;
}

// Update navigation based on login status
function updateNavigation() {
    const user = getCurrentUser();
    if (user) {
        document.getElementById('userNameDisplay').textContent = user.name;
        
        // Show admin link if user is admin
        if (user.role === 'admin') {
            const adminLink = document.getElementById('adminLink');
            if (adminLink) {
                adminLink.classList.remove('d-none');
            }
        }
    }
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
    // Update navigation on all pages
    if (document.getElementById('userNameDisplay')) {
        updateNavigation();
    }

    // Handle login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Handle signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
});

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('loginMessage');

    try {
        const response = await apiCall('/users/login', 'POST', { email, password });
        
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        messageDiv.className = 'alert alert-success';
        messageDiv.textContent = 'Login successful! Redirecting...';
        messageDiv.classList.remove('d-none');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } catch (error) {
        messageDiv.className = 'alert alert-danger';
        messageDiv.textContent = error.message;
        messageDiv.classList.remove('d-none');
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const messageDiv = document.getElementById('signupMessage');

    if (password !== confirmPassword) {
        messageDiv.className = 'alert alert-danger';
        messageDiv.textContent = 'Passwords do not match!';
        messageDiv.classList.remove('d-none');
        return;
    }

    try {
        const response = await apiCall('/users/signup', 'POST', { 
            name, email, phone, password 
        });
        
        messageDiv.className = 'alert alert-success';
        messageDiv.textContent = 'Account created successfully! Redirecting to login...';
        messageDiv.classList.remove('d-none');

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    } catch (error) {
        messageDiv.className = 'alert alert-danger';
        messageDiv.textContent = error.message;
        messageDiv.classList.remove('d-none');
    }
}
