import { RespuestaComentarioDto } from "./respuesta-comentario";

export interface ComentariosDto {
  id: number;
  clienteId?: string;
  nombreCliente?: string;
  correoCliente?: string;
  mensaje?: string;
  fechaComentario: Date;
  respuesta?: RespuestaComentarioDto;
}
