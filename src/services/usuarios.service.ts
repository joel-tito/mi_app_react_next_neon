import * as repo from "@/repositories/usuarios.repository";
import type { CreateUsuario, UpdateUsuario, Usuario } from "@/schemas/usuario.schema";

function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function listar(): Promise<Usuario[]> {
  return repo.findAll();
}

export async function obtenerPorId(id: number): Promise<Usuario> {
  if (isNaN(id) || id <= 0) {
    throw new Error("ID inválido");
  }
  const usuario = await repo.findById(id);
  if (!usuario) {
    throw new Error("Usuario no encontrado");
  }
  return usuario;
}

export async function crear(data: CreateUsuario): Promise<Usuario> {
  if (!data.nombre || data.nombre.trim().length < 2) {
    throw new Error("El nombre debe tener al menos 2 caracteres");
  }
  if (!data.email || !validarEmail(data.email)) {
    throw new Error("Email inválido");
  }
  return repo.create({
    nombre: data.nombre.trim(),
    email: data.email.trim().toLowerCase(),
  });
}

export async function actualizar(id: number, data: UpdateUsuario): Promise<Usuario> {
  if (isNaN(id) || id <= 0) {
    throw new Error("ID inválido");
  }

  const existente = await repo.findById(id);
  if (!existente) {
    throw new Error("Usuario no encontrado");
  }

  const nombre = data.nombre?.trim() ?? existente.nombre;
  const email = data.email?.trim().toLowerCase() ?? existente.email;

  if (nombre.length < 2) {
    throw new Error("El nombre debe tener al menos 2 caracteres");
  }
  if (!validarEmail(email)) {
    throw new Error("Email inválido");
  }

  const actualizado = await repo.update(id, nombre, email);
  return actualizado!;
}

export async function eliminar(id: number): Promise<void> {
  if (isNaN(id) || id <= 0) {
    throw new Error("ID inválido");
  }
  const eliminado = await repo.remove(id);
  if (!eliminado) {
    throw new Error("Usuario no encontrado");
  }
}
