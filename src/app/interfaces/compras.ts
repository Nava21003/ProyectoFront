export interface Producto {
  id: number;
  nombre: string;
  descripcion?: string;
  precioUnitario: number;
  unidad: string;
  estatus: boolean;
}

export interface DetalleCompra {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal?: number;
}

export interface Compra {
  id: number;
  proveedorId: number;
  fechaCompra: Date;
  pagado: boolean;
  detalles: DetalleCompra[];
  nombreProveedor?: string;
  nombreProducto?: string;
  cantidad?: number;
  total?: number;
}

export interface CrearCompra {
  proveedorId: number;
  detalles: Omit<DetalleCompra, 'subtotal'>[];
}

export interface ActualizarCompra extends Compra {}

