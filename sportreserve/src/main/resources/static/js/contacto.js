// ========== CONTACTO.JS ==========

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    initNavbarScroll();
    
    document.getElementById('contacto-form').addEventListener('submit', enviarContacto);
});

function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
}

function enviarContacto(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('contact-nombre').value;
    const email = document.getElementById('contact-email').value;
    const telefono = document.getElementById('contact-telefono').value;
    const asunto = document.getElementById('contact-asunto').value;
    const mensaje = document.getElementById('contact-mensaje').value;
    
    if (!nombre || !email || !asunto || !mensaje) {
        mostrarNotificacion('Completa todos los campos requeridos', 'error');
        return;
    }
    
    if (!email.includes('@')) {
        mostrarNotificacion('Email inválido', 'error');
        return;
    }
    
    // Simular envío
    mostrarLoading(true);
    
    setTimeout(() => {
        mostrarLoading(false);
        mostrarNotificacion('Mensaje enviado correctamente. Te contactaremos pronto.', 'success');
        document.getElementById('contacto-form').reset();
    }, 1500);
}

function mostrarNotificacion(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${tipo}`;
    toast.innerHTML = `<div class="toast-content"><i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${mensaje}</span></div>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function mostrarLoading(mostrar) {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = mostrar ? 'flex' : 'none';
}

const style = document.createElement('style');
style.textContent = `
    .toast-notification {
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
    }
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    .toast-content {
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(10px);
        border-radius: 15px;
        padding: 12px 20px;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .toast-notification.success .toast-content {
        border: 1px solid #00ff88;
        color: #00ff88;
    }
    .toast-notification.error .toast-content {
        border: 1px solid #ff4444;
        color: #ff4444;
    }
`;
document.head.appendChild(style);