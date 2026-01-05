const mysql = require('mysql2/promise');

// Configurar conexión a MySQL
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'admin',
  database: 'tienda',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Crear la tabla de productos si no existe
async function inicializarBD() {
  const connection = await pool.getConnection();
  try {
    // Crear tabla con estructura
    await connection.query(`
      CREATE TABLE IF NOT EXISTS productos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL UNIQUE,
        descripcion VARCHAR(500),
        precio DECIMAL(10, 2) NOT NULL CHECK(precio > 0),
        cantidad INT NOT NULL CHECK(cantidad >= 0),
        categoria VARCHAR(50),
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Tabla productos lista');

    // Verificar si hay productos de ejemplo
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM productos');
    
    if (rows[0].count === 0) {
      // Agregar 5 productos de ejemplo
      const ejemplos = [
        ['Laptop Dell', 'Laptop 15 pulgadas Intel i7', 899.99, 10, 'Electrónica'],
        ['Mouse Logitech', 'Mouse inalámbrico', 25.99, 50, 'Accesorios'],
        ['Teclado Mecánico', 'Teclado RGB', 79.99, 30, 'Accesorios'],
        ['Monitor Samsung', 'Monitor 27" Full HD', 249.99, 15, 'Electrónica'],
        ['Webcam HD', 'Webcam 1080p', 39.99, 25, 'Accesorios']
      ];

      for (const ejemplo of ejemplos) {
        await connection.query(
          'INSERT INTO productos (nombre, descripcion, precio, cantidad, categoria) VALUES (?, ?, ?, ?, ?)',
          ejemplo
        );
      }
      console.log('✓ Productos de ejemplo agregados');
    }
  } catch (error) {
    console.error('Error en la base de datos:', error.message);
  } finally {
    connection.release();
  }
}

// Iniciar la base de datos cuando se carga el módulo
inicializarBD();

module.exports = pool;
