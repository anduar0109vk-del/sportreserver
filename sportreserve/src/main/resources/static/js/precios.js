// ========== PRECIOS.JS ==========

const API_BASE_URL = 'http://localhost:8080/api';
let canchasData = [];
let currentBillingType = 'normal';

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    initNavbarScroll();
    loadCanchasPrecios();
    initBillingToggle();
});

function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
}

async function loadCanchasPrecios() {
    mostrarLoading(true);
    try {
        const response = await fetch(`${API_BASE_URL}/canchas/disponibles`);
        canchasData = await response.json();
        renderPreciosTable();
    } catch (error) {
        console.error('Error:', error);
        canchasData = getBackupCanchas();
        renderPreciosTable();
    } finally {
        mostrarLoading(false);
    }
}

function getBackupCanchas() {
    return [
        { id: 1, nombre: 'Fútbol 7', tipo: 'Fútbol', precioHora: 120 },
        { id: 2, nombre: 'Vóley Playero', tipo: 'Vóley', precioHora: 80 },
        { id: 3, nombre: 'Tenis', tipo: 'Tenis', precioHora: 90 },
        { id: 4, nombre: 'Básquet 3x3', tipo: 'Básquet', precioHora: 70 },
        { id: 5, nombre: 'Paddle', tipo: 'Paddle', precioHora: 100 },
        { id: 6, nombre: 'Fútbol Sala', tipo: 'Fútbol', precioHora: 110 }
    ];
}

function renderPreciosTable() {
    const tbody = document.getElementById('precios-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = canchasData.map(cancha => {
        const precioHora = cancha.precioHora;
        const precio5h = Math.round(precioHora * 5 * 0.9); // 10% descuento
        const precio10h = Math.round(precioHora * 10 * 0.85); // 15% descuento
        
        let precioMostrar = precioHora;
        if (currentBillingType === 'paquete5') precioMostrar = precio5h;
        if (currentBillingType === 'paquete10') precioMostrar = precio10h;
        
        return `
            <tr>
                <td><i class="fas ${getIconoCancha(cancha.tipo)}"></i> ${cancha.nombre}</td>
                <td class="precio-normal">S/. ${precioHora}</td>
                <td class="precio-paquete">S/. ${precio5h} <small>(10% dto)</small></td>
                <td class="precio-paquete">S/. ${precio10h} <small>(15% dto)</small></td>
                <td>${getPromocion(cancha.tipo)}</td>
                <td><a href="/reservas.html?cancha=${cancha.id}" class="btn-reservar-precio">Reservar</a></td>
            </tr>
        `;
    }).join('');
}

function getIconoCancha(tipo) {
    const iconos = {
        'Fútbol': 'fa-futbol',
        'Vóley': 'fa-volleyball-ball',
        'Tenis': 'fa-table-tennis',
        'Básquet': 'fa-basketball-ball',
        'Paddle': 'fa-table-tennis'
    };
    return iconos[tipo] || 'fa-futbol';
}

function getPromocion(tipo) {
    const promos = {
        'Fútbol': '<span class="promo-badge-table">Martes 2x1</span>',
        'Vóley': '<span class="promo-badge-table">Grupos 6+ 15%</span>',
        'Tenis': '<span class="promo-badge-table">Clase gratis</span>',
        'Básquet': '<span class="promo-badge-table">Early bird 40%</span>',
        'Paddle': '<span class="promo-badge-table">Dúo descuento</span>'
    };
    return promos[tipo] || '<span class="promo-badge-table">Consulta</span>';
}

function initBillingToggle() {
    const toggleOptions = document.querySelectorAll('.toggle-option');
    toggleOptions.forEach((option, index) => {
        option.addEventListener('click', () => {
            toggleOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            if (index === 0) currentBillingType = 'normal';
            else if (index === 1) currentBillingType = 'paquete5';
            else currentBillingType = 'paquete10';
            
            renderPreciosTable();
        });
    });
}

function mostrarLoading(mostrar) {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = mostrar ? 'flex' : 'none';
}