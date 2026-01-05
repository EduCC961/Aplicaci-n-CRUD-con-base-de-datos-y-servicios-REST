// Validar que los datos del producto sean correctos
function validarProducto(producto) {
  const errores = [];

  // El nombre es obligatorio y debe tener al menos 3 caracteres
  if (!producto.nombre || producto.nombre.trim().length < 3) {
    errores.push('Nombre debe tener al menos 3 caracteres');
  }

  // El precio es obligatorio y debe ser mayor a 0
  if (!producto.precio || Number(producto.precio) <= 0) {
    errores.push('Precio debe ser mayor a 0');
  }

  // La cantidad es obligatoria y no puede ser negativa
  if (producto.cantidad === undefined || producto.cantidad < 0) {
    errores.push('Cantidad no puede ser negativa');
  }

  return {
    valido: errores.length === 0,
    errores
  };
}

// Manejar errores y enviar respuesta al cliente
function manejarError(res, status, mensaje, error = null) {
  // Si hay un error, imprimirlo en la consola para debugging
  if (error) console.error(error);
  // Devolver respuesta JSON con el error
  res.status(status).json({ success: false, message: mensaje });
}

module.exports = {
  validarProducto,
  manejarError
};
