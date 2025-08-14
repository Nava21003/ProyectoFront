export interface RespuestaFAQ {
  id?: number;
  preguntaId: number;
  fechaRespuesta: Date;
  mensajeRespuesta: string;
  respondidoPor: string;
}

export interface PreguntaFAQ {
  id: number;
  usuarioId?: string;
  nombreUsuario?: string;
  correoUsuario?: string;
  pregunta: string;
  fechaPregunta: Date;
  esDestacada: boolean;
  respuesta?: RespuestaFAQ;
}