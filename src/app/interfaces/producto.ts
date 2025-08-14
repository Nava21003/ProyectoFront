export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precioUnitario: number;
  unidad?: string;
  estatus: boolean;
}