import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService, Producto } from '../services/producto.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css'
})
export class ProductosComponent implements OnInit {
  // Lista de todos los productos
  productos: Producto[] = [];
  // Producto que se está editando o creando
  producto: Producto = { nombre: '', descripcion: '', precio: 0, cantidad: 0, categoria: '' };
  // Controlar si estamos editando o creando
  modoEdicion = false;
  // Mostrar u ocultar el formulario
  mostrarFormulario = false;
  // Mostrar u ocultar el modal de detalles
  mostrarDetalles = false;
  // Producto seleccionado para ver detalles
  productoDetalles: Producto | null = null;
  // Texto para buscar productos
  busqueda = '';
  // Estadísticas del inventario
  estadisticas: any = null;
  // Mensaje de éxito
  mensaje = '';
  // Mensaje de error
  error = '';

  constructor(private productoService: ProductoService) { }

  // Al cargar el componente, obtener todos los productos
  ngOnInit() {
    this.cargarProductos();
  }

  // Abrir el formulario para crear un nuevo producto
  abrirFormulario() {
    this.mostrarFormulario = true;
    this.modoEdicion = false;
    this.producto = { nombre: '', descripcion: '', precio: 0, cantidad: 0, categoria: '' };
    this.error = '';
  }

  // Obtener todos los productos del servidor
  cargarProductos() {
    this.productoService.getProductos().subscribe({
      next: (response) => {
        if (response.success) {
          // Convertir precios y cantidades de strings a números
          this.productos = (response.data || []).map(p => ({
            ...p,
            precio: typeof p.precio === 'string' ? parseFloat(p.precio) : p.precio,
            cantidad: typeof p.cantidad === 'string' ? parseInt(p.cantidad) : p.cantidad
          }));
          this.error = '';
        }
      },
      error: (err) => {
        this.error = 'Error al cargar productos';
        console.error(err);
      }
    });
  }

  // Guardar un producto nuevo o actualizar uno existente
  guardarProducto() {
    if (!this.validarFormulario()) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    // Si estamos en modo edición
    if (this.modoEdicion && this.producto.id) {
      this.productoService.actualizarProducto(this.producto.id, this.producto).subscribe({
        next: (response) => {
          if (response.success) {
            this.mensaje = 'Producto actualizado exitosamente';
            this.cargarProductos();
            this.limpiarFormulario();
          } else {
            this.error = response.message || 'Error al actualizar';
          }
        },
        error: (err) => {
          this.error = err.error?.message || 'Error al actualizar producto';
        }
      });
    } else {
      // Si estamos creando un nuevo producto
      this.productoService.crearProducto(this.producto).subscribe({
        next: (response) => {
          if (response.success) {
            this.mensaje = 'Producto creado exitosamente';
            this.cargarProductos();
            this.limpiarFormulario();
          } else {
            this.error = response.message || 'Error al crear';
          }
        },
        error: (err) => {
          this.error = err.error?.message || 'Error al crear producto';
        }
      });
    }
  }

  // Abrir el formulario para editar un producto
  editarProducto(producto: Producto) {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.producto = { ...producto };
  }

  // Eliminar un producto
  eliminarProducto(id: number | undefined) {
    if (!id) return;
    // Pedir confirmación al usuario
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) return;

    this.productoService.eliminarProducto(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.mensaje = 'Producto eliminado exitosamente';
          this.error = '';
          // Limpiar el mensaje después de 3 segundos
          setTimeout(() => this.mensaje = '', 3000);
          this.cargarProductos();
        } else {
          this.error = response.message || 'Error al eliminar';
        }
      },
      error: (err) => {
        this.error = err.error?.message || 'Error al eliminar producto';
        console.error('Error al eliminar:', err);
      }
    });
  }

  // Ver detalles de un producto en un modal
  verDetalles(id: number | undefined) {
    if (!id) return;
    this.productoService.getProductoById(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.productoDetalles = response.data || null;
          this.mostrarDetalles = true;
        }
      },
      error: (err) => {
        this.error = 'Error al cargar detalles';
      }
    });
  }

  // Buscar productos por término
  buscarProductos() {
    // Si el búsqueda está vacía, cargar todos los productos
    if (this.busqueda.trim() === '') {
      this.cargarProductos();
      return;
    }
    // Buscar en el servidor
    this.productoService.buscarProductos(this.busqueda).subscribe({
      next: (response) => {
        if (response.success) {
          // Convertir precios y cantidades a números
          this.productos = (response.data || []).map(p => ({
            ...p,
            precio: typeof p.precio === 'string' ? parseFloat(p.precio) : p.precio,
            cantidad: typeof p.cantidad === 'string' ? parseInt(p.cantidad) : p.cantidad
          }));
          this.error = '';
        }
      },
      error: (err) => {
        this.error = 'Error en la búsqueda';
      }
    });
  }

  // Cargar estadísticas del inventario
  cargarEstadisticas() {
    this.productoService.getEstadisticas().subscribe({
      next: (response) => {
        if (response.success) {
          this.estadisticas = response.data;
        }
      },
      error: (err) => {
        this.error = 'Error al cargar estadísticas';
      }
    });
  }

  // Cerrar estadísticas
  cerrarEstadisticas() {
    this.estadisticas = null;
  }

  // Validar que el formulario tenga datos correctos
  validarFormulario(): boolean {
    const { nombre, descripcion, precio, cantidad, categoria } = this.producto;
    
    // Validar nombre (3-100 caracteres)
    if (!nombre || nombre.trim().length < 3 || nombre.length > 100) return false;
    // Validar precio (mayor a 0)
    if (precio === undefined || precio === null || precio <= 0) return false;
    // Validar cantidad (no negativo)
    if (cantidad === undefined || cantidad === null || cantidad < 0) return false;
    
    return true;
  }

  // Limpiar el formulario después de guardar
  limpiarFormulario() {
    this.producto = { nombre: '', descripcion: '', precio: 0, cantidad: 0, categoria: '' };
    this.modoEdicion = false;
    this.mostrarFormulario = false;
  }

  // Cerrar el modal de detalles
  cerrarDetalles() {
    this.mostrarDetalles = false;
    this.productoDetalles = null;
  }

  // Cerrar los mensajes de error o éxito
  cerrarMensaje() {
    this.mensaje = '';
    this.error = '';
  }

  // Convertir valor a número (usado en templates)
  parseFloat(value: any): number {
    return typeof value === 'string' ? parseFloat(value) : value;
  }
}
