import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Venta, VentaItem, CrearVenta } from '../../interfaces/ventas';
import { Cotizacion } from '../../interfaces/cotizacion';
import { Producto } from '../../interfaces/producto';
import { VentasService } from '../../services/ventas';
import { CotizacionService } from '../../services/cotizacion';
import { ProductosService } from '../../services/productos';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { InventarioService } from '../../services/inventario';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MatIconModule],
  templateUrl: './ventas.html',
  styleUrls: ['./ventas.css']
})
export class VentasComponent implements OnInit {
  ventas: Venta[] = [];
  cotizaciones: Cotizacion[] = [];
  productos: Producto[] = [];
  ventaForm: FormGroup;
  itemsVenta: VentaItem[] = [];
  editandoVenta: Venta | null = null;
  loading: boolean = true;
  cotizacionSeleccionada: Cotizacion | null = null;
  ventaSeleccionada: Venta | null = null;

  constructor(
    private fb: FormBuilder,
    private ventasService: VentasService,
    private cotizacionService: CotizacionService,
    private productosService: ProductosService,
    private inventarioService: InventarioService
  ) {
    this.ventaForm = this.fb.group({
      cotizacionId: [null as number | null], // Tipo explícito number | null
      clienteNombre: ['', Validators.required],
      clienteEmail: [''],
      clienteTelefono: [''],
      notas: [''],
      productoId: ['', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]]
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarDatosIniciales();
    this.loading = false;

    // Suscripción con validación de tipo
    this.ventaForm.get('cotizacionId')?.valueChanges.subscribe((cotizacionId: number | null) => {
      if (cotizacionId !== null && !isNaN(Number(cotizacionId))) {
        this.cargarDatosCotizacion(Number(cotizacionId));
      } else {
        this.limpiarFormulario();
      }
    });
  }

  async cargarDatosIniciales(): Promise<void> {
    try {
      await Promise.all([
        this.cargarProductos(),
        this.cargarCotizaciones(),
        this.cargarVentas()
      ]);
    } catch (error) {
      console.error('Error cargando datos iniciales:', error);
      alert('Error al cargar datos iniciales');
    }
  }

  async cargarVentas(): Promise<void> {
    try {
      const ventas = await this.ventasService.getAll()
        .pipe(
          catchError(this.handleError('Error cargando ventas'))
        )
        .toPromise();
      this.ventas = ventas || [];
    } catch (error) {
      console.error('Error cargando ventas:', error);
    }
  }

  calcularTotalVenta(venta: Venta): number {
    if (!venta?.detalles || !Array.isArray(venta.detalles)) return 0;
    return venta.detalles.reduce((sum, detalle) => sum + (detalle.cantidad * detalle.precioUnitario), 0);
  }

 async cargarCotizaciones(): Promise<void> {
    try {
      const cotizaciones = await this.cotizacionService.getAll()
        .pipe(
          catchError(this.handleErrorr('Error cargando cotizaciones', []))
        )
        .toPromise();

      this.cotizaciones = cotizaciones ? cotizaciones.filter(c => c.estatus === 'Aprobada') : [];

    } catch (error) {
      console.error('Error cargando cotizaciones:', error);
    }
  }

  async cargarProductos(): Promise<void> {
    try {
      const productos = await this.productosService.getAll()
        .pipe(
          catchError(this.handleError('Error cargando productos'))
        )
        .toPromise();
      this.productos = productos || [];
    } catch (error) {
      console.error('Error cargando productos:', error);
    }
  }

  async cargarDatosCotizacion(cotizacionId: number): Promise<void> {
    if (!cotizacionId || isNaN(cotizacionId)) {
      this.limpiarFormulario();
      return;
    }

    try {
      const cotizacion = await this.cotizacionService.getById(cotizacionId)
        .pipe(
          catchError((error) => {
            console.error('Error específico al cargar cotización:', error);
            this.limpiarFormulario();
            return throwError(error);
          })
        )
        .toPromise();

      if (cotizacion) {
        this.seleccionarCotizacion(cotizacion);
      } else {
        console.warn(`Cotización con ID ${cotizacionId} no encontrada`);
        this.limpiarFormulario();
      }
    } catch (error) {
      console.error('Error cargando cotización:', error);
      this.limpiarFormulario();
    }
  }

  seleccionarCotizacion(cotizacion: Cotizacion): void {
    this.cotizacionSeleccionada = cotizacion;

    this.ventaForm.patchValue({
      cotizacionId: cotizacion.id,
      clienteNombre: cotizacion.clienteNombre,
      clienteEmail: cotizacion.clienteEmail,
      clienteTelefono: cotizacion.clienteTelefono,
      notas: cotizacion.notas || ''
    }, { emitEvent: false });

    this.itemsVenta = (cotizacion.detalles || []).map(d => ({
      productoId: d.productoId,
      nombreProducto: d.nombreProducto || 'Producto sin nombre',
      cantidad: d.cantidad || 0,
      precioUnitario: d.precioUnitario || 0,
      subtotal: (d.cantidad || 0) * (d.precioUnitario || 0)
    }));
  }

  async agregarItem(): Promise<void> {
    if (this.ventaForm.get('productoId')?.invalid || this.ventaForm.get('cantidad')?.invalid) {
      alert('Por favor complete los campos del producto');
      return;
    }

    const { productoId, cantidad } = this.ventaForm.value;
    const producto = this.productos.find(p => p.id === Number(productoId));

    if (!producto) {
      alert('Producto no encontrado');
      return;
    }

    try {
      const inventarioItem = await this.inventarioService.getByProductoId(producto.id)
        .pipe(
          catchError(() => of(null))
        )
        .toPromise();

      if (!inventarioItem) {
        alert('Producto no disponible en inventario');
        return;
      }

      const item: VentaItem = {
        productoId: producto.id,
        nombreProducto: producto.nombre,
        cantidad: cantidad,
        precioUnitario: inventarioItem.precioPromedio,
        subtotal: cantidad * inventarioItem.precioPromedio,
        precioPromedio: inventarioItem.precioPromedio
      };

      this.itemsVenta.push(item);
      this.ventaForm.get('productoId')?.reset();
      this.ventaForm.get('cantidad')?.setValue(1);
    } catch (error) {
      console.error('Error al obtener precio del inventario:', error);
      alert('Error al obtener precio del producto');
    }
  }

  removerItem(index: number): void {
    this.itemsVenta.splice(index, 1);
  }

    async guardarVenta(): Promise<void> {
    if (!this.ventaForm.get('clienteNombre')?.value) {
      alert('Por favor ingrese al menos el nombre del cliente');
      return;
    }

    if (this.itemsVenta.length === 0) {
      alert('Debe agregar al menos un producto a la venta');
      return;
    }

    const { cotizacionId, clienteNombre, clienteEmail, clienteTelefono, notas } = this.ventaForm.value;

    try {
      const ventaData: CrearVenta = {
        cotizacionId: cotizacionId ? Number(cotizacionId) : null,
        clienteNombre,
        clienteEmail: clienteEmail || '',
        clienteTelefono: clienteTelefono || '',
        notas: notas || '',
        detalles: this.itemsVenta.map(detalle => ({
          productoId: detalle.productoId,
          nombreProducto: detalle.nombreProducto,
          cantidad: detalle.cantidad,
          precioUnitario: detalle.precioUnitario
        }))
      };

      if (this.editandoVenta) {
        alert('Venta actualizada correctamente');
      } else {
        await this.ventasService.create(ventaData).pipe(
          catchError((error: HttpErrorResponse) => {
            if (error.status === 500) {
              throw new Error('No hay suficiente inventario para uno o más productos');
            }
            throw error;
          })
        ).toPromise();
        alert('Venta creada correctamente');
      }

      await this.cargarVentas();
      this.limpiarFormulario();
    } catch (error) {
      console.error('Error al guardar venta:', error);
      
      // Manejo específico del error de inventario
      if (error instanceof Error && error.message.includes('inventario')) {
        alert(`Error: ${error.message}`);
      } else {
        alert('Error al guardar la venta. Por favor intente nuevamente.');
      }
    }
  }

  async completarVenta(id: number): Promise<void> {
    if (!confirm('¿Marcar esta venta como completada?')) return;

    try {
      await this.ventasService.completar(id).toPromise();
      alert('Venta completada');
      await this.cargarVentas();
    } catch (error) {
      console.error('Error al completar venta:', error);
      alert('Error al completar la venta');
    }
  }

  async cancelarVenta(id: number): Promise<void> {
    if (!confirm('¿Cancelar esta venta?')) return;

    try {
      await this.ventasService.cancelar(id).toPromise();
      alert('Venta cancelada');
      await this.cargarVentas();
    } catch (error) {
      console.error('Error al cancelar venta:', error);
      alert('Error al cancelar la venta');
    }
  }

  async marcarComoPagado(id: number): Promise<void> {
    if (!confirm('¿Marcar esta venta como pagada?')) return;

    try {
      await this.ventasService.marcarComoPagado(id).toPromise();
      alert('Venta marcada como pagada');
      await this.cargarVentas();
    } catch (error) {
      console.error('Error al marcar venta como pagada:', error);
      alert('Error al marcar la venta como pagada');
    }
  }

  editarVenta(venta: Venta): void {
    this.editandoVenta = venta;
    this.itemsVenta = [...venta.detalles];
    this.cotizacionSeleccionada = null;

    this.ventaForm.patchValue({
      cotizacionId: venta.cotizacionId || null,
      clienteNombre: venta.clienteNombre,
      clienteEmail: venta.clienteEmail,
      clienteTelefono: venta.clienteTelefono,
      notas: venta.notas || ''
    });
  }

  limpiarFormulario(): void {
    this.ventaForm.reset({
      cotizacionId: null,
      cantidad: 1
    });
    this.itemsVenta = [];
    this.editandoVenta = null;
    this.cotizacionSeleccionada = null;
  }

  calcularTotal(): number {
    return this.itemsVenta.reduce((sum, item) => sum + (item.cantidad * item.precioUnitario), 0);
  }

  calcularTotalCotizacion(cotizacion: Cotizacion): number {
    if (!cotizacion?.detalles || !Array.isArray(cotizacion.detalles)) return 0;
    return cotizacion.detalles.reduce((sum, detalle) => sum + (detalle.cantidad * (detalle.precioUnitario || 0)), 0);
  }


  calcularTotalVentas(): number {
  if (!this.ventas?.length) return 0;
  return this.ventas.reduce((total, venta) => {
    if (venta.estatus !== 'Cancelada' && venta.estatus !== 'Procesando') {
      return total + this.calcularTotalVenta(venta);
    }
    return total;
  }, 0);
}

  contarVentasCompletadas(): number {
    if (!this.ventas?.length) return 0;
    return this.ventas.filter(v => v.estatus === 'Completada').length;
  }

  private handleError(message: string) {
    return (error: HttpErrorResponse) => {
      console.error(`${message}:`, error);
      return throwError(error);
    };
  }

  private handleErrorr<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error); // log to console instead
      return of(result as T);
    };
  }

  verDetallesVenta(venta: Venta): void {
    this.ventaSeleccionada = venta;
  }
}