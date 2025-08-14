import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ComentariosDto } from '../interfaces/comentario';

@Injectable({
  providedIn: 'root'
})
export class Comentarios {
  private apiUrl = environment.apiUrl + 'comentarios';

  constructor(private http: HttpClient) {}

  create(comentario: Partial<ComentariosDto>): Observable<ComentariosDto> {
    return this.http.post<ComentariosDto>(this.apiUrl, comentario);
  }

  getAll(): Observable<ComentariosDto[]> {
    return this.http.get<ComentariosDto[]>(this.apiUrl);
  }

  getById(id: number): Observable<ComentariosDto> {
    return this.http.get<ComentariosDto>(`${this.apiUrl}/${id}`);
  }

    responderComentario(comentarioId: number, respuesta: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/responder/${comentarioId}`,
      JSON.stringify(respuesta),
      {
        headers: { 'Content-Type': 'application/json' },
        responseType: 'text'
      }
    );
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}