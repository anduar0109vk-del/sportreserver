// ========== GALERIA.JS ==========

const imagenes = [
    { url: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6', titulo: 'Cancha Fútbol 7', categoria: 'canchas', descripcion: 'Césped sintético profesional' },
    { url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc', titulo: 'Cancha Vóley Playero', categoria: 'canchas', descripcion: 'Arena fina y red oficial' },
    { url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea', titulo: 'Cancha Tenis', categoria: 'canchas', descripcion: 'Superficie dura profesional' },
    { url: 'https://images.unsplash.com/photo-1544919982-b61976f0ba43', titulo: 'Cancha Básquet', categoria: 'canchas', descripcion: 'Piso de parquet' },
    { url: 'https://images.unsplash.com/photo-1574623452334-1e0ac2b3ccb4', titulo: 'Torneo Deportivo', categoria: 'eventos', descripcion: 'Competencia de fútbol' },
    { url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8', titulo: 'Clínica Deportiva', categoria: 'eventos', descripcion: 'Entrenamiento profesional' },
    { url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b', titulo: 'Vestidores', categoria: 'instalaciones', descripcion: 'Lockers y duchas' },
    { url: 'https://images.unsplash.com/photo-1577223625816-7546f13df25d', titulo: 'Cafetería', categoria: 'instalaciones', descripcion: 'Área de descanso' }
];

let currentCategoria = 'todos';

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    initNavbarScroll();
    renderGaleria();
    initFilters();
    initLightbox();
});

function initNavbarScroll() {
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('mainNav');
        if (window.scrollY > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
    });
}

function renderGaleria() {
    const container = document.getElementById('galeria-container');
    let filtered = imagenes;
    if (currentCategoria !== 'todos') filtered = imagenes.filter(i => i.categoria === currentCategoria);
    
    container.innerHTML = filtered.map((img, idx) => `
        <div class="col-lg-3 col-md-4 col-sm-6">
            <a href="${img.url}?w=800&auto=format" data-lightbox="galeria" data-title="${img.titulo} - ${img.descripcion}">
                <div class="galeria-item">
                    <img src="${img.url}?w=400&h=250&fit=crop" alt="${img.titulo}" loading="lazy">
                    <div class="galeria-overlay">
                        <h4>${img.titulo}</h4>
                        <p>${img.descripcion}</p>
                    </div>
                </div>
            </a>
        </div>
    `).join('');
}

function initFilters() {
    const filters = document.querySelectorAll('.filtro-btn');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategoria = btn.getAttribute('data-categoria');
            renderGaleria();
        });
    });
}

function initLightbox() {
    lightbox.option({
        'resizeDuration': 200,
        'wrapAround': true,
        'albumLabel': 'Imagen %1 de %2'
    });
}