import { NextRequest, NextResponse } from "next/server";
import * as service from "@/services/usuarios.service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const usuario = await service.obtenerPorId(Number(id));
      return NextResponse.json(usuario);
    }

    const usuarios = await service.listar();
    return NextResponse.json(usuarios);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    const status = message === "Usuario no encontrado" ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const usuario = await service.crear(body);
    return NextResponse.json(usuario, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID es requerido" }, { status: 400 });
    }

    const body = await request.json();
    const usuario = await service.actualizar(Number(id), body);
    return NextResponse.json(usuario);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    const status = message === "Usuario no encontrado" ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID es requerido" }, { status: 400 });
    }

    await service.eliminar(Number(id));
    return NextResponse.json({ mensaje: "Usuario eliminado correctamente" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    const status = message === "Usuario no encontrado" ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
