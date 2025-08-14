import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Cotizacion } from '../../interfaces/cotizacion';
import { CotizacionService } from '../../services/cotizacion';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cotizacion-modulo',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    FormsModule
  ],
  templateUrl: './cotizacion-modulo.html',
  styleUrls: ['./cotizacion-modulo.css']
})
export class CotizacionModuloComponent implements OnInit {
  displayedColumns: string[] = ['id', 'cliente', 'fecha', 'estatus', 'total', 'acciones'];
  dataSource: Cotizacion[] = [];
  loading = true;
  selectedCotizacion: Cotizacion | null = null;
  showDetails = false;

  constructor(
    private cotizacionService: CotizacionService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCotizaciones();
  }

  loadCotizaciones(): void {
    this.loading = true;
    this.cotizacionService.getAll().subscribe({
      next: (cotizaciones) => {
        this.dataSource = cotizaciones.map(cotizacion => ({
          ...cotizacion,
          detalles: cotizacion.detalles?.map(detalle => ({
            ...detalle,
            subtotal: detalle.subtotal || (detalle.cantidad * detalle.precioUnitario)
          })) || []
        }));
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al cargar cotizaciones', err);
        this.snackBar.open('Error al cargar cotizaciones', 'Cerrar', { 
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.loading = false;
      }
    });
  }

  verDetalle(cotizacion: Cotizacion): void {
    this.selectedCotizacion = {
      ...cotizacion,
      detalles: cotizacion.detalles?.map(detalle => ({
        ...detalle,
        subtotal: detalle.subtotal || (detalle.cantidad * detalle.precioUnitario)
      })) || []
    };
    this.showDetails = true;
  }

  cerrarDetalle(): void {
    this.showDetails = false;
    this.selectedCotizacion = null;
  }

  aprobarCotizacion(cotizacion: Cotizacion): void {
    if (confirm(`¿Estás seguro de aprobar la cotización #${cotizacion.id}?`)) {
      this.cotizacionService.aprobar(cotizacion.id).subscribe({
        next: () => {
          this.snackBar.open('Cotización aprobada correctamente', 'Cerrar', { duration: 3000 });
          this.loadCotizaciones();
          this.cerrarDetalle();
        },
        error: (err) => {
          console.error('Error al aprobar cotización', err);
          this.snackBar.open('Error al aprobar cotización', 'Cerrar', { duration: 3000 });
        }
      });
    }
  }

  rechazarCotizacion(cotizacion: Cotizacion): void {
    if (confirm(`¿Estás seguro de rechazar la cotización #${cotizacion.id}?`)) {
      this.cotizacionService.rechazar(cotizacion.id).subscribe({
        next: () => {
          this.snackBar.open('Cotización rechazada correctamente', 'Cerrar', { duration: 3000 });
          this.loadCotizaciones();
          this.cerrarDetalle();
        },
        error: (err) => {
          console.error('Error al rechazar cotización', err);
          this.snackBar.open('Error al rechazar cotización', 'Cerrar', { duration: 3000 });
        }
      });
    }
  }

  convertirAVenta(cotizacion: Cotizacion): void {
    if (confirm(`¿Estás seguro de convertir la cotización #${cotizacion.id} en una venta?`)) {
      this.cotizacionService.convertirAVenta(cotizacion.id).subscribe({
        next: () => {
          this.snackBar.open('Cotización convertida a venta correctamente', 'Cerrar', { duration: 3000 });
          this.loadCotizaciones();
          this.cerrarDetalle();
        },
        error: (err) => {
          console.error('Error al convertir cotización a venta', err);
          this.snackBar.open('Error al convertir cotización a venta', 'Cerrar', { duration: 3000 });
        }
      });
    }
  }

  getBadgeClass(estatus: string): string {
    switch (estatus) {
      case 'Pendiente': return 'badge-warning';
      case 'Aprobada': return 'badge-success';
      case 'Rechazada': return 'badge-danger';
      case 'Convertida': return 'badge-info';
      default: return 'badge-secondary';
    }
  }
}