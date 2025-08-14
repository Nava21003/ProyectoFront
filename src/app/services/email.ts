import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Creamos una interfaz para definir la estructura del cuerpo del email.
export interface EmailRequest {
  to: string;
  subject: string;
  body: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private apiUrl = 'http://localhost:5000/api/email';

  constructor(private http: HttpClient) { }

  sendEmailAsync(emailData: EmailRequest): Observable<any> {
    return this.http.post(this.apiUrl, emailData);
  }
}
