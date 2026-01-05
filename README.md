# 📦 Gestión de Productos - API REST + MySQL

API REST CRUD con **MySQL**, validación de datos e interfaz responsiva.

## ✨ Características

- CRUD completo (Create, Read, Update, Delete)
- 7 endpoints REST
- Validación cliente-servidor
- **Base de datos MySQL**
- Interfaz responsiva
- Búsqueda en tiempo real
- 10 pruebas funcionales

## 🔧 Requisitos

- Node.js 14+
- MySQL 5.7+
- Usuario: `root`
- Contraseña: `admin`
- Base de datos: `tienda`

## 🚀 Instalación

### 1. Crear base de datos MySQL

```sql
CREATE DATABASE tienda;
```

### 2. Instalar dependencias

```bash
cd backend
npm install
```

## ▶️ Ejecutar

**Terminal 1:**
```bash
cd backend
node server.js
```

**Terminal 2:**
```bash
cd frontend
python -m http.server 8000
```

Abre: `http://localhost:8000`

## 🔌 Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/productos` | Listar todos |
| GET | `/api/productos/:id` | Obtener uno |
| POST | `/api/productos` | Crear |
| PUT | `/api/productos/:id` | Actualizar |
| DELETE | `/api/productos/:id` | Eliminar |
| GET | `/api/productos/buscar/:term` | Buscar |
| GET | `/api/estadisticas` | Estadísticas |

## 🗄️ Base de Datos MySQL

Tabla `productos` creada automáticamente:

```sql
CREATE TABLE productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion VARCHAR(500),
  precio DECIMAL(10, 2) NOT NULL CHECK(precio > 0),
  cantidad INT NOT NULL CHECK(cantidad >= 0),
  categoria VARCHAR(50),
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)
```

## ✅ Validaciones

| Campo | Reglas |
|-------|--------|
| Nombre | Requerido, 3-100 caracteres, único |
| Precio | Requerido, mayor a 0 |
| Cantidad | Requerido, entero no-negativo |
| Descripción | Opcional, máx 500 caracteres |
| Categoría | Opcional, máx 50 caracteres |

## 🧪 Pruebas

```bash
cd backend
node test.js
```

10 pruebas funcionales incluidas.

## 📝 Ejemplo

```javascript
// Crear
fetch('http://localhost:3000/api/productos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nombre: 'Laptop',
    precio: 899.99,
    cantidad: 10
  })
})

// Obtener
fetch('http://localhost:3000/api/productos')
  .then(r => r.json())
  .then(d => console.log(d))
```

## 🛠️ Tech Stack

- Backend: Node.js, Express, **MySQL2**, CORS
- Frontend: HTML5, CSS3, JavaScript (Fetch API)
- BD: MySQL 5.7+

## 📄 Licencia

MIT
