// ========== CANCHAS.JS ==========

const API_BASE_URL = 'http://localhost:8080/api';
let todasCanchas = [];
let canchasFiltradas = [];
let currentPage = 1;
const itemsPerPage = 6;
let currentFilter = 'todos';
let searchTerm = '';

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({
        duration: 1000,
        once: true,
        offset: 100
    });
    
    initNavbarScroll();
    loadCanchas();
    initFilters();
    initSearch();
    initLoadMore();
});

// Navbar scroll effect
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

// Cargar canchas desde API
async function loadCanchas() {
    mostrarLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/canchas/disponibles`);
        todasCanchas = await response.json();
        canchasFiltradas = [...todasCanchas];
        renderCanchas();
    } catch (error) {
        console.error('Error loading canchas:', error);
        mostrarNotificacion('Error al cargar las canchas', 'error');
        // Datos de respaldo
        todasCanchas = getBackupCanchas();
        canchasFiltradas = [...todasCanchas];
        renderCanchas();
    } finally {
        mostrarLoading(false);
    }
}

// Datos de respaldo en caso de error de API
function getBackupCanchas() {
    return [
        { id: 1, nombre: 'Fútbol 7 Profesional', tipo: 'Fútbol', descripcion: 'Cancha de césped sintético de última generación con iluminación LED.', precioHora: 120, imagenUrl: '/images/futbol7.jpg', capacidad: '14 personas', iluminacion: 'LED', vestidores: true },
        { id: 2, nombre: 'Vóley Playero', tipo: 'Vóley', descripcion: 'Arena fina importada, red oficial, área de descanso con sombra.', precioHora: 80, imagenUrl: '/images/voley.jpg', capacidad: '12 personas', iluminacion: 'Si', vestidores: true },
        { id: 3, nombre: 'Tenis de Competencia', tipo: 'Tenis', descripcion: 'Superficie dura profesional, excelente drenaje, vestidores exclusivos.', precioHora: 90, imagenUrl: '/images/tenis.jpg', capacidad: '4 personas', iluminacion: 'LED', vestidores: true },
        { id: 4, nombre: 'Básquet 3x3', tipo: 'Básquet', descripcion: 'Tableros regulables, piso de parquet profesional.', precioHora: 70, imagenUrl: '/images/basquet.jpg', capacidad: '10 personas', iluminacion: 'Si', vestidores: true },
        { id: 5, nombre: 'Paddle Premium', tipo: 'Paddle', descripcion: 'Cancha de última generación con vidrio templado.', precioHora: 100, imagenUrl: '/images/paddle.jpg', capacidad: '4 personas', iluminacion: 'LED', vestidores: true },
        { id: 6, nombre: 'Fútbol Sala', tipo: 'Fútbol', descripcion: 'Cancha indoor con piso de madera flotante.', precioHora: 110, imagenUrl: '/images/futsal.jpg', capacidad: '10 personas', iluminacion: 'LED', vestidores: true }
    ];
}

// Renderizar canchas
function renderCanchas() {
    const container = document.getElementById('canchas-container');
    if (!container) return;
    
    // Aplicar filtros
    let filtered = [...todasCanchas];
    
    // Filtrar por tipo
    if (currentFilter !== 'todos') {
        filtered = filtered.filter(c => c.tipo === currentFilter);
    }
    
    // Filtrar por búsqueda
    if (searchTerm) {
        filtered = filtered.filter(c => 
            c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    canchasFiltradas = filtered;
    
    // Paginación
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedCanchas = canchasFiltradas.slice(start, end);
    
    if (paginatedCanchas.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="empty-state">
                    <i class="fas fa-futbol fa-4x mb-3" style="color: var(--primary); opacity: 0.5;"></i>
                    <h3>No se encontraron canchas</h3>
                    <p>Intenta con otros filtros o términos de búsqueda</p>
                    <button class="btn-primary-glow" onclick="resetFilters()">
                        <i class="fas fa-redo"></i> Limpiar filtros
                    </button>
                </div>
            </div>
        `;
        document.getElementById('load-more-container').style.display = 'none';
        return;
    }
    
    container.innerHTML = paginatedCanchas.map(cancha => `
        <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="${Math.floor(Math.random() * 300)}">
            <div class="cancha-card">
                <div class="cancha-badge">S/. ${cancha.precioHora}/h</div>
                <div class="cancha-img">
                    <img src="${cancha.imagenUrl || '/images/default-cancha.jpg'}" alt="${cancha.nombre}">
                    <div class="cancha-overlay">
                        <span class="cancha-precio"><i class="fas fa-tag"></i> S/. ${cancha.precioHora}/hora</span>
                    </div>
                </div>
                <div class="cancha-info">
                    <h3>${cancha.nombre}</h3>
                    <p>${cancha.descripcion.substring(0, 80)}${cancha.descripcion.length > 80 ? '...' : ''}</p>
                    <div class="cancha-caracteristicas">
                        <span><i class="fas fa-users"></i> ${cancha.capacidad || '10-14'}</span>
                        <span><i class="fas fa-lightbulb"></i> ${cancha.iluminacion || 'LED'}</span>
                        <span><i class="fas fa-tshirt"></i> ${cancha.vestidores ? 'Vestidores' : 'Básico'}</span>
                    </div>
                    <div class="cancha-buttons">
                        <button class="btn-detalle" onclick="verDetalleCancha(${cancha.id})">
                            <i class="fas fa-info-circle"></i> Detalle
                        </button>
                        <a href="/reservas.html?cancha=${cancha.id}" class="btn-reservar-card">
                            <i class="fas fa-calendar-check"></i> Reservar
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    // Mostrar/ocultar botón load more
    const hasMore = end < canchasFiltradas.length;
    document.getElementById('load-more-container').style.display = hasMore ? 'block' : 'none';
}

// Ver detalle de cancha
function verDetalleCancha(id) {
    const cancha = todasCanchas.find(c => c.id === id);
    if (!cancha) return;
    
    const modalBody = document.getElementById('modalCanchaBody');
    document.getElementById('modalCanchaTitle').textContent = cancha.nombre;
    
    modalBody.innerHTML = `
        <div class="detalle-cancha">
            <img src="${cancha.imagenUrl || '/images/default-cancha.jpg'}" alt="${cancha.nombre}" style="width: 100%; border-radius: 15px; margin-bottom: 1.5rem;">
            <div class="row g-3">
                <div class="col-md-6">
                    <div class="detalle-item">
                        <i class="fas fa-tag"></i>
                        <strong>Precio por hora:</strong>
                        <span>S/. ${cancha.precioHora}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="detalle-item">
                        <i class="fas fa-users"></i>
                        <strong>Capacidad:</strong>
                        <span>${cancha.capacidad || '10-14 personas'}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="detalle-item">
                        <i class="fas fa-lightbulb"></i>
                        <strong>Iluminación:</strong>
                        <span>${cancha.iluminacion || 'LED Profesional'}</span>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="detalle-item">
                        <i class="fas fa-tshirt"></i>
                        <strong>Vestidores:</strong>
                        <span>${cancha.vestidores ? 'Sí incluidos' : 'No incluidos'}</span>
                    </div>
                </div>
                <div class="col-12">
                    <div class="detalle-item">
                        <i class="fas fa-align-left"></i>
                        <strong>Descripción:</strong>
                        <p class="mt-2">${cancha.descripcion}</p>
                    </div>
                </div>
                <div class="col-12">
                    <div class="detalle-item">
                        <i class="fas fa-star"></i>
                        <strong>Servicios incluidos:</strong>
                        <ul class="mt-2">
                            <li><i class="fas fa-check-circle"></i> Arbitraje profesional</li>
                            <li><i class="fas fa-check-circle"></i> Botiquín de primeros auxilios</li>
                            <li><i class="fas fa-check-circle"></i> Estacionamiento gratuito</li>
                            <li><i class="fas fa-check-circle"></i> WiFi de alta velocidad</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Configurar botón reservar
    const reservarBtn = document.getElementById('reservarDesdeModal');
    reservarBtn.href = `/reservas.html?cancha=${cancha.id}`;
    
    const modal = new bootstrap.Modal(document.getElementById('detalleCanchaModal'));
    modal.show();
}

// Inicializar filtros
function initFilters() {
    const filtros = document.querySelectorAll('.filtro-btn');
    filtros.forEach(btn => {
        btn.addEventListener('click', () => {
            filtros.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-tipo');
            currentPage = 1;
            renderCanchas();
        });
    });
}

// Inicializar búsqueda
function initSearch() {
    const searchInput = document.getElementById('search-canchas');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchTerm = e.target.value;
            currentPage = 1;
            renderCanchas();
        });
    }
}

// Inicializar load more
function initLoadMore() {
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            currentPage++;
            renderCanchas();
        });
    }
}

// Reset filters
function resetFilters() {
    currentFilter = 'todos';
    searchTerm = '';
    currentPage = 1;
    
    // Resetear UI de filtros
    const filtros = document.querySelectorAll('.filtro-btn');
    filtros.forEach(btn => {
        if (btn.getAttribute('data-tipo') === 'todos') {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Resetear input de búsqueda
    const searchInput = document.getElementById('search-canchas');
    if (searchInput) searchInput.value = '';
    
    renderCanchas();
}

// Mostrar notificaciones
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
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Mostrar loading
function mostrarLoading(mostrar) {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.style.display = mostrar ? 'flex' : 'none';
    }
}

// Estilos para notificaciones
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
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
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
        color: white;
    }
    
    .toast-notification.success .toast-content {
        border-color: #00ff00;
        color: #00ff00;
    }
    
    .toast-notification.error .toast-content {
        border-color: #ff0000;
        color: #ff0000;
    }
    
    .detalle-cancha .detalle-item {
        background: rgba(255, 255, 255, 0.05);
        padding: 12px;
        border-radius: 10px;
    }
    
    .detalle-cancha .detalle-item i {
        color: var(--primary);
        width: 25px;
        margin-right: 10px;
    }
    
    .detalle-cancha ul {
        list-style: none;
        padding-left: 0;
    }
    
    .detalle-cancha ul li {
        margin-bottom: 8px;
    }
    
    .detalle-cancha ul li i {
        color: var(--primary);
        margin-right: 10px;
    }
    
    .empty-state {
        padding: 60px 20px;
        background: var(--glass);
        border-radius: 20px;
        text-align: center;
    }
`;
document.head.appendChild(style);