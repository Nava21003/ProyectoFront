export interface BusinessSummary {
  ventasTotales: number;
  totalVentas: number;
  ventasPagadas: number;
  ventasNoPagadas: number;
  comprasTotales: number;
  totalCompras: number;
  comprasPagadas: number;
  comprasNoPagadas: number;
  totalCotizaciones: number;
  cotizacionesAprobadas: number;
  cotizacionesConvertidas: number;
  cotizacionesRechazadas: number;
  cotizacionesPendientes: number;
  productosBajoInventario: number;
}

export interface SalesPeriod {
  period?: Date; // Para tipo 'day'
  year?: number;
  weekNumber?: number; // Para tipo 'week'
  weekStartDate?: Date;
  monthNumber?: number; // Para tipo 'month'
  monthName?: string;
  totalSales: number;
  salesCount: number;
  totalItemsSold: number;
}

export interface TopSellingProduct {
  productoId: number;
  productoNombre: string;
  unidadMedida: string;
  totalVendido: number;
  totalIngresos: number;
  precioPromedioVenta: number;
}

export interface ProductProfitability {
  productoId: number;
  productoNombre: string;
  unidadMedida: string;
  totalVendido: number;
  totalIngresosVenta: number;
  precioPromedioVenta: number;
  precioPromedioCompra: number;
  gananciaBruta: number;
  margenGananciaPorcentaje: number;
}