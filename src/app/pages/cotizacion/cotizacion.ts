import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { lastValueFrom } from 'rxjs';
import Swal from 'sweetalert2'; // Importamos SweetAlert2
import { Cotizacion, DetalleCotizacion, CrearCotizacion } from '../../interfaces/cotizacion';
import { Producto } from '../../interfaces/producto';
import { CotizacionService } from '../../services/cotizacion';
import { ProductosService } from '../../services/productos';
import { EmailService } from '../../services/email';

@Component({
  selector: 'app-cotizacion',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MatIconModule, FormsModule],
  templateUrl: './cotizacion.html',
  styleUrls: ['./cotizacion.css']
})
export class CotizacionComponent implements OnInit {
  // Definimos la dirección de correo del administrador como una constante.
  private readonly ADMIN_EMAIL = 'angelnava4avst@gmail.com';

  cotizaciones: Cotizacion[] = [];
  productos: Producto[] = [];
  cotizacionForm: FormGroup;
  detallesCotizacion: DetalleCotizacion[] = [];
  editandoCotizacion: Cotizacion | null = null;
  loading = true;

  // Propiedades computadas para los filtros
  get botesDeBasura(): Producto[] {
    return this.productos.filter(p => p.nombre.toLowerCase().includes('bote'));
  }

  get sensores(): Producto[] {
    return this.productos.filter(p => p.nombre.toLowerCase().includes('sensor'));
  }

  get componentesAdicionales(): Producto[] {
    return this.productos.filter(p =>
      !p.nombre.toLowerCase().includes('sensor') &&
      !p.nombre.toLowerCase().includes('bote')
    );
  }

  constructor(
    private fb: FormBuilder,
    private cotizacionService: CotizacionService,
    private productosService: ProductosService,
    private emailService: EmailService
  ) {
    this.cotizacionForm = this.fb.group({
      clienteNombre: ['', [Validators.required, Validators.minLength(3)]],
      clienteEmail: ['', [Validators.required, Validators.email]],
      clienteTelefono: ['', [Validators.required, Validators.pattern(/^[0-9]{10,15}$/)]],
      notas: ['']
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarDatosIniciales();
    this.loading = false;
  }

  async cargarDatosIniciales(): Promise<void> {
    try {
      await Promise.all([
        this.cargarProductos(),
        this.cargarCotizaciones()
      ]);
    } catch (error) {
      console.error('Error cargando datos iniciales:', error);
      this.mostrarError('Error al cargar datos iniciales');
    }
  }

  async cargarCotizaciones(): Promise<void> {
    try {
      const cotizaciones = await lastValueFrom(this.cotizacionService.getAll());
      this.cotizaciones = cotizaciones.map(c => ({
        ...c,
        subtotal: this.calcularTotalCotizacion(c),
        total: this.calcularTotalCotizacion(c)
      }));
    } catch (error) {
      console.error('Error cargando cotizaciones:', error);
      this.mostrarError('Error al cargar cotizaciones');
    }
  }

  calcularTotalCotizacion(cotizacion: Cotizacion): number {
    return cotizacion.detalles?.reduce((sum: number, item: DetalleCotizacion) =>
      sum + (item.cantidad * item.precioUnitario), 0) || 0;
  }

  async cargarProductos(): Promise<void> {
    try {
      this.productos = await lastValueFrom(this.productosService.getAll()) || [];
    } catch (error) {
      console.error('Error cargando productos:', error);
      this.mostrarError('Error al cargar productos');
    }
  }

  agregarProducto(producto: Producto, cantidad: string): void {
    const cantidadNum = Number(cantidad);
    if (isNaN(cantidadNum)) {
      this.mostrarError('Por favor ingrese un número válido');
      return;
    }

    if (cantidadNum < 1) {
      this.mostrarError('La cantidad debe ser mayor a cero');
      return;
    }

    this.detallesCotizacion.push({
      productoId: producto.id,
      nombreProducto: producto.nombre,
      cantidad: cantidadNum,
      precioUnitario: producto.precioUnitario,
      subtotal: cantidadNum * producto.precioUnitario
    });
  }

  removerItem(index: number): void {
    this.detallesCotizacion.splice(index, 1);
  }

  async guardarCotizacion(): Promise<void> {
    if (this.cotizacionForm.invalid) {
      this.mostrarError('Por favor complete todos los campos requeridos');
      return;
    }

    if (this.detallesCotizacion.length === 0) {
      this.mostrarError('Debe agregar al menos un producto a la cotización');
      return;
    }

    try {
      const cotizacionData: CrearCotizacion = {
        ...this.cotizacionForm.value,
        detalles: this.detallesCotizacion.map(item => ({
          productoId: item.productoId,
          nombreProducto: item.nombreProducto,
          cantidad: item.cantidad,
          precioUnitario: item.precioUnitario
        }))
      };

      const nuevaCotizacion = await lastValueFrom(this.cotizacionService.create(cotizacionData));

      // Enviar email de notificación
      await this.enviarEmailCotizacion(nuevaCotizacion);

      this.mostrarExito('Cotización creada correctamente');
      await this.cargarCotizaciones();
      this.limpiarFormulario();
    } catch (error) {
      console.error('Error al guardar cotización:', error);
      this.mostrarError('Error al guardar la cotización');
    }
  }

  private async enviarEmailCotizacion(cotizacion: Cotizacion): Promise<void> {
    try {
      const cuerpoEmail = this.generarCuerpoEmail(cotizacion);

      await this.emailService.sendEmailAsync({
        to: cotizacion.clienteEmail,
        subject: `Nueva Cotización #${cotizacion.id}`,
        body: cuerpoEmail
      });

      // Opcional: Enviar copia al administrador
      await this.emailService.sendEmailAsync({
        to: this.ADMIN_EMAIL,
        subject: `Nueva Cotización #${cotizacion.id} - ${cotizacion.clienteNombre}`,
        body: cuerpoEmail
      });
    } catch (error) {
      console.error('Error al enviar email:', error);
      // No mostrar error al usuario para no interrumpir el flujo
    }
  }

  private generarCuerpoEmail(cotizacion: Cotizacion): string {
    return `
    <h2>Detalles de la Cotización #${cotizacion.id}</h2>
    <p><strong>Cliente:</strong> ${cotizacion.clienteNombre}</p>
    <p><strong>Fecha:</strong> ${new Date(cotizacion.fechaCreacion).toLocaleDateString()}</p>
    <p><strong>Estado:</strong> ${cotizacion.estatus}</p>

    <h3>Productos:</h3>
    <ul>
      ${cotizacion.detalles.map(item => `
      <li>
        ${item.nombreProducto} - 
        ${item.cantidad} x $${item.precioUnitario.toFixed(2)} = 
        $${(item.cantidad * item.precioUnitario).toFixed(2)}
      </li>
    `).join('')}
    </ul>
    
    <p><strong>Total:</strong> $${this.calcularTotalCotizacion(cotizacion).toFixed(2)}</p>
    
    ${cotizacion.notas ? `<p><strong>Notas:</strong> ${cotizacion.notas}</p>` : ''}
    `;
  }

  async aprobarCotizacion(id: number): Promise<void> {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Aprobar esta cotización?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, aprobar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await lastValueFrom(this.cotizacionService.aprobar(id));
        this.mostrarExito('Cotización aprobada');
        await this.cargarCotizaciones();
      } catch (error) {
        console.error('Error al aprobar cotización:', error);
        this.mostrarError('Error al aprobar la cotización');
      }
    }
  }

  async rechazarCotizacion(id: number): Promise<void> {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Rechazar esta cotización?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, rechazar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await lastValueFrom(this.cotizacionService.rechazar(id));
        this.mostrarExito('Cotización rechazada');
        await this.cargarCotizaciones();
      } catch (error) {
        console.error('Error al rechazar cotización:', error);
        this.mostrarError('Error al rechazar la cotización');
      }
    }
  }

  async convertirAVenta(id: number): Promise<void> {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: '¿Convertir esta cotización en venta?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, convertir a venta',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await lastValueFrom(this.cotizacionService.convertirAVenta(id));
        this.mostrarExito('Cotización convertida a venta');
        await this.cargarCotizaciones();
      } catch (error) {
        console.error('Error al convertir cotización:', error);
        this.mostrarError('Error al convertir la cotización');
      }
    }
  }

  editarCotizacion(cotizacion: Cotizacion): void {
    this.editandoCotizacion = cotizacion;
    this.detallesCotizacion = [...cotizacion.detalles];

    this.cotizacionForm.patchValue({
      clienteNombre: cotizacion.clienteNombre,
      clienteEmail: cotizacion.clienteEmail,
      clienteTelefono: cotizacion.clienteTelefono,
      notas: cotizacion.notas
    });
  }

  limpiarFormulario(): void {
    this.cotizacionForm.reset({
      clienteNombre: '',
      clienteEmail: '',
      clienteTelefono: '',
      notas: ''
    });
    this.detallesCotizacion = [];
    this.editandoCotizacion = null;
  }

  calcularTotal(): number {
    return this.detallesCotizacion.reduce((sum: number, item: DetalleCotizacion) =>
      sum + (item.cantidad * item.precioUnitario), 0);
  }

  // Métodos privados para SweetAlert
  private mostrarError(mensaje: string): void {
    Swal.fire('Error', mensaje, 'error');
  }

  private mostrarExito(mensaje: string): void {
    Swal.fire('Éxito', mensaje, 'success');
  }
}
