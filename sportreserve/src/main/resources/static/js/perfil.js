// ========== PERFIL.JS ==========

let usuarioActual = {
    nombres: 'Juan Carlos',
    apellidos: 'Delgado Perez',
    dni: '12345678',
    telefono: '987654321',
    email: 'juan@delgado.com',
    fechaRegistro: '15/04/2026'
};

let misReservas = [];

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    initNavbarScroll();
    initTabs();
    cargarDatosUsuario();
    cargarMisReservas();
    initAvatar();
    
    document.getElementById('form-datos').addEventListener('submit', guardarDatos);
    document.getElementById('form-password').addEventListener('submit', cambiarPassword);
    
    // Cargar foto de perfil guardada
    const fotoGuardada = localStorage.getItem('fotoPerfil');
    if (fotoGuardada) {
        document.getElementById('avatarIniciales').style.backgroundImage = `url(${fotoGuardada})`;
        document.getElementById('avatarIniciales').style.backgroundSize = 'cover';
        document.getElementById('avatarIniciales').textContent = '';
    }
});

function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
}

function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabId = tab.getAttribute('data-tab');
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            document.getElementById(`tab-${tabId}`).classList.add('active');
        });
    });
}

function initAvatar() {
    const inputFoto = document.getElementById('foto-input');
    inputFoto.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const avatar = document.getElementById('avatarIniciales');
                avatar.style.backgroundImage = `url(${event.target.result})`;
                avatar.style.backgroundSize = 'cover';
                avatar.textContent = '';
                localStorage.setItem('fotoPerfil', event.target.result);
                mostrarNotificacion('Foto actualizada', 'success');
            };
            reader.readAsDataURL(file);
        }
    });
}

function cargarDatosUsuario() {
    // Cargar desde localStorage si existe
    const guardado = localStorage.getItem('usuarioDatos');
    if (guardado) {
        usuarioActual = JSON.parse(guardado);
    }
    
    document.getElementById('perfil-nombre').textContent = `${usuarioActual.nombres} ${usuarioActual.apellidos}`;
    document.getElementById('perfil-email').textContent = usuarioActual.email;
    document.getElementById('miembro-desde').textContent = usuarioActual.fechaRegistro;
    
    // Iniciales para avatar
    const iniciales = usuarioActual.nombres.charAt(0) + usuarioActual.apellidos.charAt(0);
    document.getElementById('avatarIniciales').textContent = iniciales;
    
    // Llenar formulario
    document.getElementById('nombres').value = usuarioActual.nombres;
    document.getElementById('apellidos').value = usuarioActual.apellidos;
    document.getElementById('dni').value = usuarioActual.dni;
    document.getElementById('telefono').value = usuarioActual.telefono;
    document.getElementById('email-perfil').value = usuarioActual.email;
}

function cargarMisReservas() {
    // Cargar reservas de localStorage
    const reservasGuardadas = localStorage.getItem('misReservas');
    if (reservasGuardadas) {
        misReservas = JSON.parse(reservasGuardadas);
    } else {
        // Datos demo
        misReservas = [
            { id: 'RES-001', cancha: 'Fútbol 7', fecha: '15/04/2026', hora: '15:00', estado: 'confirmada', monto: 120 },
            { id: 'RES-002', cancha: 'Tenis', fecha: '20/04/2026', hora: '10:00', estado: 'pendiente', monto: 90 }
        ];
    }
    
    // Actualizar estadísticas
    document.getElementById('total-reservas').textContent = misReservas.length;
    const puntos = misReservas.length * 10;
    document.getElementById('puntos-acumulados').textContent = puntos;
    
    // Renderizar tabla
    const tbody = document.getElementById('mis-reservas-tbody');
    tbody.innerHTML = misReservas.map(r => `
        <tr>
            <td>${r.id}</td><td>${r.cancha}</td><td>${r.fecha}</td>
            <td>${r.hora}</td><td><span class="status-badge status-${r.estado}">${r.estado}</span></td>
            <td>S/. ${r.monto}</td>
            <td>${r.estado === 'pendiente' ? '<button class="btn-cancelar" onclick="cancelarReserva(\'' + r.id + '\')">Cancelar</button>' : '---'}</td>
        </tr>
    `).join('');
}

function guardarDatos(e) {
    e.preventDefault();
    
    usuarioActual.nombres = document.getElementById('nombres').value;
    usuarioActual.apellidos = document.getElementById('apellidos').value;
    usuarioActual.telefono = document.getElementById('telefono').value;
    usuarioActual.email = document.getElementById('email-perfil').value;
    
    localStorage.setItem('usuarioDatos', JSON.stringify(usuarioActual));
    
    document.getElementById('perfil-nombre').textContent = `${usuarioActual.nombres} ${usuarioActual.apellidos}`;
    document.getElementById('perfil-email').textContent = usuarioActual.email;
    
    mostrarNotificacion('Datos actualizados correctamente', 'success');
}

function cambiarPassword(e) {
    e.preventDefault();
    
    const actual = document.getElementById('pass-actual').value;
    const nueva = document.getElementById('pass-nueva').value;
    const confirm = document.getElementById('pass-confirm').value;
    
    if (!actual || !nueva || !confirm) {
        mostrarNotificacion('Completa todos los campos', 'error');
        return;
    }
    
    if (nueva !== confirm) {
        mostrarNotificacion('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (nueva.length < 6) {
        mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    mostrarNotificacion('Contraseña actualizada correctamente', 'success');
    document.getElementById('form-password').reset();
}

function cancelarReserva(id) {
    if (confirm('¿Estás seguro de cancelar esta reserva?')) {
        misReservas = misReservas.filter(r => r.id !== id);
        localStorage.setItem('misReservas', JSON.stringify(misReservas));
        cargarMisReservas();
        mostrarNotificacion('Reserva cancelada', 'success');
    }
}

function mostrarNotificacion(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${tipo}`;
    toast.innerHTML = `<div class="toast-content"><i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${mensaje}</span></div>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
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