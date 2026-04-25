// FORMULARIO DE RESERVACIÓN Y FUNCIONALIDADES

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('reservationForm');
    const servicioSelect = document.getElementById('servicio');
    const btnSelects = document.querySelectorAll('.btn-select');
    const selectedServiceDiv = document.getElementById('selectedService');

    // Evento para los botones "Seleccionar" de los servicios
    btnSelects.forEach(btn => {
        btn.addEventListener('click', function() {
            const packageName = this.getAttribute('data-package');
            const packagePrice = this.getAttribute('data-price');
            
            servicioSelect.value = packageName;
            updateServiceSummary(packageName, packagePrice);
            
            // Scroll suave al formulario
            document.getElementById('reservar').scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Evento para cambios en el select del formulario
    servicioSelect.addEventListener('change', function() {
        if (this.value) {
            updateServiceSummary(this.value, '');
        } else {
            selectedServiceDiv.innerHTML = '<p>Selecciona un servicio para ver el resumen</p>';
        }
    });

    // Evento del formulario de envío
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Validar formulario
        if (!validarFormulario()) {
            return;
        }

        // Obtener datos del formulario
        const formData = new FormData(form);
        const reservationData = {
            nombre: formData.get('nombre'),
            email: formData.get('email'),
            telefono: formData.get('telefono'),
            direccion: formData.get('direccion'),
            servicio: formData.get('servicio'),
            fecha: formData.get('fecha'),
            hora: formData.get('hora'),
            descripcion: formData.get('descripcion'),
            notificaciones: formData.getAll('notificacion'),
            fechaReserva: new Date().toLocaleString('es-MX')
        };

        try {
            // Guardar en localStorage
            guardarEnLocalStorage(reservationData);

            // Generar PDF si está marcado
            if (reservationData.notificaciones.includes('documento')) {
                generarPDF(reservationData);
            }

            // Enviar por WhatsApp si está marcado
            if (reservationData.notificaciones.includes('whatsapp')) {
                enviarWhatsApp(reservationData);
            }

            // Enviar confirmación por email si está marcado
            if (reservationData.notificaciones.includes('email')) {
                enviarEmail(reservationData);
            }

            // Mostrar mensaje de éxito
            mostrarAlerta('¡Reservación confirmada! Te contactaremos pronto.', 'success');

            // Limpiar formulario
            form.reset();
            selectedServiceDiv.innerHTML = '<p>Selecciona un servicio para ver el resumen</p>';

        } catch (error) {
            console.error('Error:', error);
            mostrarAlerta('Hubo un error al procesar tu reservación. Por favor intenta de nuevo.', 'error');
        }
    });
});

// Función para actualizar el resumen del servicio
function updateServiceSummary(serviceName, price) {
    const serviceDetails = {
        'Traslado Básico': {
            price: '$150',
            description: 'Traslado en zona urbana con personal capacitado',
            duration: 'Hasta 10 km'
        },
        'Traslado Intermedio': {
            price: '$350',
            description: 'Traslado interhospitalario con paramédico',
            duration: 'Hasta 30 km'
        },
        'Traslado Premium': {
            price: '$500',
            description: 'Traslado a larga distancia con médico especializado',
            duration: 'Distancia ilimitada'
        },
        'Consulta Médica Domiciliaria': {
            price: '$200',
            description: 'Consulta en tu hogar con médico certificado',
            duration: '30-45 minutos'
        },
        'Primeros Auxilios': {
            price: '$100',
            description: 'Atención de emergencia básica',
            duration: 'Según sea necesario'
        },
        'Evento Corporativo': {
            price: 'Consultar',
            description: 'Cobertura médica en tu evento',
            duration: 'Según evento'
        }
    };

    const service = serviceDetails[serviceName];
    if (service) {
        const html = `
            <div class="service-detail">
                <label>Servicio:</label>
                <p><strong>${serviceName}</strong></p>
            </div>
            <div class="service-detail">
                <label>Precio:</label>
                <p><strong>${service.price}</strong></p>
            </div>
            <div class="service-detail">
                <label>Descripción:</label>
                <p>${service.description}</p>
            </div>
            <div class="service-detail">
                <label>Cobertura:</label>
                <p>${service.duration}</p>
            </div>
            <div style="background-color: #e8f5e9; padding: 1rem; border-radius: 5px; margin-top: 1rem;">
                <p style="color: #2e7d32; margin: 0;">✓ Servicio disponible 24/7</p>
            </div>
        `;
        document.getElementById('selectedService').innerHTML = html;
    }
}

// Función para validar el formulario
function validarFormulario() {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const direccion = document.getElementById('direccion').value.trim();
    const servicio = document.getElementById('servicio').value;
    const fecha = document.getElementById('fecha').value;
    const hora = document.getElementById('hora').value;

    if (!nombre || !email || !telefono || !direccion || !servicio || !fecha || !hora) {
        mostrarAlerta('Por favor completa todos los campos requeridos (*).', 'error');
        return false;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarAlerta('Por favor ingresa un email válido.', 'error');
        return false;
    }

    // Validar que la fecha sea futura
    const fechaSeleccionada = new Date(fecha);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaSeleccionada < hoy) {
        mostrarAlerta('Por favor selecciona una fecha futura.', 'error');
        return false;
    }

    return true;
}

// Función para mostrar alertas
function mostrarAlerta(mensaje, tipo = 'info') {
    // Crear elemento de alerta
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${tipo} show`;
    alertDiv.textContent = mensaje;

    // Insertar en el formulario
    const form = document.getElementById('reservationForm');
    form.parentElement.insertBefore(alertDiv, form);

    // Remover la alerta después de 5 segundos
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Función para guardar en localStorage
function guardarEnLocalStorage(datos) {
    let reservaciones = JSON.parse(localStorage.getItem('reservaciones')) || [];
    reservaciones.push(datos);
    localStorage.setItem('reservaciones', JSON.stringify(reservaciones));
    console.log('Reservación guardada localmente:', datos);
}

// Función para generar PDF
function generarPDF(datos) {
    // Crear contenido del PDF en texto
    let contenido = `
CONFIRMACIÓN DE RESERVACIÓN
======================================
Ambulancias Al Servicio de Dios

INFORMACIÓN PERSONAL:
Nombre: ${datos.nombre}
Email: ${datos.email}
Teléfono: ${datos.telefono}
Dirección: ${datos.direccion}

DETALLES DEL SERVICIO:
Servicio: ${datos.servicio}
Fecha: ${datos.fecha}
Hora: ${datos.hora}
Descripción: ${datos.descripcion || 'N/A'}

FECHA DE RESERVACIÓN: ${datos.fechaReserva}

Agradecemos tu confianza. 
¡Tu salud es nuestra misión!
======================================
    `;

    // Crear blob
    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);

    // Crear link de descarga
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reservacion_${datos.nombre}_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    console.log('PDF generado para:', datos.nombre);
}

// Función para enviar WhatsApp
function enviarWhatsApp(datos) {
    const mensaje = `
Hola ${datos.nombre},

Tu reservación ha sido confirmada:

📱 *Ambulancias Al Servicio de Dios*

*Detalles de tu reservación:*
🚑 Servicio: ${datos.servicio}
📅 Fecha: ${datos.fecha}
🕐 Hora: ${datos.hora}
📍 Dirección: ${datos.direccion}

${datos.descripcion ? `📝 Nota: ${datos.descripcion}` : ''}

*Contacto:*
Teléfono: +1 (555) 123-4567
Email: info@ambulanciasservicio.com

Nos pondremos en contacto contigo pronto.
¡Gracias por tu confianza!
    `;

    const numeroWhatsApp = '5551234567'; // Cambiar al número real
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
    
    console.log('Mensaje WhatsApp preparado. Para enviar, usa:', urlWhatsApp);
    // window.open(urlWhatsApp, '_blank');
}

// Función para enviar email
function enviarEmail(datos) {
    const asunto = `Confirmación de Reservación - ${datos.nombre}`;
    const cuerpoEmail = `
Estimado/a ${datos.nombre},

Tu reservación ha sido confirmada exitosamente.

DETALLES DE TU RESERVACIÓN:
========================================
Servicio: ${datos.servicio}
Fecha: ${datos.fecha}
Hora: ${datos.hora}
Dirección: ${datos.direccion}
${datos.descripcion ? `Descripción: ${datos.descripcion}` : ''}

Fecha de Reservación: ${datos.fechaReserva}

Nos comunicaremos contigo pronto para confirmar los detalles.

CONTACTO:
Teléfono: +1 (555) 123-4567
WhatsApp: +1 (555) 123-4567
Email: info@ambulanciasservicio.com

¡Gracias por tu confianza! Tu salud es nuestra misión.

Ambulancias Al Servicio de Dios
Disponible 24/7
    `;

    // Crear enlace mailto
    const urlEmail = `mailto:${datos.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpoEmail)}`;
    
    // Registrar en consola
    console.log('Email preparado:');
    console.log('Para:', datos.email);
    console.log('Asunto:', asunto);
    
    // Nota: En producción, esto debería ser manejado por un servidor backend
}

// Función para visualizar reservaciones guardadas
function mostrarReservacionesGuardadas() {
    const reservaciones = JSON.parse(localStorage.getItem('reservaciones')) || [];
    console.log('Reservaciones guardadas:', reservaciones);
    return reservaciones;
}

// Exportar función para acceso global
window.mostrarReservacionesGuardadas = mostrarReservacionesGuardadas;