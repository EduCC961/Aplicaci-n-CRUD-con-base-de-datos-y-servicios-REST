import { Component } from '@angular/core';
import { ProductosComponent } from './productos/productos.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProductosComponent],
  template: '<app-productos></app-productos>',
  styles: []
})
export class App {}
