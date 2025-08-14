export interface RespuestaComentarioDto {
  id?: number; 
  comentarioId: number;
  mensajeRespuesta: string;
  fechaRespuesta: string;
  respondidoPor: string;
}