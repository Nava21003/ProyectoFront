export interface VentaItem {
  id?: number;
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  precioPromedio?: number;   
} 

export interface Venta {
  id: number;
  cotizacionId?: number | null;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono: string;
  notas?: string;
  fechaVenta: Date;
  estatus: 'Procesando' | 'Completada' | 'Cancelada';
  detalles: VentaItem[];
  subtotal: number;
  total: number;
  pagado: boolean;
}

export interface CrearVenta {
  cotizacionId?: number | null;
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono: string;
  notas?: string;
  detalles: Omit<VentaItem, 'id' | 'subtotal'>[];
}

export interface ActualizarVenta extends Omit<Venta, 'fechaVenta' | 'estatus'> {
}