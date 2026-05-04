// ============ CONFIGURACIÓN DEL EDIFICIO ============
const CONFIG = {
    nombreTorre: 'Torre Domus',
    totalNiveles: 13,
    equiposPorNivel: 25,
    totalEquipos: 325,
    itemsPorPagina: 20
};

// ============ INICIALIZACIÓN ============
document.addEventListener('DOMContentLoaded', function() {
    inicializarSelectores();
    mostrarFechaActual();
    actualizarDashboard();
    cargarRegistros();
});

function inicializarSelectores() {
    // Llenar selector de pisos
    const selectoresPiso = ['piso', 'filtro-piso', 'nivel-rapido'];
    
    selectoresPiso.forEach(idSelector => {
        const selector = document.getElementById(idSelector);
        if (selector) {
            if (idSelector === 'filtro-piso') {
                selector.innerHTML = '<option value="todos">Todos los niveles</option>';
            } else if (idSelector === 'piso') {
                selector.innerHTML = '<option value="">Selecciona un nivel...</option>';
            }
            
            for (let i = 1; i <= CONFIG.totalNiveles; i++) {
                const option = document.createElement('option');
                option.value = i;
                option.textContent = `Nivel ${i}`;
                selector.appendChild(option);
            }
        }
    });
    
    // Llenar selector de número de equipo
    const selectorEquipo = document.getElementById('numero-equipo');
    if (selectorEquipo) {
        selectorEquipo.innerHTML = '<option value="">Selecciona número...</option>';
        for (let i = 1; i <= CONFIG.equiposPorNivel; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `Evaporadora #${i}`;
            selectorEquipo.appendChild(option);
        }
    }
}

function mostrarFechaActual() {
    const fecha = new Date();
    const opciones = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('fecha-actual').textContent = 
        fecha.toLocaleDateString('es-ES', opciones);
}

// ============ GESTIÓN DE DATOS ============
function obtenerRegistros() {
    const registros = localStorage.getItem('evaporadorasDomus');
    return registros ? JSON.parse(registros) : [];
}

function guardarRegistros(registros) {
    localStorage.setItem('evaporadorasDomus', JSON.stringify(registros));
}

// ============ ACTUALIZAR DASHBOARD ============
function actualizarDashboard() {
    const registros = obtenerRegistros();
    
    // Contar estados
    const encendidos = registros.filter(r => r.estado === 'encendido').length;
    const apagados = registros.filter(r => r.estado === 'apagado').length;
    const mantenimiento = registros.filter(r => r.estado === 'mantenimiento').length;
    
    // Actualizar contadores principales
    document.getElementById('total-encendidos').textContent = encendidos;
    document.getElementById('total-apagados').textContent = apagados;
    document.getElementById('total-equipos').textContent = CONFIG.totalEquipos;
    
    // Actualizar resumen por niveles
    actualizarResumenPorNiveles();
}

function actualizarResumenPorNiveles() {
    const resumenNivel = document.getElementById('resumen-por-nivel');
    const registros = obtenerRegistros();
    
    let html = '';
    
    for (let nivel = 1; nivel <= CONFIG.totalNiveles; nivel++) {
        const equiposNivel = registros.filter(r => r.piso == nivel);
        const encendidosNivel = equiposNivel.filter(r => r.estado === 'encendido').length;
        const apagadosNivel = equiposNivel.filter(r => r.estado === 'apagado').length;
        const mantenimientoNivel = equiposNivel.filter(r => r.estado === 'mantenimiento').length;
        const totalRegistrados = equiposNivel.length;
        
        html += `
            <div class="tarjeta-nivel">
                <div class="nivel-titulo">Nivel ${nivel}</div>
                <div class="estadisticas">
                    <div>Registrados: <strong>${totalRegistrados}/${CONFIG.equiposPorNivel}</strong></div>
                    <div>🟢 <span class="encendidos-count">${encendidosNivel}</span> | 
                         🔴 <span class="apagados-count">${apagadosNivel}</span> | 
                         🟡 ${mantenimientoNivel}</div>
                </div>
            </div>
        `;
    }
    
    resumenNivel.innerHTML = html;
}

// ============ AGREGAR REGISTRO ============
function agregarRegistro() {
    const piso = document.getElementById('piso').value;
    const numeroEquipo = document.getElementById('numero-equipo').value;
    const ubicacionEspecifica = document.getElementById('ubicacion-especifica').value;
    const estado = document.getElementById('estado').value;
    const responsable = document.getElementById('responsable').value;
    const notas = document.getElementById('notas').value;
    
    // Validaciones
    if (!piso) {
        alert('❌ Selecciona un nivel');
        return;
    }
    
    if (!numeroEquipo) {
        alert('❌ Selecciona el número de evaporadora');
        return;
    }
    
    if (!responsable.trim()) {
        alert('❌ Ingresa el nombre del responsable');
        return;
    }
    
    // Verificar si ya existe registro para esta evaporadora
    const registros = obtenerRegistros();
    const existeRegistro = registros.findIndex(
        r => r.piso == piso && r.numeroEquipo == numeroEquipo
    );
    
    const nuevoRegistro = {
        id: Date.now(),
        piso: parseInt(piso),
        numeroEquipo: parseInt(numeroEquipo),
        ubicacionEspecifica: ubicacionEspecifica.trim(),
        estado: estado,
        responsable: responsable.trim(),
        notas: notas.trim(),
        fecha: new Date().toISOString(),
        fechaFormateada: new Date().toLocaleString('es-ES')
    };
    
    if (existeRegistro !== -1) {
        // Actualizar registro existente
        if (confirm(`La evaporadora #${numeroEquipo} del Nivel ${piso} ya está registrada. ¿Actualizar su estado?`)) {
            registros[existeRegistro] = {
                ...registros[existeRegistro],
                ...nuevoRegistro,
                id: registros[existeRegistro].id,
                fechaActualizacion: nuevoRegistro.fechaFormateada
            };
            guardarRegistros(registros);
            limpiarFormulario();
            actualizarDashboard();
            cargarRegistros();
            alert('✅ Registro actualizado exitosamente');
        }
    } else {
        // Nuevo registro
        registros.unshift(nuevoRegistro);
        guardarRegistros(registros);
        limpiarFormulario();
        actualizarDashboard();
        cargarRegistros();
        alert(`✅ Evaporadora #${numeroEquipo} del Nivel ${piso} registrada como "${estado}"`);
    }
}

function limpiarFormulario() {
    document.getElementById('piso').value = '';
    document.getElementById('numero-equipo').value = '';
    document.getElementById('ubicacion-especifica').value = '';
    document.getElementById('estado').value = 'encendido';
    document.getElementById('responsable').value = '';
    document.getElementById('notas').value = '';
}

// ============ REGISTRO RÁPIDO POR NIVEL ============
function actualizarMultiples() {
    document.getElementById('modal-rapido').style.display = 'block';
}

function cerrarModal() {
    document.getElementById('modal-rapido').style.display = 'none';
}

function aplicarRegistroRapido() {
    const nivel = document.getElementById('nivel-rapido').value;
    const estado = document.getElementById('estado-rapido').value;
    const responsable = document.getElementById('responsable-rapido').value;
    
    if (!nivel) {
        alert('❌ Selecciona un nivel');
        return;
    }
    
    if (!responsable.trim()) {
        alert('❌ Ingresa el nombre del responsable');
        return;
    }
    
    if (confirm(`¿Actualizar TODAS las evaporadoras del Nivel ${nivel} a "${estado}"?`)) {
        const registros = obtenerRegistros();
        const ahora = new Date();
        
        // Actualizar o crear registros para cada evaporadora del nivel
        for (let equipo = 1; equipo <= CONFIG.equiposPorNivel; equipo++) {
            const indiceExistente = registros.findIndex(
                r => r.piso == nivel && r.numeroEquipo == equipo
            );
            
            const registroActualizado = {
                piso: parseInt(nivel),
                numeroEquipo: equipo,
                ubicacionEspecifica: `Actualización masiva Nivel ${nivel}`,
                estado: estado,
                responsable: responsable.trim(),
                notas: `Registro rápido - ${estado}`,
                fecha: ahora.toISOString(),
                fechaFormateada: ahora.toLocaleString('es-ES')
            };
            
            if (indiceExistente !== -1) {
                registros[indiceExistente] = {
                    ...registros[indiceExistente],
                    ...registroActualizado,
                    id: registros[indiceExistente].id
                };
            } else {
                registros.unshift({
                    ...registroActualizado,
                    id: Date.now() + equipo
                });
            }
        }
        
        guardarRegistros(registros);
        cerrarModal();
        actualizarDashboard();
        cargarRegistros();
        alert(`✅ Nivel ${nivel} actualizado: 25 evaporadoras en estado "${estado}"`);
    }
}

// ============ CARGAR Y MOSTRAR REGISTROS ============
let paginaActual = 1;

function cargarRegistros(filtroTexto = '', filtroEstado = 'todos', filtroPiso = 'todos') {
    let registros = obtenerRegistros();
    
    // Aplicar filtros
    if (filtroTexto) {
        const texto = filtroTexto.toLowerCase();
        registros = registros.filter(r => 
            r.responsable.toLowerCase().includes(texto) ||
            r.ubicacionEspecifica.toLowerCase().includes(texto) ||
            r.notas.toLowerCase().includes(texto) ||
            `nivel ${r.piso}`.includes(texto) ||
            `evaporadora #${r.numeroEquipo}`.includes(texto)
        );
    }
    
    if (filtroEstado !== 'todos') {
        registros = registros.filter(r => r.estado === filtroEstado);
    }
    
    if (filtroPiso !== 'todos') {
        registros = registros.filter(r => r.piso == filtroPiso);
    }
    
    // Ordenar por fecha (más reciente primero) y luego por nivel y número
    registros.sort((a, b) => {
        if (a.piso === b.piso) {
            return a.numeroEquipo - b.numeroEquipo;
        }
        return b.fecha.localeCompare(a.fecha);
    });
    
    // Paginación
    const totalPaginas = Math.ceil(registros.length / CONFIG.itemsPorPagina);
    if (paginaActual > totalPaginas) paginaActual = totalPaginas || 1;
    
    const inicio = (paginaActual - 1) * CONFIG.itemsPorPagina;
    const fin = inicio + CONFIG.itemsPorPagina;
    const registrosPagina = registros.slice(inicio, fin);
    
    // Mostrar registros
    const listaRegistros = document.getElementById('lista-registros');
    
    if (registros.length === 0) {
        listaRegistros.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #7f8c8d;">
                <p style="font-size: 3em;">📋</p>
                <p>No hay registros que mostrar</p>
                <p style="font-size: 0.9em;">Comienza registrando evaporadoras en el formulario superior</p>
            </div>`;
    } else {
        let html = `<p style="margin-bottom: 10px; color: #7f8c8d;">
            Mostrando ${inicio + 1}-${Math.min(fin, registros.length)} de ${registros.length} registros
        </p>`;
        
        registrosPagina.forEach(registro => {
            html += crearHTMLRegistro(registro);
        });
        
        listaRegistros.innerHTML = html;
    }
    
    // Actualizar paginación
    actualizarPaginacion(totalPaginas);
}

function crearHTMLRegistro(registro) {
    const estadoClase = registro.estado;
    const estadoEmoji = {
        'encendido': '🟢',
        'apagado': '🔴',
        'mantenimiento': '🟡'
    };
    const estadoTexto = {
        'encendido': 'ENCENDIDO',
        'apagado': 'APAGADO',
        'mantenimiento': 'MANTENIMIENTO'
    };
    
    return `
        <div class="registro-item ${estadoClase}">
            <div class="registro-header">
                <span class="identificador">
                    Nivel ${registro.piso} - Evaporadora #${registro.numeroEquipo}
                </span>
                <span class="estado-badge ${estadoClase}">
                    ${estadoEmoji[estadoClase]} ${estadoTexto[estadoClase]}
                </span>
            </div>
            <div class="registro-detalles">
                ${registro.ubicacionEspecifica ? 
                    `<div><strong>Ubicación:</strong> ${registro.ubicacionEspecifica}</div>` : ''}
                <div><strong>Responsable:</strong> ${registro.responsable}</div>
                ${registro.notas ? 
                    `<div><strong>Notas:</strong> ${registro.notas}</div>` : ''}
                <div><strong>Registrado:</strong> ${registro.fechaFormateada}</div>
            </div>
            <div class="registro-acciones">
                <button onclick="cambiarEstado(${registro.id}, 'encendido')" 
                    style="background: ${registro.estado === 'encendido' ? '#c0392b' : '#e74c3c'}; color: white;">
                    🟢 Encender
                </button>
                <button onclick="cambiarEstado(${registro.id}, 'apagado')"
                    style="background: ${registro.estado === 'apagado' ? '#229954' : '#27ae60'}; color: white;">
                    🔴 Apagar
                </button>
                <button onclick="cambiarEstado(${registro.id}, 'mantenimiento')"
                    style="background: ${registro.estado === 'mantenimiento' ? '#d68910' : '#f39c12'}; color: white;">
                    🟡 Mantenimiento                </button>
                <button onclick="eliminarRegistro(${registro.id})"
                    style="background: #95a5a6; color: white;">
                    🗑️
                </button>
            </div>
        </div>
    `;
}

function actualizarPaginacion(totalPaginas) {
    const paginacion = document.getElementById('paginacion');
    
    if (totalPaginas <= 1) {
        paginacion.innerHTML = '';
        return;
    }
    
    let html = '';
    
    if (paginaActual > 1) {
        html += `<button onclick="cambiarPagina(${paginaActual - 1})">← Anterior</button>`;
    }
    
    for (let i = 1; i <= totalPaginas; i++) {
        html += `<button onclick="cambiarPagina(${i})" 
            class="${i === paginaActual ? 'activo' : ''}">${i}</button>`;
    }
    
    if (paginaActual < totalPaginas) {
        html += `<button onclick="cambiarPagina(${paginaActual + 1})">Siguiente →</button>`;
    }
    
    paginacion.innerHTML = html;
}

function cambiarPagina(pagina) {
    paginaActual = pagina;
    filtrarRegistros();
}

// ============ FUNCIONES DE FILTROS ============
function filtrarRegistros() {
    const filtroTexto = document.getElementById('busqueda').value;
    const filtroEstado = document.getElementById('filtro-estado').value;
    const filtroPiso = document.getElementById('filtro-piso').value;
    
    cargarRegistros(filtroTexto, filtroEstado, filtroPiso);
}

// ============ MODIFICAR REGISTROS ============
function cambiarEstado(id, nuevoEstado) {
    const registros = obtenerRegistros();
    const index = registros.findIndex(r => r.id === id);
    
    if (index !== -1) {
        const registro = registros[index];
        const estados = {
            'encendido': '🟢 ENCENDIDA',
            'apagado': '🔴 APAGADA',
            'mantenimiento': '🟡 EN MANTENIMIENTO'
        };
        
        registros[index].estado = nuevoEstado;
        registros[index].fechaActualizacion = new Date().toLocaleString('es-ES');
        
        guardarRegistros(registros);
        actualizarDashboard();
        cargarRegistros(
            document.getElementById('busqueda').value,
            document.getElementById('filtro-estado').value,
            document.getElementById('filtro-piso').value
        );
        
        // Mensaje silencioso (sin alert) - solo actualiza visualmente
        console.log(`✅ Evaporadora #${registro.numeroEquipo} Nivel ${registro.piso}: ${estados[nuevoEstado]}`);
    }
}

function eliminarRegistro(id) {
    if (confirm('¿Eliminar este registro? Se perderá la información de esta evaporadora.')) {
        const registros = obtenerRegistros();
        const nuevosRegistros = registros.filter(r => r.id !== id);
        guardarRegistros(nuevosRegistros);
        actualizarDashboard();
        cargarRegistros();
    }
}

function limpiarRegistrosVisibles() {
    const opciones = `
        ¿Qué deseas hacer?
        
        1. "Aceptar" - Eliminar TODOS los registros
        2. "Cancelar" - Volver sin cambios
        
        ⚠️ Esta acción NO se puede deshacer`;
    
    if (confirm(opciones)) {
        localStorage.removeItem('evaporadorasDomus');
        actualizarDashboard();
        cargarRegistros();
        alert('✅ Sistema reiniciado. Todos los registros eliminados.');
    }
}

// ============ EXPORTAR DATOS ============
function exportarDatos() {
    const registros = obtenerRegistros();
    
    if (registros.length === 0) {
        alert('No hay registros para exportar');
        return;
    }
    
    // Crear CSV con información completa
    let csv = 'Nivel,Evaporadora #,Ubicación,Estado,Responsable,Notas,Fecha Registro\n';
    
    // Ordenar por nivel y número
    registros.sort((a, b) => {
        if (a.piso === b.piso) {
            return a.numeroEquipo - b.numeroEquipo;
        }
        return a.piso - b.piso;
    });
    
    registros.forEach(r => {
        csv += `${r.piso},${r.numeroEquipo},"${r.ubicacionEspecifica || ''}","${r.estado}","${r.responsable}","${r.notas || ''}","${r.fechaFormateada}"\n`;
    });
    
    // Agregar resumen al final
    const totalEncendidos = registros.filter(r => r.estado === 'encendido').length;
    const totalApagados = registros.filter(r => r.estado === 'apagado').length;
    const totalMantenimiento = registros.filter(r => r.estado === 'mantenimiento').length;
    
    csv += `\nRESUMEN\n`;
    csv += `Total Registrados,${registros.length}\n`;
    csv += `Encendidos,${totalEncendidos}\n`;
    csv += `Apagados,${totalApagados}\n`;
    csv += `Mantenimiento,${totalMantenimiento}\n`;
    csv += `Sin Registrar,${CONFIG.totalEquipos - registros.length}\n`;
    
    // Descargar archivo
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Torre-Domus-Evaporadoras-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('📥 Datos exportados exitosamente con resumen incluido');
}

// Cerrar modal si se hace clic fuera de él
window.onclick = function(event) {
    const modal = document.getElementById('modal-rapido');
    if (event.target == modal) {
        cerrarModal();
    }
}