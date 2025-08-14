export interface CrearProducto {
  id: number;
  nombre: string;
  descripcion?: string;
  precioUnitario: number;
  unidad?: string;
  estatus: boolean;
}
