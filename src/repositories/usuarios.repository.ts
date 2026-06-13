import sql from "@/lib/db";
import type { Usuario, CreateUsuario } from "@/schemas/usuario.schema";

export async function findAll(): Promise<Usuario[]> {
  const result = await sql`SELECT * FROM usuarios ORDER BY created_at DESC`;
  return result as Usuario[];
}

export async function findById(id: number): Promise<Usuario | null> {
  const result = await sql`SELECT * FROM usuarios WHERE id = ${id}`;
  return (result as Usuario[])[0] ?? null;
}

export async function create(data: CreateUsuario): Promise<Usuario> {
  const result = await sql`
    INSERT INTO usuarios (nombre, email)
    VALUES (${data.nombre}, ${data.email})
    RETURNING *
  `;
  return (result as Usuario[])[0];
}

export async function update(id: number, nombre: string, email: string): Promise<Usuario | null> {
  const result = await sql`
    UPDATE usuarios SET nombre = ${nombre}, email = ${email}
    WHERE id = ${id}
    RETURNING *
  `;
  return (result as Usuario[])[0] ?? null;
}

export async function remove(id: number): Promise<Usuario | null> {
  const result = await sql`DELETE FROM usuarios WHERE id = ${id} RETURNING *`;
  return (result as Usuario[])[0] ?? null;
}
