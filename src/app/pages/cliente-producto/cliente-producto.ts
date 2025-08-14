// cliente-producto.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ProductosService } from '../../services/productos';
import { Producto } from '../../interfaces/producto';

@Component({
  selector: 'app-cliente-producto',
  standalone: true,
  imports: [CommonModule, RouterModule, FontAwesomeModule],
  templateUrl: './cliente-producto.html',
  styleUrls: ['./cliente-producto.css']
})
export class ClienteProducto implements OnInit {
  productos: Producto[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 8;

  constructor(private productosService: ProductosService) {}

  async ngOnInit(): Promise<void> {
    await this.loadProducts();
  }

  async loadProducts(): Promise<void> {
    try {
      const productos = await this.productosService.getAll().toPromise();
      if (productos) {
        this.productos = productos.filter(p => p.estatus);
      }
    } catch (error) {
      console.error('Error cargando productos:', error);
    }
  }

  nextPage(): void {
    this.currentPage++;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  get paginatedProducts(): Producto[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.productos.slice(startIndex, startIndex + this.itemsPerPage);
  }
}