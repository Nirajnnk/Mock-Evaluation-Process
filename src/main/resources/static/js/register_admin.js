document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerAdminForm');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const adminSecret = document.getElementById('adminSecret').value; // In a real app, handle this securely

            const messageDiv = document.getElementById('message');
            messageDiv.textContent = 'Registering...';
            messageDiv.style.color = '#3498db';

            try {
                // We'll send the secret as a header or just payload for this simple mock
                const response = await Api.post('/users/register-admin', {
                    name,
                    email,
                    password,
                    role: 'ADMIN' // Explicitly asking for ADMIN, server should verify secret if implemented
                });

                messageDiv.textContent = 'Registration successful! Redirecting to login...';
                messageDiv.style.color = '#2ecc71';

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } catch (error) {
                messageDiv.textContent = 'Registration failed: ' + error.message;
                messageDiv.style.color = '#e74c3c';
            }
        });
    }
});
