import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PreguntaFAQ, RespuestaFAQ } from '../interfaces/preguntas';

@Injectable({
  providedIn: 'root'
})
export class PreguntasService {
  private apiUrl = environment.apiUrl + 'faq';

  constructor(private http: HttpClient) { }

  // Crear nueva pregunta
  crearPregunta(pregunta: Partial<PreguntaFAQ>): Observable<PreguntaFAQ> {
    return this.http.post<PreguntaFAQ>(this.apiUrl, pregunta, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
  }

  // Obtener todas las preguntas
  obtenerTodas(): Observable<PreguntaFAQ[]> {
    return this.http.get<PreguntaFAQ[]>(this.apiUrl);
  }

  // Obtener preguntas destacadas
  obtenerDestacadas(): Observable<PreguntaFAQ[]> {
    return this.http.get<PreguntaFAQ[]>(`${this.apiUrl}/destacadas`);
  }

  // Obtener pregunta por ID
  obtenerPorId(id: number): Observable<PreguntaFAQ> {
    return this.http.get<PreguntaFAQ>(`${this.apiUrl}/${id}`);
  }

  // Responder pregunta
  responderPregunta(preguntaId: number, respuesta: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/responder/${preguntaId}`,
      JSON.stringify(respuesta),
      {
        headers: { 'Content-Type': 'application/json' },
        responseType: 'text'
      }
    );
  }

  // Marcar/desmarcar como destacada
  toggleDestacar(preguntaId: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/destacar/${preguntaId}`,
      null,
      { responseType: 'text' }
    );
  }

  // Eliminar pregunta
  eliminarPregunta(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}