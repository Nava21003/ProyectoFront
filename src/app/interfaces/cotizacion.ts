export interface DetalleCotizacion {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal?: number;
}

export interface Cotizacion {
  id: number;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono: string;
  notas?: string;
  fechaCreacion: Date;
  fechaModificacion?: Date;
  estatus: 'Pendiente' | 'Aprobada' | 'Rechazada' | 'Convertida';
  detalles: DetalleCotizacion[];
  subtotal?: number;
  total?: number;
}

export interface CrearCotizacion {
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono: string;
  notas?: string;
  detalles: Omit<DetalleCotizacion, 'subtotal'>[];
}

export interface ActualizarCotizacion extends Cotizacion {}