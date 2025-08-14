import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Venta, CrearVenta, ActualizarVenta } from '../interfaces/ventas';

@Injectable({
  providedIn: 'root'
})
export class VentasService {
  private apiUrl = environment.apiUrl + 'venta';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Venta[]> {
    return this.http.get<Venta[]>(this.apiUrl);
  }

  getById(id: number): Observable<Venta> {
    return this.http.get<Venta>(`${this.apiUrl}/${id}`);
  }

  getByEstatus(estatus: string): Observable<Venta[]> {
    return this.http.get<Venta[]>(`${this.apiUrl}/estatus/${estatus}`);
  }

  create(venta: CrearVenta): Observable<Venta> {
    return this.http.post<Venta>(this.apiUrl, venta);
  }

  update(id: number, venta: ActualizarVenta): Observable<Venta> {
    return this.http.put<Venta>(`${this.apiUrl}/${id}`, venta);
  }

  completar(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/completar`, null);
  }

  cancelar(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/cancelar`, null);
  }

  marcarComoPagado(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/marcar-pagado`, null);
  }
}