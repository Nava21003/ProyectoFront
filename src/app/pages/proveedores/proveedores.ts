import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ProveedoresService } from '../../services/proveedores';
import { Proveedor } from '../../interfaces/proveedor';
import { ActualizarProveedor } from '../../interfaces/actualizar-proveedor';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, MatIconModule],
  templateUrl: './proveedores.html',
  styleUrls: ['./proveedores.css']
})
export class ProveedoresComponent implements OnInit {
  proveedores: Proveedor[] = [];
  proveedorForm: FormGroup;
  editandoProveedor: Proveedor | null = null;
  loading: boolean = true;

  constructor(
    private fb: FormBuilder,
    private proveedoresService: ProveedoresService
  ) {
    this.proveedorForm = this.fb.group({
      nombre: ['', Validators.required],
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      direccion: ['', Validators.required]
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarProveedores();
    this.loading = false;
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

  editarProveedor(proveedor: Proveedor): void {
    this.editandoProveedor = proveedor;
    this.proveedorForm.patchValue({
      nombre: proveedor.nombre,
      telefono: proveedor.telefono,
      direccion: proveedor.direccion
    });
  }

  async guardarProveedor(): Promise<void> {
    if (this.proveedorForm.invalid) {
      alert('Por favor complete todos los campos requeridos');
      return;
    }

    const proveedorData = this.proveedorForm.value;

    try {
      if (this.editandoProveedor) {
        // ⚠️ Solución: Incluimos el ID en los datos a actualizar
        const actualizarData: ActualizarProveedor = {
          id: this.editandoProveedor.id, // ¡Añade esta línea!
          ...proveedorData,
          estatus: this.editandoProveedor.estatus
        };
        await this.proveedoresService.update(this.editandoProveedor.id, actualizarData).toPromise();
        alert('Proveedor actualizado correctamente');
      } else {
        await this.proveedoresService.create(proveedorData).toPromise();
        alert('Proveedor creado correctamente');
      }

      await this.cargarProveedores();
      this.limpiarFormularioProveedor();
    } catch (error) {
      console.error('Error al guardar proveedor:', error);
      alert('Error al guardar el proveedor');
    }
  }

  async eliminarProveedor(id: number): Promise<void> {
    if (!confirm('¿Está seguro de eliminar este proveedor?')) return;

    try {
      await this.proveedoresService.delete(id).toPromise();
      alert('Proveedor eliminado correctamente');
      await this.cargarProveedores();
    } catch (error) {
      console.error('Error al eliminar proveedor:', error);
      alert('Error al eliminar el proveedor');
    }
  }

  limpiarFormularioProveedor(): void {
    this.proveedorForm.reset();
    this.editandoProveedor = null;
  }

  limitDireccion(direccion: string | undefined, limit: number = 2): string {
    if (!direccion) return 'Sin dirección';
    return direccion.length > limit
      ? direccion.substring(0, limit) + '...'
      : direccion;
  }
}