// ========== RESERVAS.JS ==========

const API_BASE_URL = 'http://localhost:8080/api';
let currentStep = 1;
let reservaData = {
    dni: '',
    usuario: null,
    cancha: null,
    fecha: '',
    hora: '',
    duracion: 1,
    montoTotal: 0
};
let canchasDisponibles = [];

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        duration: 1000,
        once: true
    });
    
    initNavbarScroll();
    initDatePicker();
    loadCanchas();
    initDNIAutoComplete();
    
    // Obtener parámetro de URL (cancha preseleccionada)
    const urlParams = new URLSearchParams(window.location.search);
    const canchaId = urlParams.get('cancha');
    if (canchaId) {
        setTimeout(() => {
            document.getElementById('cancha-reserva').value = canchaId;
            actualizarDetalleCancha();
        }, 1000);
    }
});

// Navbar scroll
function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Cargar canchas
async function loadCanchas() {
    mostrarLoading(true);
    try {
        const response = await fetch(`${API_BASE_URL}/canchas/disponibles`);
        canchasDisponibles = await response.json();
        
        const select = document.getElementById('cancha-reserva');
        select.innerHTML = '<option value="">Selecciona una cancha</option>' +
            canchasDisponibles.map(c => `<option value="${c.id}">${c.nombre} - S/. ${c.precioHora}/hora</option>`).join('');
    } catch (error) {
        console.error('Error loading canchas:', error);
        // Datos de respaldo
        canchasDisponibles = getBackupCanchas();
        const select = document.getElementById('cancha-reserva');
        select.innerHTML = '<option value="">Selecciona una cancha</option>' +
            canchasDisponibles.map(c => `<option value="${c.id}">${c.nombre} - S/. ${c.precioHora}/hora</option>`).join('');
    } finally {
        mostrarLoading(false);
    }
}

// Datos de respaldo
function getBackupCanchas() {
    return [
        { id: 1, nombre: 'Fútbol 7 Profesional', tipo: 'Fútbol', descripcion: 'Cancha de césped sintético de última generación', precioHora: 120 },
        { id: 2, nombre: 'Vóley Playero', tipo: 'Vóley', descripcion: 'Arena fina importada, red oficial', precioHora: 80 },
        { id: 3, nombre: 'Tenis de Competencia', tipo: 'Tenis', descripcion: 'Superficie dura profesional', precioHora: 90 },
        { id: 4, nombre: 'Básquet 3x3', tipo: 'Básquet', descripcion: 'Tableros regulables, piso de parquet', precioHora: 70 }
    ];
}

// Inicializar datepicker
function initDatePicker() {
    flatpickr("#fecha-reserva", {
        locale: "es",
        minDate: "today",
        maxDate: new Date().fp_incr(30),
        dateFormat: "Y-m-d",
        disable: [
            function(date) {
                // Deshabilitar domingos opcional
                // return date.getDay() === 0;
            }
        ],
        onChange: function(selectedDates, dateStr) {
            reservaData.fecha = dateStr;
            actualizarResumen();
        }
    });
}

// Auto-completar DNI con API RENIEC
function initDNIAutoComplete() {
    const dniInput = document.getElementById('dni-reserva');
    let timeout;
    
    dniInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        if (e.target.value.length === 8) {
            timeout = setTimeout(() => consultarDNIReserva(e.target.value), 500);
        }
    });
}

async function consultarDNIReserva(dni) {
    mostrarLoading(true);
    try {
        const response = await fetch(`${API_BASE_URL}/reniec/dni/${dni}`);
        if (response.ok) {
            const data = await response.json();
            reservaData.dni = dni;
            reservaData.usuario = {
                nombres: data.nombres,
                apellidos: `${data.apellidoPaterno} ${data.apellidoMaterno || ''}`,
                dni: dni
            };
            
            const preview = document.getElementById('datos-cliente-reserva');
            preview.innerHTML = `
                <div style="background: rgba(0,255,255,0.1); border-radius: 10px; padding: 10px;">
                    <p><i class="fas fa-user"></i> <strong>${reservaData.usuario.nombres} ${reservaData.usuario.apellidos}</strong></p>
                    <p><i class="fas fa-id-card"></i> DNI: ${dni}</p>
                    <p><i class="fas fa-check-circle" style="color: #00ff88;"></i> Datos verificados</p>
                </div>
            `;
            mostrarNotificacion('DNI válido, puedes continuar', 'success');
        } else {
            mostrarNotificacion('DNI no encontrado', 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al validar DNI', 'error');
    } finally {
        mostrarLoading(false);
    }
}

// Actualizar detalle de cancha
function actualizarDetalleCancha() {
    const canchaId = document.getElementById('cancha-reserva').value;
    const cancha = canchasDisponibles.find(c => c.id == canchaId);
    
    if (cancha) {
        reservaData.cancha = cancha;
        const detalle = document.getElementById('cancha-detalle');
        detalle.innerHTML = `
            <div style="background: rgba(0,255,255,0.1); border-radius: 10px; padding: 10px;">
                <p><i class="fas fa-futbol"></i> <strong>${cancha.nombre}</strong></p>
                <p><i class="fas fa-tag"></i> Precio: S/. ${cancha.precioHora}/hora</p>
                <p><i class="fas fa-align-left"></i> ${cancha.descripcion}</p>
            </div>
        `;
        actualizarResumen();
    }
}

// Actualizar resumen
function actualizarResumen() {
    const cancha = reservaData.cancha;
    const hora = document.getElementById('hora-reserva').value;
    const duracion = parseInt(document.getElementById('duracion-reserva').value);
    
    reservaData.hora = hora;
    reservaData.duracion = duracion;
    
    if (cancha && hora) {
        reservaData.montoTotal = cancha.precioHora * duracion;
        
        const resumen = document.getElementById('resumen-reserva');
        resumen.innerHTML = `
            <div class="resumen-item">
                <span><i class="fas fa-user"></i> Cliente</span>
                <span><strong>${reservaData.usuario?.nombres || '---'} ${reservaData.usuario?.apellidos || ''}</strong></span>
            </div>
            <div class="resumen-item">
                <span><i class="fas fa-futbol"></i> Cancha</span>
                <span><strong>${cancha.nombre}</strong></span>
            </div>
            <div class="resumen-item">
                <span><i class="fas fa-calendar"></i> Fecha</span>
                <span><strong>${reservaData.fecha || '---'}</strong></span>
            </div>
            <div class="resumen-item">
                <span><i class="fas fa-clock"></i> Hora</span>
                <span><strong>${hora} hrs</strong></span>
            </div>
            <div class="resumen-item">
                <span><i class="fas fa-hourglass-half"></i> Duración</span>
                <span><strong>${duracion} hora(s)</strong></span>
            </div>
            <div class="resumen-total">
                <span>Total a pagar</span>
                <span>S/. ${reservaData.montoTotal.toFixed(2)}</span>
            </div>
        `;
    }
}

// Cambiar de paso
function nextStep(step) {
    // Validar paso actual
    if (step === 1 && (!reservaData.dni || !reservaData.usuario)) {
        mostrarNotificacion('Por favor, ingresa un DNI válido', 'error');
        return;
    }
    
    if (step === 2 && !reservaData.cancha) {
        mostrarNotificacion('Por favor, selecciona una cancha', 'error');
        return;
    }
    
    if (step === 3 && (!reservaData.fecha || !reservaData.hora)) {
        mostrarNotificacion('Por favor, selecciona fecha y hora', 'error');
        return;
    }
    
    // Ocultar paso actual
    document.getElementById(`step-${step}`).classList.remove('active');
    // Mostrar siguiente paso
    document.getElementById(`step-${step + 1}`).classList.add('active');
    currentStep = step + 1;
    
    // Actualizar resumen en paso 4
    if (currentStep === 4) {
        actualizarResumen();
    }
}

function prevStep(step) {
    document.getElementById(`step-${step}`).classList.remove('active');
    document.getElementById(`step-${step - 1}`).classList.add('active');
    currentStep = step - 1;
}

// Enviar reserva
document.getElementById('reserva-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const terminos = document.getElementById('terminos').checked;
    if (!terminos) {
        mostrarNotificacion('Debes aceptar los términos y condiciones', 'error');
        return;
    }

    mostrarLoading(true);

    const reservaPayload = {
        dni: reservaData.dni,
        canchaId: reservaData.cancha.id,
        fecha: reservaData.fecha,
        hora: reservaData.hora,
        horas: reservaData.duracion
    };

    try {
        // Intentar enviar a la API
        let response;
        try {
            response = await fetch(`${API_BASE_URL}/reservas`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reservaPayload)
            });
        } catch (apiError) {
            console.log('API no disponible, guardando localmente');
            response = null;
        }

        // Guardar en localStorage SIEMPRE (para que funcione sin API)
        const todasLasReservas = JSON.parse(localStorage.getItem('todasLasReservas') || '[]');
        const nuevaReserva = {
            id: 'RES-' + Date.now().toString().slice(-6),
            cliente: reservaData.usuario?.nombres + ' ' + (reservaData.usuario?.apellidos || ''),
            cancha: reservaData.cancha?.nombre || 'Cancha',
            fecha: reservaData.fecha,
            hora: reservaData.hora,
            duracion: reservaData.duracion,
            monto: reservaData.montoTotal,
            estado: 'pendiente',
            fechaCreacion: new Date().toISOString()
        };

        todasLasReservas.push(nuevaReserva);
        localStorage.setItem('todasLasReservas', JSON.stringify(todasLasReservas));

        // También guardar en misReservas para perfil
        const misReservas = JSON.parse(localStorage.getItem('misReservas') || '[]');
        misReservas.push(nuevaReserva);
        localStorage.setItem('misReservas', JSON.stringify(misReservas));

        // Actualizar contador de admin
        localStorage.setItem('adminReservasHoy', todasLasReservas.length);

        if (response && response.ok) {
            const data = await response.json();
            mostrarNotificacion('¡Reserva creada exitosamente!', 'success');
            setTimeout(() => {
                window.location.href = `/pago.html?id=${data.reservaId || nuevaReserva.id}&monto=${reservaData.montoTotal}`;
            }, 1500);
        } else {
            mostrarNotificacion('¡Reserva creada exitosamente! (modo local)', 'success');
            setTimeout(() => {
                window.location.href = `/pago.html?id=${nuevaReserva.id}&monto=${reservaData.montoTotal}`;
            }, 1500);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error de conexión, pero la reserva se guardó localmente', 'error');
    } finally {
        mostrarLoading(false);
    }
});

// Event listeners
document.getElementById('cancha-reserva').addEventListener('change', actualizarDetalleCancha);
document.getElementById('hora-reserva').addEventListener('change', actualizarResumen);
document.getElementById('duracion-reserva').addEventListener('change', actualizarResumen);

// Notificaciones
function mostrarNotificacion(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${tipo}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${mensaje}</span>
        </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function mostrarLoading(mostrar) {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = mostrar ? 'flex' : 'none';
}

// Estilos notificaciones
const styleNotif = document.createElement('style');
styleNotif.textContent = `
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
document.head.appendChild(styleNotif);