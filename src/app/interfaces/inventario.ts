export interface Inventario {
  id: number;
  productoId: number;
  nombreProducto?: string;
  unidadMedida?: string;
  entradas: number;
  salidas: number;
  existencias: number;
  costoUnitario: number;
  costoTotal: number;
  precioPromedio: number;
  ultimaActualizacion: Date;
}

export interface MovimientoInventario {
  id: number;
  productoId: number;
  tipoMovimiento: 'ENTRADA' | 'SALIDA';
  cantidad: number;
  precioUnitario: number;
  total: number;
  fechaMovimiento: Date;
  compraId?: number;
  ventaId?: number;
}

export interface RegistrarEntrada {
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  compraId?: number;
}

export interface RegistrarSalida {
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  ventaId?: number;
}