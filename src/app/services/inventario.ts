import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Inventario, MovimientoInventario, RegistrarEntrada, RegistrarSalida } from '../interfaces/inventario';

@Injectable({
  providedIn: 'root'
})
export class InventarioService {
  private apiUrl = environment.apiUrl + 'inventario';

  constructor(private http: HttpClient) {}

  // Obtener todo el inventario
  getAll(): Observable<Inventario[]> {
    return this.http.get<Inventario[]>(this.apiUrl);
  }

  // Obtener inventario por producto
  getByProductoId(productoId: number): Observable<Inventario> {
    return this.http.get<Inventario>(`${this.apiUrl}/producto/${productoId}`);
  }

  // Obtener todos los movimientos de inventario
  getMovimientos(): Observable<MovimientoInventario[]> {
    return this.http.get<MovimientoInventario[]>(`${this.apiUrl}/movimientos`);
  }

  // Obtener movimientos por producto
  getMovimientosByProducto(productoId: number): Observable<MovimientoInventario[]> {
    return this.http.get<MovimientoInventario[]>(`${this.apiUrl}/movimientos/producto/${productoId}`);
  }

  // Registrar una entrada en el inventario
  registrarEntrada(entrada: RegistrarEntrada): Observable<Inventario> {
    return this.http.post<Inventario>(`${this.apiUrl}/entrada`, entrada);
  }

  // Registrar una salida en el inventario
  registrarSalida(salida: RegistrarSalida): Observable<Inventario> {
    return this.http.post<Inventario>(`${this.apiUrl}/salida`, salida);
  }
}