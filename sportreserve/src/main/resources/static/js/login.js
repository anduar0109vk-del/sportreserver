// ========== LOGIN.JS CORREGIDO ==========
document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = 'none';

    if (typeof AOS !== 'undefined') AOS.init({ duration: 1000, once: true });

    initTabs();

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });
}

function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const activeTab = document.querySelector('.tab-btn.active');
    const tipo = activeTab?.getAttribute('data-tab') || 'cliente';

    if (!email || !password) {
        mostrarNotificacionLogin('Completa todos los campos', 'error');
        return;
    }

    mostrarLoadingLogin(true);

    setTimeout(() => {
        mostrarLoadingLogin(false);

        // Verificar admin hardcodeado
        if (tipo === 'admin' && email === 'admin@sportreserve.com' && password === 'Admin123') {
            localStorage.setItem('userEmail', email);
            localStorage.setItem('userType', 'admin');
            localStorage.setItem('userName', 'Administrador');
            mostrarNotificacionLogin('Bienvenido Administrador', 'success');
            setTimeout(() => { window.location.href = '/admin.html'; }, 1000);
            return;
        }

        // Verificar contra localStorage (usuarios registrados)
        const usuarios = JSON.parse(localStorage.getItem('usuariosRegistrados') || '[]');
        const usuario = usuarios.find(u => u.email === email);

        if (usuario) {
            localStorage.setItem('userEmail', email);
            localStorage.setItem('userType', 'cliente');
            localStorage.setItem('userName', usuario.nombre);
            localStorage.setItem('userDni', usuario.dni);
            mostrarNotificacionLogin('Ingreso exitoso', 'success');
            setTimeout(() => { window.location.href = '/'; }, 1000);
            return;
        }

        // Cliente demo de la base de datos
        if (tipo === 'cliente' && email === 'juan@delgado.com' && password === 'Cliente123') {
            localStorage.setItem('userEmail', email);
            localStorage.setItem('userType', 'cliente');
            localStorage.setItem('userName', 'Juan Carlos Delgado Perez');
            localStorage.setItem('userDni', '12345678');
            mostrarNotificacionLogin('Ingreso exitoso', 'success');
            setTimeout(() => { window.location.href = '/'; }, 1000);
            return;
        }

        // Si no se encuentra
        mostrarNotificacionLogin('Credenciales incorrectas. Regístrate primero.', 'error');
    }, 1000);
}

function mostrarNotificacionLogin(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; top: 20px; right: 20px; z-index: 9999;
        animation: slideInLogin 0.3s ease-out;
        background: rgba(0,0,0,0.9); backdrop-filter: blur(10px);
        border: 1px solid ${tipo === 'success' ? '#00ff88' : '#ff4444'};
        border-radius: 15px; padding: 12px 20px; display: flex; align-items: center; gap: 10px;
        color: ${tipo === 'success' ? '#00ff88' : '#ff4444'};
    `;
    toast.innerHTML = `<i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${mensaje}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function mostrarLoadingLogin(mostrar) {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = mostrar ? 'flex' : 'none';
}

const loginStyle = document.createElement('style');
loginStyle.textContent = `@keyframes slideInLogin { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
document.head.appendChild(loginStyle);