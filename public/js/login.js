
const form = document.getElementById('loginForm');
const errorEl = document.getElementById('error');
const btn = document.getElementById('loginBtn');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    errorEl.textContent = '';
    btn.disabled = true;

    try {
        const res = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: form.email.value.trim(),
                password: form.password.value,
            }),
        });
const data = await res.json();

if (!res.ok) {
    throw new Error(data.message || 'Login failed');
}

localStorage.setItem('user', JSON.stringify(data.user));

location.href = './chat.html';

    } catch (err) {
        errorEl.textContent = err.message;
    } finally {
        btn.disabled = false;
    }
});
