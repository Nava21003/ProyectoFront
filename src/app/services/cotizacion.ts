// services/cotizacion.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cotizacion, CrearCotizacion, ActualizarCotizacion } from '../interfaces/cotizacion';
import { Venta } from '../interfaces/ventas';

@Injectable({
  providedIn: 'root'
})
export class CotizacionService {
  private apiUrl = `${environment.apiUrl}cotizacion`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<Cotizacion[]> {
    return this.http.get<Cotizacion[]>(this.apiUrl);
  }

  getById(id: number): Observable<Cotizacion> {
    return this.http.get<Cotizacion>(`${this.apiUrl}/${id}`);
  }

  create(cotizacion: CrearCotizacion): Observable<Cotizacion> {
    // Calcular subtotales si no vienen
    const detallesConSubtotal = cotizacion.detalles.map(d => ({
      ...d,
      subtotal: d.cantidad * d.precioUnitario
    }));
    
    const cotizacionCompleta = {
      ...cotizacion,
      detalles: detallesConSubtotal,
      fechaCreacion: new Date(),
      estatus: 'Pendiente'
    };

    return this.http.post<Cotizacion>(this.apiUrl, cotizacionCompleta);
  }

  update(id: number, cotizacion: ActualizarCotizacion): Observable<Cotizacion> {
    return this.http.put<Cotizacion>(`${this.apiUrl}/${id}`, cotizacion);
  }

  aprobar(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/aprobar`, null);
  }

  rechazar(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/rechazar`, null);
  }

  convertirAVenta(id: number): Observable<Venta> {
    return this.http.post<Venta>(`${this.apiUrl}/${id}/convertir-a-venta`, null);
  }
}