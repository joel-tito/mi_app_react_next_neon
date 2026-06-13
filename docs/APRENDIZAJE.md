# Guía de Aprendizaje — CRUD de Usuarios

Stack: Next.js (App Router) + TypeScript + Neon PostgreSQL

---

## Arquitectura General (Separación por Capas)

```
Frontend (React)  →  API Routes  →  Service  →  Repository  →  DB (Neon)
```

Cada capa tiene una responsabilidad única y no hace el trabajo de otra:

| Capa | Rol | No hace |
|------|-----|---------|
| **API Route** | Recibe HTTP request, devuelve HTTP response | Lógica de negocio, SQL |
| **Service** | Lógica de negocio, validaciones | Consultas SQL, HTTP |
| **Repository** | Consultas SQL a la BD | Validaciones, HTTP |
| **Schema** | Definir tipos/estructuras de datos | Lógica de negocio, SQL |
| **DB Connection** | Conexión centralizada a la BD | Consultas específicas |

---

## Estructura de Carpetas

```
mi-app/
├── .env.local              ← Variable de entorno con URL de Neon
├── .gitignore
├── next.config.ts          ← Configuración de Next.js
├── tsconfig.json           ← Configuración de TypeScript (alias @/ → ./src/*)
├── package.json            ← Dependencias
│
├── src/
│   ├── app/                ← CÓDIGO FRONTEND (páginas y layout)
│   │   ├── layout.tsx      ← Layout raíz (html, body, fuentes)
│   │   ├── page.tsx        ← Página principal (/) con link a usuarios
│   │   ├── globals.css     ← Estilos globales
│   │   ├── favicon.ico
│   │   ├── componentes/    ← Componentes reutilizables del frontend
│   │   ├── contacto/       ← Otra página de ejemplo
│   │   ├── api/            ← CÓDIGO BACKEND (API Routes)
│   │   │   └── usuarios/
│   │   │       └── route.ts ← Endpoints REST (GET, POST, PUT, DELETE)
│   │   └── usuarios/
│   │       └── page.tsx    ← Página de gestión de usuarios (frontend)
│   │
│   ├── lib/
│   │   └── db.ts           ← Conexión centralizada a Neon PostgreSQL
│   │
│   ├── schemas/
│   │   └── usuario.schema.ts ← Interfaces TypeScript (Usuario, CreateUsuario, UpdateUsuario)
│   │
│   ├── services/
│   │   └── usuarios.service.ts ← Lógica de negocio y validaciones
│   │
│   └── repositories/
│       └── usuarios.repository.ts ← Consultas SQL a la BD
│
└── docs/
    ├── PLAN.md             ← Plan original del proyecto
    └── APRENDIZAJE.md      ← Este archivo
```

---

## Explicación de Cada Archivo

### 1. `.env.local` — Conexión a la Base de Datos

```
DATABASE_URL=postgresql://...
```

Aquí se guarda la URL de conexión a Neon PostgreSQL. Es un archivo sensible que **no se sube a git** (`.gitignore` lo excluye). Next.js lo lee automáticamente al iniciar.

---

### 2. `src/lib/db.ts` — Conexión Centralizada a Neon

```ts
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);
export default sql;
```

- **Ubicación:** `src/lib/db.ts`
- **Propósito:** Crear una única instancia de conexión a la base de datos.
- **Cómo funciona:** La función `neon()` de `@neondatabase/serverless` recibe la URL de conexión y devuelve una función `sql` que se usa para hacer consultas con template strings: `` sql`SELECT * FROM usuarios` ``.
- **Por qué centralizada:** Si en el futuro cambias la base de datos, solo modificas este archivo. Todos los repositorios importan desde aquí.

---

### 3. `src/schemas/usuario.schema.ts` — Definición de Tipos

```ts
export interface Usuario { id: number; nombre: string; email: string; created_at: string; }
export interface CreateUsuario { nombre: string; email: string; }
export interface UpdateUsuario { nombre?: string; email?: string; }
```

- **Ubicación:** `src/schemas/usuario.schema.ts`
- **Propósito:** Definir las estructuras de datos que usa la aplicación.
- **Usa:** Solo TypeScript nativo (sin Zod ni otras librerías de validación).
- **Por qué separado:** Centraliza los tipos para que repository, service y frontend usen los mismos contratos.

---

### 4. `src/repositories/usuarios.repository.ts` — Consultas SQL

```ts
import sql from "@/lib/db";

export async function findAll() {
  return await sql`SELECT * FROM usuarios ORDER BY created_at DESC`;
}
```

- **Ubicación:** `src/repositories/usuarios.repository.ts`
- **Propósito:** Contener TODAS las consultas SQL. Cada función es una operación atómica contra la BD.
- **Funciones:**
  - `findAll()` → `SELECT` con orden descendente
  - `findById(id)` → `SELECT ... WHERE id = $1`
  - `create(data)` → `INSERT ... RETURNING *`
  - `update(id, nombre, email)` → `UPDATE ... RETURNING *`
  - `remove(id)` → `DELETE ... RETURNING *`
- **RETURNING \*:** Devuelve el registro afectado para confirmar la operación.
- **Prevención de SQL Injection:** Usa template strings con `${}` que `@neondatabase/serverless` convierte automáticamente en parámetros seguros (`$1`, `$2`, etc.).
- **Por qué separado:** Si cambias de base de datos o quieres optimizar queries, solo tocas este archivo. El service no necesita saber SQL.

---

### 5. `src/services/usuarios.service.ts` — Lógica de Negocio

```ts
import * as repo from "@/repositories/usuarios.repository";

export async function crear(data: CreateUsuario) {
  // validar
  if (!data.nombre || data.nombre.trim().length < 2) throw new Error(...);
  // sanitizar
  return repo.create({ nombre: data.nombre.trim(), email: data.email.trim().toLowerCase() });
}
```

- **Ubicación:** `src/services/usuarios.service.ts`
- **Propósito:** Orquestar la lógica de negocio. Valida datos, sanitiza entradas, decide qué repository llamar.
- **Validaciones:**
  - Nombre: mínimo 2 caracteres
  - Email: formato válido (regex simple)
  - ID: debe ser número positivo
  - Existencia: verifica que el usuario exista antes de actualizar/eliminar
- **Transformaciones:** `trim()` elimina espacios extras; `toLowerCase()` normaliza emails.
- **Por qué separado:** Aísla las reglas de negocio. Si mañana cambia que el nombre debe tener 3 caracteres o el email debe ser único, solo modificas este archivo.

---

### 6. `src/app/api/usuarios/route.ts` — API Routes (Backend)

- **Ubicación:** `src/app/api/usuarios/route.ts`
- **Propósito:** Exponer endpoints HTTP que llama al service.
- **Endpoints:**

| Método | URL | Uso |
|--------|-----|-----|
| `GET` | `/api/usuarios` | Listar todos los usuarios |
| `GET` | `/api/usuarios?id=1` | Obtener un usuario por ID |
| `POST` | `/api/usuarios` | Crear un usuario (body JSON) |
| `PUT` | `/api/usuarios?id=1` | Actualizar un usuario (body JSON) |
| `DELETE` | `/api/usuarios?id=1` | Eliminar un usuario |

- **Flujo de cada endpoint:**
  1. Recibe el request (`NextRequest`)
  2. Extrae datos (query params o body)
  3. Llama al service correspondiente
  4. Captura errores y responde con `NextResponse.json()` + status code
- **Códigos de respuesta:**
  - `200` — OK
  - `201` — Creado (POST)
  - `400` — Error de validación
  - `404` — Usuario no encontrado
- **Por qué separado:** La API Route es solo un "traductor" entre HTTP y el service. No tiene lógica de negocio ni SQL.

---

### 7. `src/app/usuarios/page.tsx` — Frontend (Página de Usuarios)

- **Ubicación:** `src/app/usuarios/page.tsx`
- **Propósito:** Interfaz de usuario para gestionar usuarios.
- **Tecnologías:** React 19 con hooks (`useState`, `useEffect`), Tailwind CSS v4, fetch API nativa.
- **Directiva `"use client"`:** Necesaria porque el componente usa interactividad del navegador (estado, eventos, fetch).
- **Funcionalidad:**
  - **Listar:** Al montar el componente, hace `fetch("/api/usuarios")` y muestra los datos en una tabla.
  - **Crear:** Botón "+ Nuevo Usuario" abre un modal con formulario.
  - **Editar:** Botón "Editar" abre el mismo modal precargado con los datos del usuario.
  - **Eliminar:** Botón "Eliminar" pide confirmación y envía `DELETE`.
- **Estados manejados:**
  - Carga inicial (fetch en `useEffect`)
  - Lista vacía ("No hay usuarios registrados")
  - Errores del servidor (se muestran en el modal)
  - Modal abierto/cerrado
- **Responsive:** La columna "Creado" se oculta en pantallas pequeñas con `hidden md:table-cell`.

---

### 8. `src/app/page.tsx` — Página Principal

- **Ubicación:** `src/app/page.tsx`
- **Propósito:** Página de bienvenida con un enlace a la sección de usuarios.
- **Sin `"use client"`:** Es un componente de servidor (no necesita interactividad).

---

### 9. `src/app/layout.tsx` — Layout Raíz

- **Ubicación:** `src/app/layout.tsx`
- **Propósito:** Definir la estructura HTML base (`<html>`, `<body>`) y fuentes globales (Geist).
- **Metadata:** Título y descripción para SEO.
- **Tailwind:** Las fuentes Geist se inyectan como variables CSS para usarlas con Tailwind.

---

### 10. `tsconfig.json` — TypeScript y Path Alias

```json
{
  "paths": {
    "@/*": ["./src/*"]
  }
}
```

- **`@/`** es un alias que apunta a `./src/`. Así puedes importar archivos con:
  ```ts
  import sql from "@/lib/db";           // en vez de ../../lib/db
  import type { Usuario } from "@/schemas/usuario.schema";
  ```
- **Ventaja:** Las importaciones son limpias y no importa qué tan anidado esté el archivo.

---

### 11. `package.json` — Dependencias

**Dependencias de producción:**
| Paquete | Propósito |
|---------|-----------|
| `next` | Framework React con App Router |
| `react` / `react-dom` | Librería de UI |
| `@neondatabase/serverless` | Cliente HTTP para Neon PostgreSQL |

**DevDependencias:**
| Paquete | Propósito |
|---------|-----------|
| `typescript` | Tipado estático |
| `tailwindcss` | Estilos utility-first |
| `eslint` | Linter de código |
| `@types/*` | Tipos para Node y React |

---

## Flujo Completo de Datos (Ejemplo: Crear Usuario)

```
1. Usuario llena formulario en /usuarios y hace clic en "Crear"
2. React hace: fetch("POST /api/usuarios", body: { nombre, email })
3. API Route (route.ts) recibe el request, extrae el body
4. API Route llama a service.crear({ nombre, email })
5. Service valida: nombre >= 2 chars, email con formato válido, sanitiza
6. Service llama a repo.create({ nombre, email })
7. Repository ejecuta: INSERT INTO usuarios ... RETURNING *
8. Neon inserta en la tabla y devuelve el registro creado
9. El registro sube: Repository → Service → API Route
10. API Route responde con NextResponse.json(usuario, { status: 201 })
11. React recibe la respuesta, cierra el modal y refresca la lista
```

---

## Buenas Prácticas Aplicadas

1. **Separación de responsabilidades** — Cada archivo tiene un solo propósito
2. **Conexión centralizada** — `lib/db.ts` es el único punto de conexión a BD
3. **Validación en Service** — No en API Route ni en Repository
4. **SQL injection prevenido** — Template strings de Neon son parametrizados
5. **Sanitización de entrada** — `trim()`, `toLowerCase()`
6. **Manejo de errores** — Cada capa captura y transforma errores apropiadamente
7. **Códigos HTTP correctos** — 201 para creación, 404 para no encontrado, 400 para validación
8. **Responsive** — Tabla se adapta a pantallas pequeñas
9. **TypeScript estricto** — Interfaces compartidas entre frontend y backend
10. **Path alias** — `@/` evita imports relativos confusos

---

## Comandos Útiles

```bash
npm run dev      # Iniciar servidor de desarrollo (http://localhost:3000)
npm run build    # Compilar para producción (verifica errores)
npm run start    # Iniciar servidor de producción
npm run lint     # Corregir estilo de código
```
