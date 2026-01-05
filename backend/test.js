const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Colores para consola
const colores = {
  reset: '\x1b[0m',
  verde: '\x1b[32m',
  rojo: '\x1b[31m',
  amarillo: '\x1b[33m',
  azul: '\x1b[34m'
};

// Helper para hacer peticiones HTTP
function hacerPeticion(metodo, ruta, datos = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(ruta, BASE_URL);
    const opciones = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: metodo,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(opciones, (res) => {
      let respuesta = '';
      res.on('data', chunk => respuesta += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: respuesta ? JSON.parse(respuesta) : null
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: respuesta
          });
        }
      });
    });

    req.on('error', reject);
    if (datos) req.write(JSON.stringify(datos));
    req.end();
  });
}

// Función para imprimir resultados
function imprimirResultado(nombre, pasó, detalles = '') {
  const icono = pasó ? `${colores.verde}✓${colores.reset}` : `${colores.rojo}✗${colores.reset}`;
  console.log(`${icono} ${nombre} ${detalles}`);
}

// Suite de pruebas
async function ejecutarPruebas() {
  console.log(`\n${colores.azul}========== PRUEBAS FUNCIONALES ==========\n${colores.reset}`);

  let pruebas_pasadas = 0;
  let pruebas_fallidas = 0;
  let productoCreado = null;

  try {
    // TEST 1: Obtener todos los productos
    console.log(`${colores.amarillo}1. Prueba: GET /api/productos${colores.reset}`);
    let res = await hacerPeticion('GET', '/api/productos');
    let pasó = res.status === 200 && res.body.success === true;
    imprimirResultado('Obtener lista de productos', pasó, `(${res.body.total || 0} productos)`);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;

    // TEST 2: Crear un nuevo producto
    console.log(`\n${colores.amarillo}2. Prueba: POST /api/productos${colores.reset}`);
    const nuevoProducto = {
      nombre: `Producto Test ${Date.now()}`,
      descripcion: 'Producto para pruebas',
      precio: 99.99,
      cantidad: 5,
      categoria: 'Test'
    };
    res = await hacerPeticion('POST', '/api/productos', nuevoProducto);
    pasó = res.status === 201 && res.body.success === true && res.body.data?.id;
    imprimirResultado('Crear producto válido', pasó, `(ID: ${res.body.data?.id})`);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;
    productoCreado = res.body.data;

    // TEST 3: Validación de producto (nombre vacío)
    console.log(`\n${colores.amarillo}3. Prueba: Validación POST${colores.reset}`);
    res = await hacerPeticion('POST', '/api/productos', {
      nombre: '',
      precio: 50,
      cantidad: 1
    });
    pasó = res.status === 400 && res.body.success === false;
    imprimirResultado('Rechazar producto con datos inválidos', pasó);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;

    // TEST 4: Obtener producto por ID
    if (productoCreado) {
      console.log(`\n${colores.amarillo}4. Prueba: GET /api/productos/:id${colores.reset}`);
      res = await hacerPeticion('GET', `/api/productos/${productoCreado.id}`);
      pasó = res.status === 200 && res.body.success === true && res.body.data?.id === productoCreado.id;
      imprimirResultado('Obtener producto por ID', pasó);
      pasó ? pruebas_pasadas++ : pruebas_fallidas++;

      // TEST 5: Actualizar producto
      console.log(`\n${colores.amarillo}5. Prueba: PUT /api/productos/:id${colores.reset}`);
      const productoActualizado = {
        nombre: productoCreado.nombre,
        descripcion: 'Descripción actualizada',
        precio: 149.99,
        cantidad: 10,
        categoria: 'Actualizado'
      };
      res = await hacerPeticion('PUT', `/api/productos/${productoCreado.id}`, productoActualizado);
      pasó = res.status === 200 && res.body.success === true && res.body.data?.precio === 149.99;
      imprimirResultado('Actualizar producto', pasó, `(Nuevo precio: $${res.body.data?.precio})`);
      pasó ? pruebas_pasadas++ : pruebas_fallidas++;

      // TEST 6: Eliminar producto
      console.log(`\n${colores.amarillo}6. Prueba: DELETE /api/productos/:id${colores.reset}`);
      res = await hacerPeticion('DELETE', `/api/productos/${productoCreado.id}`);
      pasó = res.status === 200 && res.body.success === true;
      imprimirResultado('Eliminar producto', pasó);
      pasó ? pruebas_pasadas++ : pruebas_fallidas++;
    }

    // TEST 7: Obtener producto eliminado (debe fallar)
    console.log(`\n${colores.amarillo}7. Prueba: GET producto eliminado${colores.reset}`);
    res = await hacerPeticion('GET', `/api/productos/${productoCreado?.id}`);
    pasó = res.status === 404 && res.body.success === false;
    imprimirResultado('Producto eliminado no encontrado', pasó);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;

    // TEST 8: Búsqueda
    console.log(`\n${colores.amarillo}8. Prueba: GET /api/productos/buscar/:termino${colores.reset}`);
    res = await hacerPeticion('GET', '/api/productos/buscar/laptop');
    pasó = res.status === 200 && res.body.success === true && Array.isArray(res.body.data);
    imprimirResultado('Búsqueda de productos', pasó, `(${res.body.total || 0} resultados)`);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;

    // TEST 9: Estadísticas
    console.log(`\n${colores.amarillo}9. Prueba: GET /api/estadisticas${colores.reset}`);
    res = await hacerPeticion('GET', '/api/estadisticas');
    pasó = res.status === 200 && res.body.success === true && res.body.data?.total_productos;
    imprimirResultado('Obtener estadísticas', pasó, 
      `(${res.body.data?.total_productos} productos)`);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;

    // TEST 10: Ruta inválida
    console.log(`\n${colores.amarillo}10. Prueba: Ruta inválida${colores.reset}`);
    res = await hacerPeticion('GET', '/ruta/inexistente');
    pasó = res.status === 404;
    imprimirResultado('Manejo de ruta inválida', pasó);
    pasó ? pruebas_pasadas++ : pruebas_fallidas++;

  } catch (error) {
    console.error(`\n${colores.rojo}Error al ejecutar pruebas: ${error.message}${colores.reset}`);
    console.error('¿Está el servidor ejecutándose en http://localhost:3000?\n');
    process.exit(1);
  }

  // Resumen
  console.log(`\n${colores.azul}========== RESUMEN DE PRUEBAS ==========${colores.reset}`);
  console.log(`${colores.verde}✓ Pasadas: ${pruebas_pasadas}${colores.reset}`);
  console.log(`${colores.rojo}✗ Fallidas: ${pruebas_fallidas}${colores.reset}`);
  console.log(`Total: ${pruebas_pasadas + pruebas_fallidas}\n`);

  process.exit(pruebas_fallidas > 0 ? 1 : 0);
}

// Ejecutar pruebas
ejecutarPruebas();
