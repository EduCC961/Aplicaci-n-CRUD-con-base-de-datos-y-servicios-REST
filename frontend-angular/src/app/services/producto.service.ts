import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Estructura de un producto
export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  cantidad: number;
  categoria: string;
  fecha_creacion?: string;
}

// Estructura de las respuestas del servidor
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  total?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductoService {
  // URL del servidor donde están los endpoints
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  // Obtener todos los productos
  getProductos(): Observable<ApiResponse<Producto[]>> {
    return this.http.get<ApiResponse<Producto[]>>(`${this.apiUrl}/productos`);
  }

  // Obtener un producto específico por su ID
  getProductoById(id: number): Observable<ApiResponse<Producto>> {
    return this.http.get<ApiResponse<Producto>>(`${this.apiUrl}/productos/${id}`);
  }

  // Crear un nuevo producto
  crearProducto(producto: Producto): Observable<ApiResponse<Producto>> {
    return this.http.post<ApiResponse<Producto>>(`${this.apiUrl}/productos`, producto);
  }

  // Actualizar un producto existente
  actualizarProducto(id: number, producto: Producto): Observable<ApiResponse<Producto>> {
    return this.http.put<ApiResponse<Producto>>(`${this.apiUrl}/productos/${id}`, producto);
  }

  // Eliminar un producto
  eliminarProducto(id: number): Observable<ApiResponse<{ id: number }>> {
    return this.http.delete<ApiResponse<{ id: number }>>(`${this.apiUrl}/productos/${id}`);
  }

  // Buscar productos por nombre, descripción o categoría
  buscarProductos(termino: string): Observable<ApiResponse<Producto[]>> {
    return this.http.get<ApiResponse<Producto[]>>(`${this.apiUrl}/productos/buscar/${termino}`);
  }

  // Obtener estadísticas del inventario (totales y promedios)
  getEstadisticas(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/estadisticas`);
  }
}