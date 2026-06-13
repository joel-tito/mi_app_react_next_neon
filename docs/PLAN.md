# PLAN - CRUD de Usuarios

Stack: Next.js (App Router) + TypeScript + Neon PostgreSQL

---

## Fase 1: Estructura del proyecto

- Crear carpetas según la estructura obligatoria:
  - `app/`, `app/usuarios/`, `app/api/usuarios/`
  - `src/lib/`, `src/services/`, `src/repositories/`, `src/schemas/`
  - `docs/`
- Inicializar proyecto Next.js con TypeScript si no existe
- Configurar `tsconfig.json` con path aliases (`@/` apuntando a `src/`)

---

## Fase 2: Conexión a base de datos

- Crear `src/lib/db.ts` con conexión a Neon PostgreSQL usando `@neondatabase/serverless`
- Variables de entorno en `.env.local`: `DATABASE_URL`
- Probar conexión

---

## Fase 3: Backend (API Routes)

- Crear `src/schemas/usuario.schema.ts` — validación Zod para crear/editar usuario
- Crear `src/repositories/usuarios.repository.ts` — consultas SQL (SELECT, INSERT, UPDATE, DELETE)
- Crear `src/services/usuarios.service.ts` — lógica de negocio (validar, llamar repo, transformar)
- Crear `app/api/usuarios/route.ts` — endpoints REST:
  - `GET /api/usuarios` — listar todos
  - `POST /api/usuarios` — crear
  - `PUT /api/usuarios` — editar
  - `DELETE /api/usuarios` — eliminar

---

## Fase 4: Frontend UI

- Crear `app/page.tsx` — página principal (redirige o muestra resumen)
- Crear `app/usuarios/page.tsx` — página de gestión de usuarios con:
  - Tabla listando usuarios
  - Formulario para crear/editar
  - Botón para eliminar
- UI moderna tipo dashboard SaaS: minimalista, limpia, responsive

---

## Fase 5: Integración y pruebas

- Conectar frontend con API Routes
- Probar flujo completo: crear, listar, editar, eliminar
- Manejar errores y estados de carga
- Revisar y ajustar detalles finales
