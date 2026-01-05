// ==================== CONFIGURACIÓN ====================

const API_URL = 'http://localhost:3000/api';
let modoEdicion = false;
let idProductoEdicion = null;
let busquedaActiva = false;

// ==================== ELEMENTOS DEL DOM ====================

const formulario = document.getElementById('formularioProducto');
const tablaProductos = document.getElementById('tablaProductos');
const inputNombre = document.getElementById('nombre');
const inputDescripcion = document.getElementById('descripcion');
const inputPrecio = document.getElementById('precio');
const inputCantidad = document.getElementById('cantidad');
const inputCategoria = document.getElementById('categoria');
const inputBusqueda = document.getElementById('busqueda');
const btnGuardar = document.getElementById('btnGuardar');
const btnLimpiar = document.getElementById('btnLimpiar');
const btnCancelar = document.getElementById('btnCancelar');
const btnBuscar = document.getElementById('btnBuscar');
const btnRecargar = document.getElementById('btnRecargar');
const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');
const statusIndicator = document.getElementById('statusIndicator');
const mensajeDiv = document.getElementById('mensaje');
const contadorProductos = document.getElementById('contadorProductos');
const estadisticasDiv = document.getElementById('estadisticas');
const modalDetalles = document.getElementById('modalDetalles');
const modalConfirmacion = document.getElementById('modalConfirmacion');
const btnConfirmar = document.getElementById('btnConfirmar');
const btnCancelarModal = document.getElementById('btnCancelarModal');

// ==================== FUNCIONES UTILITARIAS ====================

// Verificar conexión con API
async function verificarConexion() {
  try {
    const response = await fetch(`${API_URL}/productos`, { method: 'GET' });
    if (response.ok) {
      statusIndicator.textContent = '● Conectado';
      statusIndicator.className = 'status-online';
      return true;
    }
  } catch (error) {
    statusIndicator.textContent = '● Desconectado';
    statusIndicator.className = 'status-offline';
    return false;
  }
}

// Mostrar mensaje
function mostrarMensaje(mensaje, tipo = 'info', duracion = 4000) {
  mensajeDiv.textContent = mensaje;
  mensajeDiv.className = `mensaje ${tipo}`;
  mensajeDiv.style.display = 'flex';

  if (duracion > 0) {
    setTimeout(() => {
      mensajeDiv.style.display = 'none';
    }, duracion);
  }
}

// Limpiar errores
function limpiarErrores() {
  document.querySelectorAll('.error').forEach(el => {
    el.textContent = '';
    el.classList.remove('show');
  });
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.classList.remove('error');
  });
}

// Mostrar error
function mostrarError(campo, mensaje) {
  const errorEl = document.getElementById(`error${campo.charAt(0).toUpperCase() + campo.slice(1)}`);
  const inputEl = document.getElementById(campo);
  
  if (errorEl) {
    errorEl.textContent = mensaje;
    errorEl.classList.add('show');
  }
  if (inputEl) {
    inputEl.classList.add('error');
  }
}

// Validar formulario
function validarFormulario() {
  limpiarErrores();
  let esValido = true;

  const nombre = inputNombre.value.trim();
  if (!nombre || nombre.length < 3) {
    mostrarError('nombre', 'Nombre debe tener al menos 3 caracteres');
    esValido = false;
  }
  if (nombre.length > 100) {
    mostrarError('nombre', 'Nombre no puede exceder 100 caracteres');
    esValido = false;
  }

  const descripcion = inputDescripcion.value.trim();
  if (descripcion && descripcion.length > 500) {
    mostrarError('descripcion', 'Descripción no puede exceder 500 caracteres');
    esValido = false;
  }

  const precio = parseFloat(inputPrecio.value);
  if (isNaN(precio) || precio <= 0) {
    mostrarError('precio', 'Precio debe ser mayor a 0');
    esValido = false;
  }

  const cantidad = parseInt(inputCantidad.value);
  if (isNaN(cantidad) || cantidad < 0) {
    mostrarError('cantidad', 'Cantidad debe ser un número no negativo');
    esValido = false;
  }

  return esValido;
}

// Obtener datos del formulario
function obtenerDatosFormulario() {
  return {
    nombre: inputNombre.value.trim(),
    descripcion: inputDescripcion.value.trim() || null,
    precio: parseFloat(inputPrecio.value),
    cantidad: parseInt(inputCantidad.value),
    categoria: inputCategoria.value || null
  };
}

// Limpiar formulario
function limpiarFormulario() {
  formulario.reset();
  limpiarErrores();
  modoEdicion = false;
  idProductoEdicion = null;
  document.getElementById('formTitle').textContent = 'Crear Producto';
  btnGuardar.textContent = '💾 Crear Producto';
  btnCancelar.style.display = 'none';
}

// ==================== OPERACIONES CRUD ====================

// GET - Obtener todos los productos
async function cargarProductos() {
  try {
    tablaProductos.innerHTML = '<tr class="cargando"><td colspan="7">Cargando productos...</td></tr>';
    
    const response = await fetch(`${API_URL}/productos`);
    if (!response.ok) throw new Error('Error al cargar productos');

    const datos = await response.json();
    
    if (datos.success && datos.data.length > 0) {
      mostrarTabla(datos.data);
      contadorProductos.textContent = `Total: ${datos.total} producto${datos.total !== 1 ? 's' : ''}`;
    } else {
      tablaProductos.innerHTML = '<tr class="vacio"><td colspan="7">No hay productos. ¡Crea uno nuevo!</td></tr>';
      contadorProductos.textContent = 'Total: 0 productos';
    }
  } catch (error) {
    console.error('Error:', error);
    tablaProductos.innerHTML = '<tr class="vacio"><td colspan="7">Error al cargar productos</td></tr>';
    mostrarMensaje('Error al cargar productos', 'error');
  }
}

// GET - Buscar productos
async function buscarProductos() {
  const termino = inputBusqueda.value.trim();
  
  if (!termino) {
    mostrarMensaje('Ingresa un término de búsqueda', 'warning');
    return;
  }

  if (termino.length < 2) {
    mostrarMensaje('El término debe tener al menos 2 caracteres', 'warning');
    return;
  }

  try {
    tablaProductos.innerHTML = '<tr class="cargando"><td colspan="7">Buscando...</td></tr>';
    
    const response = await fetch(`${API_URL}/productos/buscar/${encodeURIComponent(termino)}`);
    if (!response.ok) throw new Error('Error en búsqueda');

    const datos = await response.json();
    busquedaActiva = true;

    if (datos.success && datos.data.length > 0) {
      mostrarTabla(datos.data);
      contadorProductos.textContent = `Resultados: ${datos.total} producto${datos.total !== 1 ? 's' : ''}`;
      mostrarMensaje(`Se encontraron ${datos.total} producto${datos.total !== 1 ? 's' : ''}`, 'success');
    } else {
      tablaProductos.innerHTML = '<tr class="vacio"><td colspan="7">No se encontraron productos</td></tr>';
      contadorProductos.textContent = 'Resultados: 0 productos';
      mostrarMensaje('No se encontraron productos', 'info');
    }
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('Error en la búsqueda', 'error');
  }
}

// Mostrar tabla
function mostrarTabla(productos) {
  tablaProductos.innerHTML = productos.map(producto => `
    <tr>
      <td><strong>#${producto.id}</strong></td>
      <td>${producto.nombre}</td>
      <td>${producto.categoria || 'Sin categoría'}</td>
      <td>$${parseFloat(producto.precio).toFixed(2)}</td>
      <td>${producto.cantidad} un.</td>
      <td>$${(parseFloat(producto.precio) * producto.cantidad).toFixed(2)}</td>
      <td>
        <div class="acciones">
          <button class="btn-tabla btn-ver" onclick="verDetalles(${producto.id})">👁️ Ver</button>
          <button class="btn-tabla btn-editar" onclick="editarProducto(${producto.id})">✏️ Editar</button>
          <button class="btn-tabla btn-eliminar" onclick="confirmarEliminacion(${producto.id}, '${producto.nombre}')">🗑️ Eliminar</button>
        </div>
      </td>
    </tr>
  `).join('');
}

// POST - Crear producto
async function crearProducto() {
  if (!validarFormulario()) return;

  const datos = obtenerDatosFormulario();

  try {
    btnGuardar.disabled = true;
    const response = await fetch(`${API_URL}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });

    const resultado = await response.json();

    if (response.ok) {
      mostrarMensaje(`✓ Producto "${datos.nombre}" creado exitosamente`, 'success');
      limpiarFormulario();
      cargarProductos();
    } else {
      mostrarMensaje(resultado.error || 'Error al crear producto', 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('Error al crear producto', 'error');
  } finally {
    btnGuardar.disabled = false;
  }
}

// GET - Ver detalles
async function verDetalles(id) {
  try {
    const response = await fetch(`${API_URL}/productos/${id}`);
    if (!response.ok) throw new Error('Producto no encontrado');

    const datos = await response.json();
    const producto = datos.data;

    const detallesHTML = `
      <div class="detalles">
        <div class="detalle-item">
          <span class="detalle-label">ID</span>
          <span class="detalle-valor">#${producto.id}</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Nombre</span>
          <span class="detalle-valor">${producto.nombre}</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Categoría</span>
          <span class="detalle-valor">${producto.categoria || 'Sin categoría'}</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Precio</span>
          <span class="detalle-valor">$${parseFloat(producto.precio).toFixed(2)}</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Cantidad</span>
          <span class="detalle-valor">${producto.cantidad} unidades</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Valor Total Stock</span>
          <span class="detalle-valor">$${(parseFloat(producto.precio) * producto.cantidad).toFixed(2)}</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Fecha Creación</span>
          <span class="detalle-valor">${producto.fecha_creacion || 'N/A'}</span>
        </div>
        <div class="detalle-item">
          <span class="detalle-label">Última Actualización</span>
          <span class="detalle-valor">${producto.fecha_actualizacion || 'N/A'}</span>
        </div>
        ${producto.descripcion ? `
          <div class="detalle-item" style="grid-column: 1 / -1;">
            <span class="detalle-label">Descripción</span>
            <span class="detalle-valor">${producto.descripcion}</span>
          </div>
        ` : ''}
      </div>
    `;

    document.getElementById('detallesProducto').innerHTML = detallesHTML;
    modalDetalles.classList.add('show');
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('Error al cargar detalles', 'error');
  }
}

// GET - Editar producto
async function editarProducto(id) {
  try {
    const response = await fetch(`${API_URL}/productos/${id}`);
    if (!response.ok) throw new Error('Producto no encontrado');

    const datos = await response.json();
    const producto = datos.data;

    inputNombre.value = producto.nombre;
    inputDescripcion.value = producto.descripcion || '';
    inputPrecio.value = producto.precio;
    inputCantidad.value = producto.cantidad;
    inputCategoria.value = producto.categoria || '';

    modoEdicion = true;
    idProductoEdicion = id;
    document.getElementById('formTitle').textContent = 'Editar Producto';
    btnGuardar.textContent = '✏️ Actualizar Producto';
    btnCancelar.style.display = 'block';

    inputNombre.focus();
    window.scrollTo(0, 0);
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('Error al cargar producto', 'error');
  }
}

// PUT - Actualizar producto
async function actualizarProducto() {
  if (!validarFormulario()) return;

  const datos = obtenerDatosFormulario();

  try {
    btnGuardar.disabled = true;
    const response = await fetch(`${API_URL}/productos/${idProductoEdicion}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });

    const resultado = await response.json();

    if (response.ok) {
      mostrarMensaje(`✓ Producto "${datos.nombre}" actualizado exitosamente`, 'success');
      limpiarFormulario();
      cargarProductos();
    } else {
      mostrarMensaje(resultado.error || 'Error al actualizar', 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('Error al actualizar producto', 'error');
  } finally {
    btnGuardar.disabled = false;
  }
}

// DELETE - Confirmar eliminación
function confirmarEliminacion(id, nombre) {
  document.getElementById('mensajeConfirmacion').textContent = 
    `¿Está seguro de que desea eliminar el producto "${nombre}"? Esta acción no se puede deshacer.`;
  
  modalConfirmacion.classList.add('show');
  btnConfirmar.onclick = () => eliminarProducto(id);
}

// DELETE - Eliminar producto
async function eliminarProducto(id) {
  try {
    btnConfirmar.disabled = true;
    const response = await fetch(`${API_URL}/productos/${id}`, {
      method: 'DELETE'
    });

    const resultado = await response.json();

    if (response.ok) {
      mostrarMensaje(resultado.message, 'success');
      modalConfirmacion.classList.remove('show');
      cargarProductos();
    } else {
      mostrarMensaje(resultado.error || 'Error al eliminar', 'error');
    }
  } catch (error) {
    console.error('Error:', error);
    mostrarMensaje('Error al eliminar producto', 'error');
  } finally {
    btnConfirmar.disabled = false;
  }
}

// Cargar estadísticas
async function cargarEstadisticas() {
  try {
    const response = await fetch(`${API_URL}/estadisticas`);
    const datos = await response.json();

    if (datos.success) {
      const stats = datos.data;
      estadisticasDiv.innerHTML = `
        Total: ${stats.total_productos} | 
        Stock: ${Math.round(stats.cantidad_total || 0)} | 
        Promedio: $${parseFloat(stats.precio_promedio || 0).toFixed(2)}
      `;
    }
  } catch (error) {
    console.error('Error al cargar estadísticas:', error);
  }
}

// ==================== EVENT LISTENERS ====================

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  if (modoEdicion) {
    actualizarProducto();
  } else {
    crearProducto();
  }
});

btnLimpiar.addEventListener('click', () => {
  limpiarFormulario();
});

btnCancelar.addEventListener('click', () => {
  limpiarFormulario();
});

btnBuscar.addEventListener('click', () => {
  buscarProductos();
});

inputBusqueda.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    buscarProductos();
  }
});

btnRecargar.addEventListener('click', () => {
  inputBusqueda.value = '';
  busquedaActiva = false;
  cargarProductos();
  cargarEstadisticas();
});

btnLimpiarFiltros.addEventListener('click', () => {
  inputBusqueda.value = '';
  busquedaActiva = false;
  cargarProductos();
});

// Cerrar modales
modalDetalles.querySelector('.cerrar').addEventListener('click', () => {
  modalDetalles.classList.remove('show');
});

btnCancelarModal.addEventListener('click', () => {
  modalConfirmacion.classList.remove('show');
});

window.addEventListener('click', (e) => {
  if (e.target === modalDetalles) {
    modalDetalles.classList.remove('show');
  }
  if (e.target === modalConfirmacion) {
    modalConfirmacion.classList.remove('show');
  }
});

// ==================== INICIALIZACIÓN ====================

async function inicializar() {
  verificarConexion();
  cargarProductos();
  cargarEstadisticas();
  
  // Recargar estadísticas cada 30 segundos
  setInterval(cargarEstadisticas, 30000);
  
  // Verificar conexión cada 10 segundos
  setInterval(verificarConexion, 10000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializar);
} else {
  inicializar();
}
