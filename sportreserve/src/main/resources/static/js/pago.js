// ========== PAGO.JS ==========

let reservaData = {};
let metodoSeleccionado = null;

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    initNavbarScroll();
    cargarResumenPago();
    initMetodosPago();
    
    document.getElementById('btn-pagar').addEventListener('click', procesarPago);
});

function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
}

function cargarResumenPago() {
    const urlParams = new URLSearchParams(window.location.search);
    const reservaId = urlParams.get('id');
    const monto = urlParams.get('monto');
    
    if (reservaId && monto) {
        reservaData = {
            id: reservaId,
            monto: parseFloat(monto),
            fecha: new Date().toLocaleDateString()
        };
    } else {
        // Datos de demo
        reservaData = {
            id: 'RES-001',
            cancha: 'Fútbol 7',
            fecha: '15/04/2026',
            hora: '15:00',
            duracion: 2,
            monto: 240
        };
    }
    
    const resumenDiv = document.getElementById('resumen-pago');
    resumenDiv.innerHTML = `
        <div class="resumen-item"><span>Cancha</span><span>${reservaData.cancha || 'Por confirmar'}</span></div>
        <div class="resumen-item"><span>Fecha</span><span>${reservaData.fecha || '---'}</span></div>
        <div class="resumen-item"><span>Hora</span><span>${reservaData.hora || '---'}</span></div>
        <div class="resumen-item"><span>Duración</span><span>${reservaData.duracion || 1} hora(s)</span></div>
        <div class="resumen-item total"><span>Total</span><span>S/. ${(reservaData.monto || 0).toFixed(2)}</span></div>
    `;
    
    document.getElementById('monto-pagar').textContent = (reservaData.monto || 0).toFixed(2);
}

function initMetodosPago() {
    const metodos = document.querySelectorAll('.metodo-pago');
    metodos.forEach(metodo => {
        const header = metodo.querySelector('.metodo-header');
        const body = metodo.querySelector('.metodo-body');
        
        header.addEventListener('click', () => {
            // Cerrar otros
            document.querySelectorAll('.metodo-body').forEach(b => b.style.display = 'none');
            // Abrir este
            body.style.display = 'block';
            metodoSeleccionado = metodo.getAttribute('data-metodo');
        });
    });
}

function copiarAlPortapapeles(texto) {
    navigator.clipboard.writeText(texto);
    mostrarNotificacion('Número copiado', 'success');
}

function procesarPago() {
    if (!metodoSeleccionado) {
        mostrarNotificacion('Selecciona un método de pago', 'error');
        return;
    }
    
    mostrarLoading(true);
    
    // Simular procesamiento de pago
    setTimeout(() => {
        mostrarLoading(false);
        
        if (metodoSeleccionado === 'tarjeta') {
            const cardNumber = document.getElementById('card-number')?.value;
            const cardExpiry = document.getElementById('card-expiry')?.value;
            const cardCvv = document.getElementById('card-cvv')?.value;
            
            if (!cardNumber || !cardExpiry || !cardCvv) {
                mostrarNotificacion('Completa los datos de la tarjeta', 'error');
                return;
            }
        }
        
        // Éxito
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();
        
        // Guardar en localStorage
        const misReservas = JSON.parse(localStorage.getItem('misReservas') || '[]');
        misReservas.push({
            ...reservaData,
            id: 'RES-' + Date.now(),
            metodo: metodoSeleccionado,
            fechaPago: new Date().toISOString()
        });
        localStorage.setItem('misReservas', JSON.stringify(misReservas));
        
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

// Estilos notificaciones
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
        border: 1px solid var(--primary);
        border-radius: 15px;
        padding: 12px 20px;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .toast-notification.success .toast-content {
        border-color: #00ff88;
        color: #00ff88;
    }
    .toast-notification.error .toast-content {
        border-color: #ff4444;
        color: #ff4444;
    }
`;
document.head.appendChild(style);