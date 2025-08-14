import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ProductosService } from '../../services/productos';
import { ActualizarProducto } from '../../interfaces/actualizar-producto';
import { Producto } from '../../interfaces/producto';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MatIconModule],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css']
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  productoForm: FormGroup;
  editandoProducto: Producto | null = null;
  loading: boolean = true;

  constructor(
    private fb: FormBuilder,
    private productosService: ProductosService
  ) {
    this.productoForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      precioUnitario: [0, [Validators.required, Validators.min(0.01)]],
      unidad: ['', Validators.required],
      estatus: [true]
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarProductos();
    this.loading = false;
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

  editarProducto(producto: Producto): void {
    this.editandoProducto = producto;
    this.productoForm.patchValue({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precioUnitario: producto.precioUnitario,
      unidad: producto.unidad,
      estatus: producto.estatus
    });
  }

  async guardarProducto(): Promise<void> {
    if (this.productoForm.invalid) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    const productoData = this.productoForm.value;

    try {
      if (this.editandoProducto) {
        // ⚠️ Solución: Agregamos el ID al objeto de actualización
        const actualizarData: ActualizarProducto = {
          id: this.editandoProducto.id, // <-- ¡Aquí está la clave!
          ...productoData,
          estatus: this.editandoProducto.estatus
        };
        await this.productosService.update(this.editandoProducto.id, actualizarData).toPromise();
        alert('Producto actualizado correctamente');
      } else {
        await this.productosService.create(productoData).toPromise();
        alert('Producto creado correctamente');
      }

      await this.cargarProductos();
      this.limpiarFormularioProducto();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      alert('Error al guardar el producto');
    }
  }

  async eliminarProducto(id: number): Promise<void> {
    if (!confirm('¿Está seguro de eliminar este producto?')) return;

    try {
      await this.productosService.delete(id).toPromise();
      alert('Producto eliminado correctamente');
      await this.cargarProductos();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      alert('Error al eliminar el producto');
    }
  }

  limpiarFormularioProducto(): void {
    this.productoForm.reset({ estatus: true, precioUnitario: 0.01 });
    this.editandoProducto = null;
  }

  limitWords(text: string | undefined, limit: number = 2): string {
    if (!text) return 'Sin descripción';
    const words = text.split(/\s+/);
    return words.length > limit
      ? words.slice(0, limit).join(' ') + '...'
      : text;
  }
}