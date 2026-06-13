export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  created_at: string;
}

export interface CreateUsuario {
  nombre: string;
  email: string;
}

export interface UpdateUsuario {
  nombre?: string;
  email?: string;
}
