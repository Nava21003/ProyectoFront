import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Proveedor } from '../interfaces/proveedor';
import { CrearProveedor } from '../interfaces/crear-proveedor';
import { ActualizarProveedor } from '../interfaces/actualizar-proveedor';

@Injectable({
  providedIn: 'root'
})
export class ProveedoresService {
  private apiUrl = environment.apiUrl + 'proveedores';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Proveedor[]> {
    return this.http.get<Proveedor[]>(this.apiUrl);
  }

  getById(id: number): Observable<Proveedor> {
    return this.http.get<Proveedor>(`${this.apiUrl}/${id}`);
  }

  create(proveedor: CrearProveedor): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(this.apiUrl, proveedor);
  }

  update(id: number, proveedor: ActualizarProveedor): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/${id}`, proveedor);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
