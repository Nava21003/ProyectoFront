import { Component, inject, OnInit } from '@angular/core';
import { Auth } from '../../services/auth';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ComentariosDto } from '../../interfaces/comentario';
import { PreguntaFAQ } from '../../interfaces/preguntas';
import { CommonModule } from '@angular/common';
import { Comentarios } from '../../services/comentarios';
import { PreguntasService } from '../../services/preguntas';

@Component({
  selector: 'app-sobre-nosotros',
  standalone: true,
  imports: [RouterLink, MatIconModule, FormsModule, CommonModule],
  templateUrl: './sobre-nosotros.html',
  styleUrls: ['./sobre-nosotros.css']
})
export class SobreNosotros implements OnInit {
  private authService = inject(Auth);
  private comentariosService = inject(Comentarios);
  private preguntasService = inject(PreguntasService);
  
  // Propiedades para comentarios
  nuevoComentario: string = '';
  comentarios: ComentariosDto[] = [];
  
  // Propiedades para preguntas frecuentes
  preguntasDestacadas: PreguntaFAQ[] = [];
  cargandoPreguntas: boolean = true;
  errorPreguntas: boolean = false;

  get usuarioActual() {
    return this.authService.getUserDetail();
  }

  get estaAutenticado(): boolean {
    return this.authService.isLoggedIn();
  }

  // Métodos para comentarios
  enviarComentario() {
    if (!this.nuevoComentario.trim()) return;

    const comentarioData: Partial<ComentariosDto> = {
      mensaje: this.nuevoComentario,
      nombreCliente: this.usuarioActual?.fullName || 'Anónimo',
      correoCliente: this.usuarioActual?.email || '',
      clienteId: this.usuarioActual?.id?.toString() || '',
      fechaComentario: new Date()
    };

    this.comentariosService.create(comentarioData).subscribe({
      next: () => {
        this.nuevoComentario = '';
        this.cargarComentarios();
      },
      error: (err) => {
        console.error('Error al enviar comentario', err);
      }
    });
  }

  cargarComentarios() {
    this.comentariosService.getAll().subscribe({
      next: (data) => {
        this.comentarios = data;
      },
      error: (err) => {
        console.error('Error al cargar comentarios', err);
      }
    });
  }

  // Métodos para preguntas frecuentes
  cargarPreguntasDestacadas() {
    this.cargandoPreguntas = true;
    this.errorPreguntas = false;
    
    this.preguntasService.obtenerDestacadas().subscribe({
      next: (preguntas) => {
        this.preguntasDestacadas = preguntas;
        this.cargandoPreguntas = false;
      },
      error: (err) => {
        console.error('Error al cargar preguntas destacadas', err);
        this.errorPreguntas = true;
        this.cargandoPreguntas = false;
      }
    });
  }

  ngOnInit() {
    this.cargarComentarios();
    this.cargarPreguntasDestacadas();
  }
}