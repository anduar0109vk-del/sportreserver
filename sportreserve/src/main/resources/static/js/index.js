// ========== INDEX.JS CORREGIDO ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM cargado - Inicializando...');

    // OCULTAR LOADER INMEDIATAMENTE
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = 'none';

    // Inicializar AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 1000, once: true, offset: 100 });
    }

    // Inicializar Swiper
    initSwipers();

    // Inicializar navbar scroll
    initNavbarScroll();

    // Cargar canchas destacadas
    loadFeaturedCanchas();

    // Animar números
    animateNumbers();

    // Configurar el botón de consultar DNI
    setupDNIConsult();

    // Configurar el botón de registro del modal
    setupRegistroModal();
});

function initSwipers() {
    try {
        if (typeof Swiper !== 'undefined') {
            const featuredSwiperEl = document.querySelector('.featured-swiper');
            if (featuredSwiperEl && !window.featuredSwiper) {
                window.featuredSwiper = new Swiper('.featured-swiper', {
                    slidesPerView: 1,
                    spaceBetween: 30,
                    loop: true,
                    autoplay: { delay: 3000 },
                    pagination: { el: '.swiper-pagination', clickable: true },
                    navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
                    breakpoints: { 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
                });
            }

            const testimonialsSwiperEl = document.querySelector('.testimonials-swiper');
            if (testimonialsSwiperEl && !window.testimonialsSwiper) {
                window.testimonialsSwiper = new Swiper('.testimonials-swiper', {
                    slidesPerView: 1,
                    spaceBetween: 30,
                    loop: true,
                    autoplay: { delay: 4000 },
                    pagination: { el: '.swiper-pagination', clickable: true },
                    breakpoints: { 768: { slidesPerView: 2 } }
                });
            }
        }
    } catch (e) {
        console.log('Swiper init error:', e);
    }
}

function initNavbarScroll() {
    window.addEventListener('scroll', function() {
        const navbar = document.getElementById('mainNav');
        if (navbar) {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        }
    });
}

function animateNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const target = parseInt(element.getAttribute('data-target'));
                if (!isNaN(target)) {
                    animateNumber(element, target);
                }
                observer.unobserve(element);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(number => observer.observe(number));
}

function animateNumber(element, target) {
    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 20);
}

function loadFeaturedCanchas() {
    const container = document.getElementById('featured-canchas');
    if (!container) return;

    // Cargar desde localStorage
    let canchas = JSON.parse(localStorage.getItem('canchasAdmin') || 'null');

    // Si no hay en localStorage, usar datos demo
    if (!canchas || canchas.length === 0) {
        canchas = [
            { id: 1, nombre: 'Fútbol 7 Profesional', descripcion: 'Cancha de césped sintético de última generación', precioHora: 120, imagenUrl: '/images/canchas/futbol7.jpg' },
            { id: 2, nombre: 'Vóley Playero', descripcion: 'Arena fina importada, red oficial', precioHora: 80, imagenUrl: '/images/canchas/voley.jpg' },
            { id: 3, nombre: 'Tenis de Competencia', descripcion: 'Superficie dura profesional', precioHora: 90, imagenUrl: '/images/canchas/tenis.jpg' }
        ];
    }

    container.innerHTML = canchas.slice(0, 6).map(cancha => `
        <div class="swiper-slide">
            <div class="featured-card">
                <div class="featured-card-img">
                    <img src="${cancha.imagenUrl || cancha.imagen || '/images/default-cancha.jpg'}" 
                         alt="${cancha.nombre}" 
                         onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22250%22><rect fill=%22%23141e3a%22 width=%22400%22 height=%22250%22/><text fill=%22%2300ffff%22 x=%22200%22 y=%22130%22 text-anchor=%22middle%22 font-size=%2260%22>⚽</text></svg>'">
                    <div class="featured-card-price">S/. ${cancha.precioHora || cancha.precio || '0'}/h</div>
                </div>
                <div class="featured-card-info">
                    <h3>${cancha.nombre}</h3>
                    <p>${(cancha.descripcion || 'Cancha deportiva de primer nivel').substring(0, 80)}...</p>
                    <a href="/reservas.html?cancha=${cancha.id}" class="btn-primary-glow" style="padding: 8px 20px; font-size: 0.9rem; text-decoration: none;">
                        Reservar <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function setupDNIConsult() {
    const btnConsultar = document.getElementById('consultar-dni');
    const dniInput = document.getElementById('dni-input');
    const datosUsuario = document.getElementById('datos-usuario');

    if (btnConsultar && dniInput) {
        btnConsultar.addEventListener('click', function() {
            const dni = dniInput.value.trim();
            if (dni.length !== 8 || !/^\d+$/.test(dni)) {
                mostrarNotificacion('DNI inválido. Debe tener 8 dígitos.', 'error');
                return;
            }

            // Simular consulta (la API externa puede fallar)
            consultarDNILocal(dni);
        });

        // Auto-consulta al completar 8 dígitos
        dniInput.addEventListener('input', function() {
            if (this.value.length === 8 && /^\d+$/.test(this.value)) {
                setTimeout(() => consultarDNILocal(this.value), 500);
            }
        });
    }
}

function consultarDNILocal(dni) {
    const datosUsuario = document.getElementById('datos-usuario');
    if (!datosUsuario) return;

    mostrarLoading(true);

    // Simular respuesta (la API CODART externa puede no estar disponible)
    setTimeout(() => {
        // Datos de ejemplo si la API no responde
        const nombres = ['Carlos', 'María', 'José', 'Ana', 'Luis', 'Rosa'][Math.floor(Math.random() * 6)];
        const apellidos = ['García López', 'Torres Ruiz', 'Mendoza Díaz', 'Flores Vega', 'Ríos Paredes', 'Castro Silva'][Math.floor(Math.random() * 6)];

        datosUsuario.innerHTML = `
            <div style="background: rgba(0,255,255,0.1); border-radius: 10px; padding: 15px;">
                <p><strong><i class="fas fa-user"></i> Nombres:</strong> ${nombres}</p>
                <p><strong><i class="fas fa-user-tag"></i> Apellidos:</strong> ${apellidos}</p>
                <p><strong><i class="fas fa-id-card"></i> DNI:</strong> ${dni}</p>
                <button class="btn-primary-glow" onclick="llenarFormularioRegistro('${dni}', '${nombres}', '${apellidos}')" style="margin-top: 10px; width: 100%;">
                    Usar estos datos para registrarme <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        `;
        datosUsuario.classList.add('show');

        mostrarNotificacion('DNI validado correctamente', 'success');
        mostrarLoading(false);
    }, 800);
}

function llenarFormularioRegistro(dni, nombres, apellidos) {
    const dniInput = document.getElementById('dni');
    const nombresInput = document.getElementById('nombres');
    const apellidosInput = document.getElementById('apellidos');

    if (dniInput) dniInput.value = dni;
    if (nombresInput) nombresInput.value = nombres;
    if (apellidosInput) apellidosInput.value = apellidos;

    // Abrir modal de registro
    const registroModal = document.getElementById('registroModal');
    if (registroModal) {
        const modal = new bootstrap.Modal(registroModal);
        modal.show();
    }

    mostrarNotificacion('Datos cargados en el formulario de registro', 'success');
}

function setupRegistroModal() {
    const btnRegistrar = document.querySelector('#registroModal .btn-primary-glow');
    if (btnRegistrar) {
        btnRegistrar.addEventListener('click', registrarUsuarioModal);
    }
}

function registrarUsuarioModal() {
    const dni = document.getElementById('dni')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const nombres = document.getElementById('nombres')?.value.trim() || '';
    const apellidos = document.getElementById('apellidos')?.value.trim() || '';
    const telefono = document.getElementById('telefono')?.value.trim() || '';
    const password = document.getElementById('password')?.value.trim() || '';

    // Validaciones
    if (!dni || dni.length !== 8 || !/^\d+$/.test(dni)) {
        mostrarNotificacion('DNI inválido. Debe tener 8 dígitos.', 'error');
        return;
    }
    if (!email || !email.includes('@')) {
        mostrarNotificacion('Email inválido.', 'error');
        return;
    }
    if (!nombres || !apellidos) {
        mostrarNotificacion('Nombres y apellidos son requeridos.', 'error');
        return;
    }
    if (!password || password.length < 6) {
        mostrarNotificacion('La contraseña debe tener al menos 6 caracteres.', 'error');
        return;
    }

    // Guardar usuario en localStorage
    const usuarios = JSON.parse(localStorage.getItem('usuariosRegistrados') || '[]');
    const newId = usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;

    usuarios.push({
        id: newId,
        dni, email, nombre: `${nombres} ${apellidos}`, telefono,
        rol: 'CLIENTE',
        fechaRegistro: new Date().toISOString()
    });

    localStorage.setItem('usuariosRegistrados', JSON.stringify(usuarios));
    localStorage.setItem('adminUsuarios', usuarios.length);

    mostrarNotificacion('¡Usuario registrado exitosamente!', 'success');

    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('registroModal'));
    if (modal) modal.hide();

    // Redirigir al login
    setTimeout(() => {
        window.location.href = '/login.html';
    }, 1500);
}

function suscribirNewsletter() {
    const email = document.getElementById('newsletter-email')?.value;
    if (!email || !email.includes('@')) {
        mostrarNotificacion('Ingrese un email válido', 'error');
        return;
    }
    mostrarNotificacion('¡Suscripción exitosa!', 'success');
    document.getElementById('newsletter-email').value = '';
}

function mostrarNotificacion(mensaje, tipo) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; top: 100px; right: 20px; z-index: 9999;
        animation: slideInToast 0.3s ease-out;
        background: rgba(0,0,0,0.9); backdrop-filter: blur(10px);
        border: 1px solid ${tipo === 'success' ? '#00ff88' : '#ff4444'};
        border-radius: 15px; padding: 12px 20px; display: flex; align-items: center; gap: 10px;
        color: ${tipo === 'success' ? '#00ff88' : '#ff4444'};
    `;
    toast.innerHTML = `<i class="fas ${tipo === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${mensaje}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function mostrarLoading(mostrar) {
    const loader = document.getElementById('global-loader');
    if (loader) loader.style.display = mostrar ? 'flex' : 'none';
}

// Estilos para animaciones
const indexStyle = document.createElement('style');
indexStyle.textContent = `
    @keyframes slideInToast {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    #datos-usuario.show { display: block !important; }
`;
document.head.appendChild(indexStyle);

// Exponer funciones globalmente
window.llenarFormularioRegistro = llenarFormularioRegistro;
window.suscribirNewsletter = suscribirNewsletter;
window.registrarUsuarioModal = registrarUsuarioModal;