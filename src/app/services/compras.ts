import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Compra, CrearCompra, ActualizarCompra } from '../interfaces/compras';

@Injectable({
  providedIn: 'root'
})
export class ComprasService {
  private apiUrl = environment.apiUrl + 'compras';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Compra[]> {
    return this.http.get<Compra[]>(this.apiUrl);
  }

  getById(id: number): Observable<Compra> {
    return this.http.get<Compra>(`${this.apiUrl}/${id}`);
  }

  create(compra: CrearCompra): Observable<Compra> {
    return this.http.post<Compra>(this.apiUrl, compra);
  }

  update(id: number, compra: ActualizarCompra): Observable<Compra> {
    return this.http.put<Compra>(`${this.apiUrl}/${id}`, compra);
  }

  cancelar(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/cancelar/${id}`, null);
  }

  pagar(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/pagar/${id}`, null);
  }
}