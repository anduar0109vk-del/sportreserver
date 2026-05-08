// ========== EVENTOS.JS ==========

const eventos = [
    { id: 1, nombre: 'Torneo Relámpago Fútbol 7', tipo: 'torneo', fecha: '25/04/2026', hora: '09:00', lugar: 'Cancha Fútbol 7 - Sede Central', premio: 'S/. 2000 + Trofeo', cupo: '16 equipos', descripcion: 'Torneo de fútbol 7 con premiación en efectivo. Incluye arbitraje y hidratación.', imagen: '/images/torneo-futbol.jpg' },
    { id: 2, nombre: 'Clínica de Tenis con Profesional', tipo: 'clinica', fecha: '28/04/2026', hora: '15:00', lugar: 'Cancha de Tenis', instructor: 'Juan Pérez (Ex top 100 ATP)', duracion: '3 horas', descripcion: 'Aprende técnicas avanzadas de tenis con un profesional.', imagen: '/images/clinica-tenis.jpg' },
    { id: 3, nombre: 'Competencia de Básquet 3x3', tipo: 'competencia', fecha: '30/04/2026', hora: '10:00', lugar: 'Cancha Básquet', premio: 'S/. 1000 + Balones', cupo: '8 equipos', descripcion: 'Competencia de básquet 3x3. Inscripción gratuita.', imagen: '/images/competencia-basquet.jpg' },
    { id: 4, nombre: 'Torneo Vóley Playero Mixto', tipo: 'torneo', fecha: '02/05/2026', hora: '08:00', lugar: 'Vóley Playero', premio: 'S/. 1500 + Trofeo', cupo: '12 equipos', descripcion: 'Torneo de vóley playero en parejas mixtas.', imagen: '/images/torneo-voley.jpg' },
    { id: 5, nombre: 'Clínica de Fútbol para Niños', tipo: 'clinica', fecha: '05/05/2026', hora: '10:00', lugar: 'Fútbol Sala', instructor: 'Carlos Vidal (Ex seleccionado)', edad: '6-12 años', descripcion: 'Clínica de fútbol para niños. Aprende fundamentos básicos.', imagen: '/images/clinica-ninos.jpg' }
];

let currentFilter = 'todos';

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    initNavbarScroll();
    renderEventos();
    initFilters();
});

function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
}

function renderEventos() {
    const container = document.getElementById('eventos-container');
    let filtered = eventos;
    if (currentFilter !== 'todos') filtered = eventos.filter(e => e.tipo === currentFilter);
    
    container.innerHTML = filtered.map(evento => `
        <div class="col-lg-4 col-md-6">
            <div class="evento-card">
                <div class="evento-img">
                    <img src="${evento.imagen}" alt="${evento.nombre}" onerror="this.src='/images/default-event.jpg'">
                    <div class="evento-fecha"><i class="fas fa-calendar"></i> ${evento.fecha}</div>
                </div>
                <div class="evento-info">
                    <h3>${evento.nombre}</h3>
                    <p>${evento.descripcion.substring(0, 80)}...</p>
                    <div class="evento-detalles">
                        <span><i class="fas fa-clock"></i> ${evento.hora}</span>
                        <span><i class="fas fa-map-marker-alt"></i> ${evento.lugar || 'Sede Central'}</span>
                    </div>
                    <button class="btn-registro" onclick="abrirRegistro(${evento.id})">Inscribirse <i class="fas fa-arrow-right"></i></button>
                </div>
            </div>
        </div>
    `).join('');
}

function initFilters() {
    const filters = document.querySelectorAll('.filtro-btn');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-tipo');
            renderEventos();
        });
    });
}

function abrirRegistro(eventoId) {
    const evento = eventos.find(e => e.id === eventoId);
    document.getElementById('evento-id').value = eventoId;
    document.getElementById('reg-nombre').value = '';
    document.getElementById('reg-email').value = '';
    document.getElementById('reg-telefono').value = '';
    document.getElementById('reg-participantes').value = '1';
    
    const modal = new bootstrap.Modal(document.getElementById('registroEventoModal'));
    modal.show();
}

function registrarEvento() {
    const nombre = document.getElementById('reg-nombre').value;
    const email = document.getElementById('reg-email').value;
    const telefono = document.getElementById('reg-telefono').value;
    const participantes = document.getElementById('reg-participantes').value;
    const eventoId = document.getElementById('evento-id').value;
    
    if (!nombre || !email || !telefono) {
        mostrarNotificacion('Completa todos los campos', 'error');
        return;
    }
    
    const evento = eventos.find(e => e.id == eventoId);
    
    // Guardar en localStorage
    const misInscripciones = JSON.parse(localStorage.getItem('misInscripciones') || '[]');
    misInscripciones.push({
        evento: evento.nombre,
        fecha: evento.fecha,
        nombre, email, telefono, participantes,
        fechaInscripcion: new Date().toISOString()
    });
    localStorage.setItem('misInscripciones', JSON.stringify(misInscripciones));
    
    mostrarNotificacion(`Te has inscrito a ${evento.nombre}`, 'success');
    bootstrap.Modal.getInstance(document.getElementById('registroEventoModal')).hide();
}

function mostrarNotificacion(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${tipo}`;
    toast.innerHTML = `<div class="toast-content"><i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${mensaje}</span></div>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

const style = document.createElement('style');
style.textContent = `.toast-notification{position:fixed;top:100px;right:20px;z-index:9999;animation:slideIn .3s ease-out}@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}.toast-content{background:rgba(0,0,0,.9);backdrop-filter:blur(10px);border-radius:15px;padding:12px 20px;display:flex;align-items:center;gap:10px}.toast-notification.success .toast-content{border:1px solid #00ff88;color:#00ff88}.toast-notification.error .toast-content{border:1px solid #ff4444;color:#ff4444}`;
document.head.appendChild(style);