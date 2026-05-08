// ========== RECUPERAR-PASSWORD.JS ==========

let currentStep = 1;
let codigoEnviado = null;

document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 1000, once: true });
    
    document.getElementById('form-email').addEventListener('submit', enviarCodigo);
    document.getElementById('form-codigo').addEventListener('submit', cambiarPassword);
});

function enviarCodigo(e) {
    e.preventDefault();
    const email = document.getElementById('recuperar-email').value;
    
    if (!email || !email.includes('@')) {
        mostrarNotificacion('Email inválido', 'error');
        return;
    }
    
    mostrarLoading(true);
    
    setTimeout(() => {
        mostrarLoading(false);
        codigoEnviado = Math.floor(100000 + Math.random() * 900000).toString();
        console.log('Código de verificación:', codigoEnviado);
        mostrarNotificacion(`Código enviado a ${email} (Demo: ${codigoEnviado})`, 'success');
        
        // Avanzar al paso 2
        document.getElementById('step-1-content').classList.remove('active');
        document.getElementById('step-2-content').classList.add('active');
        document.querySelector('.step[data-step="1"]').classList.remove('active');
        document.querySelector('.step[data-step="2"]').classList.add('active');
        currentStep = 2;
    }, 1500);
}

function cambiarPassword(e) {
    e.preventDefault();
    
    const codigo = document.getElementById('codigo-verificacion').value;
    const nuevaPass = document.getElementById('nueva-password').value;
    const confirmPass = document.getElementById('confirm-password').value;
    
    if (codigo !== codigoEnviado) {
        mostrarNotificacion('Código de verificación incorrecto', 'error');
        return;
    }
    
    if (!nuevaPass || !confirmPass) {
        mostrarNotificacion('Completa todos los campos', 'error');
        return;
    }
    
    if (nuevaPass !== confirmPass) {
        mostrarNotificacion('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (nuevaPass.length < 6) {
        mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    mostrarLoading(true);
    
    setTimeout(() => {
        mostrarLoading(false);
        mostrarNotificacion('Contraseña cambiada exitosamente', 'success');
        setTimeout(() => { window.location.href = '/login.html'; }, 1500);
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
style.textContent = `.toast-notification{position:fixed;top:20px;right:20px;z-index:9999;animation:slideIn .3s ease-out}@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}.toast-content{background:rgba(0,0,0,.9);backdrop-filter:blur(10px);border-radius:15px;padding:12px 20px;display:flex;align-items:center;gap:10px}.toast-notification.success .toast-content{border:1px solid #00ff88;color:#00ff88}.toast-notification.error .toast-content{border:1px solid #ff4444;color:#ff4444}`;
document.head.appendChild(style);