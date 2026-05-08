// ========== ADMIN.JS ==========

const API_BASE_URL = 'http://localhost:8080/api';
let reservasChart, ingresosChart;

// ========== ADMIN.JS CORREGIDO ==========
document.addEventListener('DOMContentLoaded', () => {
    // OCULTAR LOADER INMEDIATAMENTE
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = 'none';

    if (typeof AOS !== 'undefined') AOS.init({ duration: 1000, once: true });

    initSidebar();
    initNavigation();
    cargarDashboard();
    cargarReservas();
    cargarCanchasAdmin();
    cargarUsuariosAdmin();
});

function initSidebar() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('adminSidebar');
    const main = document.querySelector('.admin-main');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            main.classList.toggle('expanded');
        });
    }

    // En móvil
    if (window.innerWidth <= 768) {
        sidebar.classList.add('mobile-closed');
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }
}

function initNavigation() {
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    const pages = document.querySelectorAll('.page-content');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            pages.forEach(p => {
                p.classList.remove('active');
                p.style.display = 'none';
            });

            const targetPage = document.getElementById(`page-${page}`);
            if (targetPage) {
                targetPage.classList.add('active');
                targetPage.style.display = 'block';
            }
        });
    });

    // Mostrar dashboard por defecto
    const dashboard = document.getElementById('page-dashboard');
    if (dashboard) {
        dashboard.classList.add('active');
        dashboard.style.display = 'block';
    }
}

function cargarDashboard() {
    document.getElementById('reservas-hoy').textContent = localStorage.getItem('adminReservasHoy') || '0';
    document.getElementById('usuarios-totales').textContent = localStorage.getItem('adminUsuarios') || '0';
    document.getElementById('ingresos-mes').textContent = 'S/. ' + (localStorage.getItem('adminIngresos') || '0');
    document.getElementById('canchas-activas').textContent = localStorage.getItem('adminCanchas') || '0';

    // Cargar gráficos si Chart.js está disponible
    setTimeout(() => {
        if (typeof Chart !== 'undefined') {
            const ctxReservas = document.getElementById('reservasChart')?.getContext('2d');
            const ctxIngresos = document.getElementById('ingresosChart')?.getContext('2d');

            if (ctxReservas && !window.reservasChartInstance) {
                window.reservasChartInstance = new Chart(ctxReservas, {
                    type: 'line',
                    data: {
                        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                        datasets: [{
                            label: 'Reservas',
                            data: [45, 52, 48, 60, 75, 82],
                            borderColor: '#00ffff',
                            backgroundColor: 'rgba(0, 255, 255, 0.1)',
                            tension: 0.4,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: { y: { ticks: { color: '#fff' } }, x: { ticks: { color: '#fff' } } },
                        plugins: { legend: { labels: { color: '#fff' } } }
                    }
                });
            }

            if (ctxIngresos && !window.ingresosChartInstance) {
                window.ingresosChartInstance = new Chart(ctxIngresos, {
                    type: 'bar',
                    data: {
                        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                        datasets: [{
                            label: 'Ingresos (S/.)',
                            data: [5400, 6240, 5760, 7200, 9000, 9840],
                            backgroundColor: 'rgba(0, 255, 255, 0.5)',
                            borderRadius: 10
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: { y: { ticks: { color: '#fff' } }, x: { ticks: { color: '#fff' } } },
                        plugins: { legend: { labels: { color: '#fff' } } }
                    }
                });
            }
        }
    }, 500);

    // Cargar tabla de reservas recientes
    const tbody = document.getElementById('recent-reservas-tbody');
    if (tbody) {
        const reservasGuardadas = JSON.parse(localStorage.getItem('todasLasReservas') || '[]');
        if (reservasGuardadas.length > 0) {
            tbody.innerHTML = reservasGuardadas.slice(0, 5).map(r => `
                <tr>
                    <td>${r.id || '---'}</td>
                    <td>${r.cliente || '---'}</td>
                    <td>${r.cancha || '---'}</td>
                    <td>${r.fecha || '---'}</td>
                    <td><span class="status-badge status-${r.estado || 'pendiente'}">${r.estado || 'pendiente'}</span></td>
                    <td>S/. ${r.monto || '0'}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay reservas aún. Crea una desde la página de reservas.</td></tr>';
        }
    }
}

function cargarReservas() {
    const tbody = document.getElementById('reservas-tbody');
    if (!tbody) return;

    const reservasGuardadas = JSON.parse(localStorage.getItem('todasLasReservas') || '[]');

    if (reservasGuardadas.length > 0) {
        tbody.innerHTML = reservasGuardadas.map(r => `
            <tr>
                <td>${r.id || '---'}</td>
                <td>${r.cliente || '---'}</td>
                <td>${r.cancha || '---'}</td>
                <td>${r.fecha || '---'}</td>
                <td>${r.hora || '---'}</td>
                <td><span class="status-badge status-${r.estado || 'pendiente'}">${r.estado || 'pendiente'}</span></td>
                <td>
                    <button class="btn-action" onclick="confirmarReservaAdmin('${r.id}')"><i class="fas fa-check"></i></button>
                    <button class="btn-action" onclick="cancelarReservaAdmin('${r.id}')"><i class="fas fa-times"></i></button>
                </td>
            </tr>
        `).join('');
    } else {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No hay reservas aún. Ve a la página de reservas para crear una.</td></tr>';
    }
}

function cargarCanchasAdmin() {
    const container = document.getElementById('canchas-admin-grid');
    if (!container) return;

    let canchas = JSON.parse(localStorage.getItem('canchasAdmin') || 'null');

    if (!canchas || canchas.length === 0) {
        canchas = [
            { id: 1, nombre: 'Fútbol 7 Profesional', tipo: 'Fútbol', precio: 120, imagen: '/images/canchas/futbol7.jpg' },
            { id: 2, nombre: 'Vóley Playero', tipo: 'Vóley', precio: 80, imagen: '/images/canchas/voley.jpg' },
            { id: 3, nombre: 'Tenis de Competencia', tipo: 'Tenis', precio: 90, imagen: '/images/canchas/tenis.jpg' },
            { id: 4, nombre: 'Básquet 3x3', tipo: 'Básquet', precio: 70, imagen: '/images/canchas/basquet.jpg' },
            { id: 5, nombre: 'Paddle Premium', tipo: 'Paddle', precio: 100, imagen: '/images/canchas/paddle.jpg' },
            { id: 6, nombre: 'Fútbol Sala', tipo: 'Fútbol', precio: 110, imagen: '/images/canchas/futsal.jpg' }
        ];
        localStorage.setItem('canchasAdmin', JSON.stringify(canchas));
    }

    container.innerHTML = canchas.map(c => `
        <div class="cancha-admin-card">
            <img src="${c.imagen || '/images/default-cancha.jpg'}" alt="${c.nombre}" 
                 onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect fill=%22%23141e3a%22 width=%22300%22 height=%22150%22/><text fill=%22%2300ffff%22 x=%22150%22 y=%2280%22 text-anchor=%22middle%22 font-size=%2240%22>⚽</text></svg>'">
            <div class="cancha-admin-info">
                <h4>${c.nombre}</h4>
                <p>Tipo: ${c.tipo}</p>
                <p style="color: var(--primary);">Precio: S/. ${c.precio}/h</p>
            </div>
            <div class="cancha-admin-actions">
                <button class="btn-primary-glow" style="flex:1; padding: 8px; font-size: 0.85rem;" onclick="editarCanchaAdmin(${c.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-secondary-glow" style="flex:1; padding: 8px; font-size: 0.85rem;" onclick="eliminarCanchaAdmin(${c.id})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        </div>
    `).join('');

    // Actualizar contador
    document.getElementById('canchas-activas').textContent = canchas.length;
    localStorage.setItem('adminCanchas', canchas.length);
}

function cargarUsuariosAdmin() {
    const tbody = document.getElementById('usuarios-tbody');
    if (!tbody) return;

    const usuarios = JSON.parse(localStorage.getItem('usuariosRegistrados') || '[]');

    if (usuarios.length > 0) {
        tbody.innerHTML = usuarios.map(u => `
            <tr>
                <td>${u.id || '---'}</td>
                <td>${u.dni || '---'}</td>
                <td>${u.nombre || '---'}</td>
                <td>${u.email || '---'}</td>
                <td>${u.rol || 'CLIENTE'}</td>
                <td><button class="btn-action"><i class="fas fa-edit"></i></button></td>
            </tr>
        `).join('');
        document.getElementById('usuarios-totales').textContent = usuarios.length;
        localStorage.setItem('adminUsuarios', usuarios.length);
    } else {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay usuarios registrados aún.</td></tr>';
    }
}

// Funciones CRUD
function abrirModalCancha() {
    document.getElementById('cancha-nombre').value = '';
    document.getElementById('cancha-tipo').value = 'Fútbol';
    document.getElementById('cancha-descripcion').value = '';
    document.getElementById('cancha-precio').value = '';
    document.getElementById('cancha-imagen').value = '';
    document.getElementById('cancha-form').dataset.editingId = '';

    const modal = new bootstrap.Modal(document.getElementById('canchaModal'));
    modal.show();
}

function guardarCancha() {
    const nombre = document.getElementById('cancha-nombre').value;
    const tipo = document.getElementById('cancha-tipo').value;
    const descripcion = document.getElementById('cancha-descripcion').value;
    const precio = parseFloat(document.getElementById('cancha-precio').value);
    const imagen = document.getElementById('cancha-imagen').value;

    if (!nombre || !tipo || !precio) {
        mostrarNotificacionAdmin('Completa todos los campos requeridos', 'error');
        return;
    }

    let canchas = JSON.parse(localStorage.getItem('canchasAdmin') || '[]');
    const editingId = document.getElementById('cancha-form').dataset.editingId;

    if (editingId) {
        // Editar existente
        const index = canchas.findIndex(c => c.id == editingId);
        if (index >= 0) {
            canchas[index] = { ...canchas[index], nombre, tipo, descripcion, precio, imagen };
        }
    } else {
        // Nueva cancha
        const newId = canchas.length > 0 ? Math.max(...canchas.map(c => c.id)) + 1 : 1;
        canchas.push({ id: newId, nombre, tipo, descripcion, precio, imagen });
    }

    localStorage.setItem('canchasAdmin', JSON.stringify(canchas));

    const modal = bootstrap.Modal.getInstance(document.getElementById('canchaModal'));
    if (modal) modal.hide();

    cargarCanchasAdmin();
    mostrarNotificacionAdmin('Cancha guardada correctamente', 'success');
}

function editarCanchaAdmin(id) {
    const canchas = JSON.parse(localStorage.getItem('canchasAdmin') || '[]');
    const cancha = canchas.find(c => c.id == id);
    if (!cancha) return;

    document.getElementById('cancha-nombre').value = cancha.nombre;
    document.getElementById('cancha-tipo').value = cancha.tipo;
    document.getElementById('cancha-descripcion').value = cancha.descripcion || '';
    document.getElementById('cancha-precio').value = cancha.precio;
    document.getElementById('cancha-imagen').value = cancha.imagen || '';
    document.getElementById('cancha-form').dataset.editingId = id;

    document.querySelector('#canchaModal .modal-title').innerHTML = '<i class="fas fa-edit"></i> Editar Cancha';

    const modal = new bootstrap.Modal(document.getElementById('canchaModal'));
    modal.show();
}

function eliminarCanchaAdmin(id) {
    if (!confirm('¿Estás seguro de eliminar esta cancha?')) return;

    let canchas = JSON.parse(localStorage.getItem('canchasAdmin') || '[]');
    canchas = canchas.filter(c => c.id != id);
    localStorage.setItem('canchasAdmin', JSON.stringify(canchas));

    cargarCanchasAdmin();
    mostrarNotificacionAdmin('Cancha eliminada', 'success');
}

function confirmarReservaAdmin(id) {
    mostrarNotificacionAdmin(`Reserva ${id} confirmada`, 'success');
}

function cancelarReservaAdmin(id) {
    if (!confirm('¿Cancelar esta reserva?')) return;

    let reservas = JSON.parse(localStorage.getItem('todasLasReservas') || '[]');
    reservas = reservas.filter(r => r.id != id);
    localStorage.setItem('todasLasReservas', JSON.stringify(reservas));

    cargarReservas();
    cargarDashboard();
    mostrarNotificacionAdmin(`Reserva ${id} cancelada`, 'success');
}

function generarReporte() {
    const tipo = document.getElementById('reporte-tipo').value;
    mostrarNotificacionAdmin(`Reporte ${tipo} generado. Revisa la consola.`, 'success');
    console.log('Reporte generado:', tipo);
}

function mostrarNotificacionAdmin(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; top: 100px; right: 20px; z-index: 9999;
        animation: slideInAdmin 0.3s ease-out;
        background: rgba(0,0,0,0.9); backdrop-filter: blur(10px);
        border: 1px solid ${tipo === 'success' ? '#00ff88' : '#ff4444'};
        border-radius: 15px; padding: 12px 20px; display: flex; align-items: center; gap: 10px;
        color: ${tipo === 'success' ? '#00ff88' : '#ff4444'};
    `;
    toast.innerHTML = `<i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${mensaje}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Estilos para animación
const adminStyle = document.createElement('style');
adminStyle.textContent = `
    @keyframes slideInAdmin {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    .page-content { display: none !important; }
    .page-content.active { display: block !important; animation: fadeInAdmin 0.3s ease; }
    @keyframes fadeInAdmin {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    #cancha-form { width: 100%; }
`;
document.head.appendChild(adminStyle);