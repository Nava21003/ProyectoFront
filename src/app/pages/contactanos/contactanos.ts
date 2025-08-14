import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PreguntasService } from '../../services/preguntas';

@Component({
  selector: 'app-contactanos',
  standalone: true,
  imports: [RouterLink, MatIconModule, CommonModule, FormsModule],
  templateUrl: './contactanos.html',
  styleUrl: './contactanos.css'
})
export class Contactanos {
  Auth = inject(Auth);
  preguntasService = inject(PreguntasService);

  mensajePregunta: string = '';
  enviando = false;
  mensajeEnviado = false;
  errorEnvio = false;
  mensajeError: string = '';

  enviarPregunta() {
    if (!this.mensajePregunta?.trim()) {
      this.errorEnvio = true;
      this.mensajeError = 'Por favor escribe tu pregunta';
      setTimeout(() => this.errorEnvio = false, 3000);
      return;
    }

    this.enviando = true;
    this.errorEnvio = false;

    this.preguntasService.crearPregunta({
      pregunta: this.mensajePregunta,
      fechaPregunta: new Date(),
      esDestacada: false
    }).subscribe({
      next: (respuesta) => {
        console.log('Pregunta enviada:', respuesta);
        this.mensajeEnviado = true;
        this.mensajePregunta = '';
        setTimeout(() => this.mensajeEnviado = false, 5000);
      },
      error: (error) => {
        console.error('Error al enviar pregunta:', error);
        this.errorEnvio = true;
        this.mensajeError = 'Error al enviar. Intenta nuevamente.';
        if (error.error) {
          console.log('Detalles del error:', error.error);
        }
      },
      complete: () => {
        this.enviando = false;
      }
    });
  }
}