import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ComprasService } from '../../services/compras';
import { ProveedoresService } from '../../services/proveedores';
import { ProductosService } from '../../services/productos';
import { Compra, DetalleCompra, CrearCompra, ActualizarCompra } from '../../interfaces/compras';
import { Proveedor } from '../../interfaces/proveedor';
import { Producto } from '../../interfaces/producto';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MatIconModule],
  templateUrl: './compras.html',
  styleUrls: ['./compras.css']
})
export class ComprasComponent implements OnInit {
  compras: Compra[] = [];
  proveedores: Proveedor[] = [];
  productos: Producto[] = [];
  compraForm: FormGroup;
  editandoCompra: Compra | null = null;
  precioUnitarioActual: number = 0;
  totalCompra: number = 0;
  loading: boolean = true;

  constructor(
    private fb: FormBuilder,
    private comprasService: ComprasService,
    private proveedoresService: ProveedoresService,
    private productosService: ProductosService
  ) {
    this.compraForm = this.fb.group({
      proveedorId: ['', Validators.required],
      productoId: ['', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]]
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarDatosIniciales();
    this.loading = false;

    this.compraForm.get('productoId')?.valueChanges.subscribe(productoId => {
      this.actualizarPrecioUnitario(productoId);
    });

    this.compraForm.get('cantidad')?.valueChanges.subscribe(cantidad => {
      this.calcularTotal(cantidad);
    });
  }

  async cargarDatosIniciales(): Promise<void> {
    try {
      await this.cargarProductos();
      await this.cargarProveedores();
      await this.cargarCompras();
    } catch (error) {
      console.error('Error cargando datos iniciales:', error);
      alert('Error al cargar datos iniciales');
    }
  }

  async cargarCompras(): Promise<void> {
    try {
      const compras = await this.comprasService.getAll().toPromise();
      if (compras) {
        this.compras = compras.map(compra => ({
          ...compra,
          nombreProveedor: this.obtenerNombreProveedor(compra.proveedorId),
          nombreProducto: compra.detalles?.[0]?.nombreProducto || 'Desconocido',
          cantidad: compra.detalles?.[0]?.cantidad || 0,
          total: compra.detalles?.reduce((sum, detalle) => sum + (detalle.cantidad * detalle.precioUnitario), 0) || 0
        }));
      }
    } catch (error) {
      console.error('Error cargando compras:', error);
      alert('Error al cargar compras');
    }
  }

  async cargarProveedores(): Promise<void> {
    try {
      const proveedores = await this.proveedoresService.getAll().toPromise();
      if (proveedores) {
        this.proveedores = proveedores;
      }
    } catch (error) {
      console.error('Error cargando proveedores:', error);
      alert('Error al cargar proveedores');
    }
  }

  async cargarProductos(): Promise<void> {
    try {
      const productos = await this.productosService.getAll().toPromise();
      if (productos) {
        this.productos = productos;
      }
    } catch (error) {
      console.error('Error cargando productos:', error);
      alert('Error al cargar productos');
    }
  }

  actualizarPrecioUnitario(productoId?: number): void {
    const id = productoId || this.compraForm.get('productoId')?.value;
    if (!id) {
      this.precioUnitarioActual = 0;
      return;
    }

    const idNumerico = Number(id);
    const producto = this.productos.find(p => p.id === idNumerico);

    if (!producto) {
      this.precioUnitarioActual = 0;
      return;
    }

    this.precioUnitarioActual = producto.precioUnitario;
    this.calcularTotal();
  }

  calcularTotal(cantidad?: number): void {
    const cant = cantidad || this.compraForm.get('cantidad')?.value || 0;
    this.totalCompra = cant * this.precioUnitarioActual;
  }

  obtenerNombreProveedor(id: number): string {
    const proveedor = this.proveedores.find(p => p.id === id);
    return proveedor ? proveedor.nombre : 'Desconocido';
  }

  editarCompra(compra: Compra): void {
    this.editandoCompra = compra;
    const detalle = compra.detalles?.[0];

    this.compraForm.patchValue({
      proveedorId: compra.proveedorId,
      productoId: detalle?.productoId,
      cantidad: detalle?.cantidad || 1
    });

    this.precioUnitarioActual = detalle?.precioUnitario || 0;
    this.calcularTotal();
  }

  async guardarCompra(): Promise<void> {
    if (this.compraForm.invalid) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    const { proveedorId, productoId, cantidad } = this.compraForm.value;
    const productoIdNumerico = Number(productoId);
    const producto = this.productos.find(p => p.id === productoIdNumerico);

    if (!producto) {
      alert('Producto no encontrado. Por favor seleccione un producto válido.');
      return;
    }

    if (producto.precioUnitario <= 0) {
      alert('El producto seleccionado no tiene un precio válido');
      return;
    }

    const detalles: DetalleCompra[] = [{
      productoId: productoIdNumerico,
      nombreProducto: producto.nombre,
      cantidad: cantidad,
      precioUnitario: producto.precioUnitario,
      subtotal: cantidad * producto.precioUnitario
    }];

    try {
      if (this.editandoCompra) {
        const actualizarData: ActualizarCompra = {
          ...this.editandoCompra,
          proveedorId: proveedorId,
          detalles: detalles,
        };
        await this.comprasService.update(this.editandoCompra.id, actualizarData).toPromise();
        alert('Compra actualizada correctamente');
      } else {
        const nuevaCompra: CrearCompra = {
          proveedorId: proveedorId,
          detalles: detalles.map(d => ({
            productoId: d.productoId,
            nombreProducto: d.nombreProducto,
            cantidad: d.cantidad,
            precioUnitario: d.precioUnitario
          }))
        };
        await this.comprasService.create(nuevaCompra).toPromise();
        alert('Compra creada correctamente');
      }

      await this.cargarCompras();
      this.limpiarFormularioCompra();
    } catch (error) {
      console.error('Error al guardar compra:', error);
      alert('Error al guardar la compra');
    }
  }

  async pagarCompra(id: number): Promise<void> {
    if (!confirm('¿Marcar esta compra como pagada?')) return;

    try {
      await this.comprasService.pagar(id).toPromise();
      alert('Compra marcada como pagada');
      await this.cargarCompras();
    } catch (error) {
      console.error('Error al pagar compra:', error);
      alert('Error al pagar la compra');
    }
  }

  async cancelarCompra(id: number): Promise<void> {
    if (!confirm('¿Cancelar esta compra?')) return;

    try {
      await this.comprasService.cancelar(id).toPromise();
      alert('Compra cancelada');
      await this.cargarCompras();
    } catch (error) {
      console.error('Error al cancelar compra:', error);
      alert('Error al cancelar la compra');
    }
  }

  limpiarFormularioCompra(): void {
    this.compraForm.reset({ cantidad: 1 });
    this.editandoCompra = null;
    this.precioUnitarioActual = 0;
    this.totalCompra = 0;
  }
}