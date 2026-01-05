// Validación de producto
function validarProducto(producto) {
  const errores = [];

  // Validar nombre
  if (!producto.nombre || typeof producto.nombre !== 'string') {
    errores.push('Nombre es requerido y debe ser texto');
  } else if (producto.nombre.trim().length < 3) {
    errores.push('Nombre debe tener al menos 3 caracteres');
  } else if (producto.nombre.length > 100) {
    errores.push('Nombre no puede exceder 100 caracteres');
  }

  // Validar descripción
  if (producto.descripcion && typeof producto.descripcion !== 'string') {
    errores.push('Descripción debe ser texto');
  } else if (producto.descripcion && producto.descripcion.length > 500) {
    errores.push('Descripción no puede exceder 500 caracteres');
  }

  // Validar precio
  if (producto.precio === undefined || producto.precio === null) {
    errores.push('Precio es requerido');
  } else if (isNaN(producto.precio) || Number(producto.precio) <= 0) {
    errores.push('Precio debe ser un número mayor a 0');
  } else if (Number(producto.precio) > 999999.99) {
    errores.push('Precio es demasiado alto');
  }

  // Validar cantidad
  if (producto.cantidad === undefined || producto.cantidad === null) {
    errores.push('Cantidad es requerida');
  } else if (!Number.isInteger(Number(producto.cantidad)) || Number(producto.cantidad) < 0) {
    errores.push('Cantidad debe ser un número entero no negativo');
  } else if (Number(producto.cantidad) > 1000000) {
    errores.push('Cantidad es demasiado alta');
  }

  // Validar categoría
  if (producto.categoria && typeof producto.categoria !== 'string') {
    errores.push('Categoría debe ser texto');
  } else if (producto.categoria && producto.categoria.length > 50) {
    errores.push('Categoría no puede exceder 50 caracteres');
  }

  return {
    valido: errores.length === 0,
    errores
  };
}

// Manejo centralizado de errores
function manejarError(res, statusCode, mensaje, error = null) {
  console.error(`[${statusCode}] ${mensaje}`, error || '');
  
  res.status(statusCode).json({
    success: false,
    error: mensaje,
    statusCode
  });
}

module.exports = {
  validarProducto,
  manejarError
};
