const express = require('express');
const cors = require('cors');
const pool = require('./database');
const { validarProducto, manejarError } = require('./validaciones');

const app = express();
const PORT = 3000;

// Permitir solicitudes de otros orígenes
app.use(cors());
// Permitir recibir JSON
app.use(express.json());

// ============ FUNCIONES DE PRODUCTOS ============

// Ver todos los productos
app.get('/api/productos', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT id, nombre, descripcion, precio, cantidad, categoria, DATE(fecha_creacion) as fecha_creacion, DATE(fecha_actualizacion) as fecha_actualizacion FROM productos ORDER BY id DESC'
    );
    connection.release();

    res.json({
      success: true,
      data: rows,
      total: rows.length
    });
  } catch (error) {
    manejarError(res, 500, 'Error al obtener productos', error);
  }
});

// Ver detalles de un producto específico
app.get('/api/productos/:id', async (req, res) => {
  const { id } = req.params;

  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return manejarError(res, 400, 'ID debe ser un número entero positivo');
  }

  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT * FROM productos WHERE id = ?', [id]);
    connection.release();

    if (rows.length === 0) {
      return manejarError(res, 404, 'Producto no encontrado');
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    manejarError(res, 500, 'Error al obtener producto', error);
  }
});

// Crear un nuevo producto
app.post('/api/productos', async (req, res) => {
  const { nombre, descripcion, precio, cantidad, categoria } = req.body;

  // Validar que los datos sean correctos
  const validacion = validarProducto({ nombre, descripcion, precio, cantidad, categoria });
  if (!validacion.valido) {
    return manejarError(res, 400, validacion.errores.join(', '));
  }

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO productos (nombre, descripcion, precio, cantidad, categoria) VALUES (?, ?, ?, ?, ?)',
      [nombre, descripcion, precio, cantidad, categoria]
    );

    const [rows] = await connection.query('SELECT * FROM productos WHERE id = ?', [result.insertId]);
    connection.release();

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      data: rows[0]
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return manejarError(res, 400, 'El nombre del producto ya existe');
    }
    manejarError(res, 500, 'Error al crear producto', error);
  }
});

// Editar un producto existente
app.put('/api/productos/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, cantidad, categoria } = req.body;

  // Validar que el ID es correcto
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return manejarError(res, 400, 'ID debe ser un número entero positivo');
  }

  // Validar que los datos sean correctos
  const validacion = validarProducto({ nombre, descripcion, precio, cantidad, categoria });
  if (!validacion.valido) {
    return manejarError(res, 400, validacion.errores.join(', '));
  }

  try {
    const connection = await pool.getConnection();

    // Verificar que el producto existe
    const [existente] = await connection.query('SELECT nombre FROM productos WHERE id = ?', [id]);
    if (existente.length === 0) {
      connection.release();
      return manejarError(res, 404, 'Producto no encontrado');
    }

    // Si el nombre cambió, verificar que no exista otro producto con ese nombre
    if (nombre !== existente[0].nombre) {
      const [duplicado] = await connection.query(
        'SELECT id FROM productos WHERE nombre = ? AND id != ?',
        [nombre, id]
      );
      if (duplicado.length > 0) {
        connection.release();
        return manejarError(res, 400, 'El nombre del producto ya existe en otro producto');
      }
    }

    await connection.query(
      'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, cantidad = ?, categoria = ? WHERE id = ?',
      [nombre, descripcion, precio, cantidad, categoria, id]
    );

    const [rows] = await connection.query('SELECT * FROM productos WHERE id = ?', [id]);
    connection.release();

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      data: rows[0]
    });
  } catch (error) {
    manejarError(res, 500, 'Error al actualizar producto', error);
  }
});

// Eliminar un producto
app.delete('/api/productos/:id', async (req, res) => {
  const { id } = req.params;

  // Validar que el ID es correcto
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return manejarError(res, 400, 'ID debe ser un número entero positivo');
  }

  try {
    const connection = await pool.getConnection();

    // Verificar que el producto existe antes de borrarlo
    const [producto] = await connection.query('SELECT nombre FROM productos WHERE id = ?', [id]);
    if (producto.length === 0) {
      connection.release();
      return manejarError(res, 404, 'Producto no encontrado');
    }

    await connection.query('DELETE FROM productos WHERE id = ?', [id]);
    connection.release();

    res.json({
      success: true,
      message: `Producto "${producto[0].nombre}" eliminado exitosamente`,
      deletedId: id
    });
  } catch (error) {
    manejarError(res, 500, 'Error al eliminar producto', error);
  }
});


// Buscar productos por nombre, descripción o categoría
app.get('/api/productos/buscar/:termino', async (req, res) => {
  const { termino } = req.params;
  
  // El término debe tener al menos 2 caracteres
  if (termino.length < 2) {
    return manejarError(res, 400, 'El término debe tener al menos 2 caracteres');
  }

  try {
    const connection = await pool.getConnection();
    // Buscar coincidencias en nombre, descripción y categoría
    const busqueda = `%${termino}%`;
    const [rows] = await connection.query(
      'SELECT * FROM productos WHERE nombre LIKE ? OR descripcion LIKE ? OR categoria LIKE ? ORDER BY id DESC',
      [busqueda, busqueda, busqueda]
    );
    connection.release();

    res.json({ success: true, data: rows, total: rows.length });
  } catch (error) {
    manejarError(res, 500, 'Error en búsqueda', error);
  }
});

// Ver estadísticas del inventario (totales y promedios)
app.get('/api/estadisticas', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    // Calcular totales y promedios de productos
    const [rows] = await connection.query(
      'SELECT COUNT(*) as total_productos, SUM(cantidad) as cantidad_total, AVG(precio) as precio_promedio, MIN(precio) as precio_minimo, MAX(precio) as precio_maximo FROM productos'
    );
    connection.release();

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    manejarError(res, 500, 'Error al obtener estadísticas', error);
  }
});

// Si la ruta no existe, devolver error 404
app.use((req, res) => {
  manejarError(res, 404, 'Ruta no encontrada');
});

// Manejar errores del servidor
app.use((err, req, res, next) => {
  console.error('Error:', err);
  manejarError(res, 500, 'Error interno del servidor');
});

// Iniciar el servidor en el puerto 3000
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`📚 Documentación: http://localhost:${PORT}/api/productos\n`);
});

module.exports = app;

module.exports = app;
