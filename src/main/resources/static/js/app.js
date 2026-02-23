document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const messageDiv = document.getElementById('message');

            messageDiv.textContent = 'Logging in...';

            try {
                const user = await Api.post('/users/login', { email, password });
                if (user) {
                    localStorage.setItem('user', JSON.stringify(user));
                    if (user.role === 'ADMIN') {
                        window.location.href = 'admin_dashboard.html';
                    } else if (user.role === 'EVALUATOR') {
                        window.location.href = 'evaluator_dashboard.html';
                    } else {
                        messageDiv.textContent = 'Participant login not supported yet.';
                    }
                } else {
                    messageDiv.textContent = 'Invalid credentials';
                }
            } catch (error) {
                messageDiv.textContent = 'Login failed: ' + error.message;
            }
        });
    }
});

function checkAuth(requiredRole) {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
        window.location.href = 'index.html';
        return null;
    }
    const user = JSON.parse(userStr);
    if (requiredRole && user.role !== requiredRole) {
        alert('Unauthorized access');
        window.location.href = 'index.html';
        return null;
    }
    return user;
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
