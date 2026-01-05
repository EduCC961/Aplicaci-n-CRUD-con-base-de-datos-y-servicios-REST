# Gestión de Productos

Una aplicación completa para gestionar productos con **Node.js**, **Angular** y **MySQL**.

## ¿Qué es?

Es una aplicación web donde puedes:
- **Agregar** nuevos productos
- **Ver** todos los productos
- **Editar** productos existentes
- **Eliminar** productos
- **Buscar** productos
- Ver **estadísticas** del inventario

## Tecnologías usadas

**Backend (servidor):**
- Node.js (JavaScript en el servidor)
- Express.js (framework para crear APIs)
- MySQL (base de datos)

**Frontend (página web):**
- Angular 20 (framework para crear interfaces)
- TypeScript (JavaScript mejorado)
- CSS3 (estilos y animaciones)

## Requisitos antes de empezar

Necesitas tener instalado:
- **Node.js** (versión 18 o superior)
- **MySQL** (base de datos)
- **npm** (gestor de paquetes)

También necesitas una base de datos MySQL llamada `tienda` con usuario `root` y contraseña `admin`.

## ¿Cómo instalar?

### Paso 1: Crear la base de datos

Abre MySQL y ejecuta:

```sql
CREATE DATABASE tienda;
```

### Paso 2: Descargar el proyecto

```bash
git clone [url-del-proyecto]
cd "Api Rest"
```

### Paso 3: Instalar el Backend

```bash
cd backend
npm install
node server.js
```

El servidor estará en `http://localhost:3000`

### Paso 4: Instalar el Frontend

Abre otra terminal y ejecuta:

```bash
cd frontend-angular
npm install
ng serve
```

La aplicación estará en `http://localhost:4200`

## Funciones disponibles

| Función | Ubicación | Descripción |
|---------|-----------|-------------|
| Listar productos | GET `/api/productos` | Ver todos los productos |
| Ver un producto | GET `/api/productos/:id` | Ver detalles de un producto |
| Crear producto | POST `/api/productos` | Agregar un nuevo producto |
| Editar producto | PUT `/api/productos/:id` | Modificar un producto |
| Eliminar producto | DELETE `/api/productos/:id` | Borrar un producto |
| Buscar producto | GET `/api/productos/buscar/:termino` | Buscar por nombre o descripción |
| Estadísticas | GET `/api/estadisticas` | Ver totales y promedios |

## Base de datos

Se crea automáticamente una tabla llamada `productos` con estos campos:

- **id**: Número único del producto (se genera automáticamente)
- **nombre**: Nombre del producto (máximo 100 caracteres, no puede repetirse)
- **descripcion**: Descripción del producto (opcional, máximo 500 caracteres)
- **precio**: Precio del producto (mayor a 0)
- **cantidad**: Cantidad disponible en inventario (no puede ser negativo)
- **categoria**: Categoría del producto (opcional, máximo 50 caracteres)
- **fecha_creacion**: Fecha y hora de creación (automática)
- **fecha_actualizacion**: Fecha y hora de la última actualización (automática)

## Reglas de validación

Cuando crees o edites un producto, verifica que:

- **Nombre**: Mínimo 3 caracteres, máximo 100 (obligatorio y único)
- **Precio**: Debe ser mayor a 0 (obligatorio)
- **Cantidad**: Debe ser 0 o más (obligatorio)
- **Descripción**: Opcional, máximo 500 caracteres
- **Categoría**: Opcional, máximo 50 caracteres

## Ejemplos de uso

### Crear un producto

```bash
curl -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Laptop",
    "descripcion": "Laptop de 15 pulgadas",
    "precio": 899.99,
    "cantidad": 5,
    "categoria": "Electrónica"
  }'
```

### Ver todos los productos

```bash
curl http://localhost:3000/api/productos
```

### Buscar productos

```bash
curl http://localhost:3000/api/productos/buscar/laptop
```
