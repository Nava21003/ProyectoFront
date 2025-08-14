import { Component, OnInit } from '@angular/core';
import { ComentariosDto } from '../../interfaces/comentario';
import { Comentarios } from '../../services/comentarios';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';

@Component({
  standalone: true,
  imports: [FormsModule, MatIconModule, CommonModule],
  selector: 'app-admin-comentarios',
  templateUrl: './comentarios.html',
  styleUrls: ['./comentarios.css']
})
export class ComentariosComponent implements OnInit {
  comentarios: (ComentariosDto & { nuevaRespuesta: string })[] = [];

  constructor(
    private comentariosService: Comentarios,
    private authService: Auth
  ) {}

  ngOnInit(): void {
    this.cargarComentarios();
  }

  cargarComentarios(): void {
    this.comentariosService.getAll().subscribe({
      next: (data) => {
        this.comentarios = data.map(c => ({...c, nuevaRespuesta: ''}));
      },
      error: (err) => {
        console.error('Error al cargar comentarios', err);
      }
    });
  }

  responderComentario(comentarioId: number, respuesta: string): void {
  if (!respuesta.trim()) return;

  this.comentariosService.responderComentario(comentarioId, respuesta).subscribe({
    next: () => {
      const comentario = this.comentarios.find(c => c.id === comentarioId);
      if (comentario) {
        comentario.respuesta = {
          comentarioId: comentarioId,
          mensajeRespuesta: respuesta,
          fechaRespuesta: new Date().toISOString(),
          respondidoPor: 'Administrador'
        };
        comentario.nuevaRespuesta = '';
      }
    },
    error: (err) => {
      console.error('Error al responder comentario', err);
      alert('Error al enviar la respuesta. URL: ' + err.url);
    }
  });
}

  eliminarComentario(id: number): void {
    if (confirm('¿Estás seguro de eliminar este comentario?')) {
      this.comentariosService.delete(id).subscribe({
        next: () => {
          this.comentarios = this.comentarios.filter(c => c.id !== id);
        },
        error: (err) => {
          console.error('Error al eliminar comentario', err);
          alert('Error al eliminar el comentario.');
        }
      });
    }
  }
}