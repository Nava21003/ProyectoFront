export interface UpdateUserRequest {
  fullName: string;    // Nuevo nombre del usuario
  email: string;       // Nuevo correo electrónico
  roles: string[];     // Lista de roles actualizados (ej: ["admin", "user"])
}