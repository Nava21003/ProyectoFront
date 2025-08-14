export interface ActualizarProveedor {
  id: number;
  nombre: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  estatus: boolean;
}
