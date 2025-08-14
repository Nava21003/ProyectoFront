import { Component, OnInit } from '@angular/core';
import { Inventario, MovimientoInventario } from '../../interfaces/inventario';
import { InventarioService } from '../../services/inventario';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  imports: [MatIconModule, FormsModule, ReactiveFormsModule, CommonModule],
  selector: 'app-inventario',
  templateUrl: './inventario.html',
  styleUrls: ['./inventario.css']
})
export class InventarioComponent implements OnInit {
  inventario: Inventario[] = [];
  movimientos: MovimientoInventario[] = [];
  productoSeleccionado: Inventario | null = null;
  loading = true;
  totalEntradas = 0;
  totalSalidas = 0;

  constructor(private InventarioService: InventarioService) {}

  ngOnInit(): void {
    this.cargarInventario();
  }

  cargarInventario(): void {
    this.loading = true;
    this.InventarioService.getAll().subscribe({
      next: (data) => {
        this.inventario = data;
        this.calcularTotales();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar inventario', err);
        this.loading = false;
      }
    });
  }

  verMovimientos(producto: Inventario): void {
    this.productoSeleccionado = producto;
    this.InventarioService.getMovimientosByProducto(producto.productoId).subscribe({
      next: (data) => {
        this.movimientos = data;
        this.calcularTotalesMovimientos();
      },
      error: (err) => console.error('Error al cargar movimientos', err)
    });
  }

  calcularTotales(): void {
    this.totalEntradas = this.inventario.reduce((sum, item) => sum + item.entradas, 0);
    this.totalSalidas = this.inventario.reduce((sum, item) => sum + item.salidas, 0);
  }

  calcularTotalesMovimientos(): void {
    this.totalEntradas = this.movimientos
      .filter(m => m.tipoMovimiento === 'ENTRADA')
      .reduce((sum, m) => sum + m.cantidad, 0);
    
    this.totalSalidas = this.movimientos
      .filter(m => m.tipoMovimiento === 'SALIDA')
      .reduce((sum, m) => sum + m.cantidad, 0);
  }
}