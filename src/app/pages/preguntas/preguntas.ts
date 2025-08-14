import { Component, OnInit } from '@angular/core';
import { PreguntaFAQ } from '../../interfaces/preguntas';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';
import { PreguntasService } from '../../services/preguntas';

@Component({
  standalone: true,
  imports: [FormsModule, MatIconModule, CommonModule],
  selector: 'app-admin-preguntas',
  templateUrl: './preguntas.html',
  styleUrls: ['./preguntas.css']
})
export class PreguntasComponent implements OnInit {
  preguntas: (PreguntaFAQ & { nuevaRespuesta: string })[] = [];

  constructor(
    private preguntasService: PreguntasService,
    private authService: Auth
  ) {}

  ngOnInit(): void {
    this.cargarPreguntas();
  }

  cargarPreguntas(): void {
    this.preguntasService.obtenerTodas().subscribe({
      next: (data) => {
        this.preguntas = data.map(p => ({...p, nuevaRespuesta: ''}));
      },
      error: (err) => {
        console.error('Error al cargar preguntas', err);
      }
    });
  }

  responderPregunta(preguntaId: number, respuesta: string): void {
    if (!respuesta.trim()) return;

    this.preguntasService.responderPregunta(preguntaId, respuesta).subscribe({
      next: () => {
        const pregunta = this.preguntas.find(p => p.id === preguntaId);
        if (pregunta) {
          pregunta.respuesta = {
            preguntaId: preguntaId,
            mensajeRespuesta: respuesta,
            fechaRespuesta: new Date(),
            respondidoPor: 'Administrador'
          };
          pregunta.nuevaRespuesta = '';
        }
      },
      error: (err) => {
        console.error('Error al responder pregunta', err);
        alert('Error al enviar la respuesta. URL: ' + err.url);
      }
    });
  }

  toggleDestacar(preguntaId: number): void {
    this.preguntasService.toggleDestacar(preguntaId).subscribe({
      next: () => {
        const pregunta = this.preguntas.find(p => p.id === preguntaId);
        if (pregunta) {
          pregunta.esDestacada = !pregunta.esDestacada;
        }
      },
      error: (err) => {
        console.error('Error al destacar pregunta', err);
        alert('Error al actualizar el estado de destacado.');
      }
    });
  }

  eliminarPregunta(id: number): void {
    if (confirm('¿Estás seguro de eliminar esta pregunta?')) {
      this.preguntasService.eliminarPregunta(id).subscribe({
        next: () => {
          this.preguntas = this.preguntas.filter(p => p.id !== id);
        },
        error: (err) => {
          console.error('Error al eliminar pregunta', err);
          alert('Error al eliminar la pregunta.');
        }
      });
    }
  }
}