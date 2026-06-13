Actúa como un Senior Full Stack Developer experto en Next.js, TypeScript y PostgreSQL (Neon).

Quiero construir una aplicación CRUD de usuarios simple, pero con arquitectura profesional real como en empresas.

---

STACK:
- Next.js (App Router)
- TypeScript
- Neon PostgreSQL
- API Routes (NO Express)

---

OBJETIVO:
CRUD de usuarios:
- crear
- listar
- editar
- eliminar

---

BASE DE DATOS (INMUTABLE):

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT NOW()
);

---

REQUISITO PRINCIPAL:
Usar arquitectura profesional de carpetas separando responsabilidades.

---

ESTRUCTURA OBLIGATORIA DEL PROYECTO:

app/
  page.tsx
  usuarios/
    page.tsx

app/api/
  usuarios/
    route.ts

src/
  lib/
    db.ts (conexión a Neon)
  services/
    usuarios.service.ts
  repositories/
    usuarios.repository.ts
  schemas/
    usuario.schema.ts

docs/
  PLAN.md

---

REGLAS DE ARQUITECTURA:

- API Routes solo reciben requests y devuelven respuestas
- Services contienen la lógica de negocio
- Repositories manejan consultas SQL
- Schemas validan datos (sin lógica de negocio)
- DB connection centralizada en lib/db.ts

---

REQUISITOS EDUCATIVOS:

1. Explicar cada archivo que crees
2. Comentar TODO el código
3. Enseñar por qué se separa en capas
4. Mantener buenas prácticas reales de industria
5. No mezclar lógica en un solo archivo

---

PLAN OBLIGATORIO:

Antes de escribir código:

- crear carpeta docs/
- crear docs/PLAN.md
- definir fases del proyecto:
  1. estructura
  2. conexión DB
  3. backend API
  4. frontend UI
  5. integración

NO escribir código hasta aprobación del plan.

---

ESTILO:

UI moderna tipo dashboard SaaS:
- limpio
- minimalista
- profesional
- responsive