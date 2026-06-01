# Backend (Express + PostgreSQL)

## 1) Instalar dependencias del backend

```bash
cd backend
npm install
```

## 2) Configurar variables de entorno

Copia `.env.example` a `.env` y ajusta `DATABASE_URL`.

```bash
cp .env.example .env
```

## 3) Crear base de datos y esquema

```bash
createdb inventory_db
psql -U postgres -d inventory_db -f db/schema.sql
```

Este esquema ahora crea la estructura **sin datos de ejemplo** (todo inicia en 0).

Si ya tenias datos previos y quieres reiniciar desde cero:

```bash
dropdb inventory_db
createdb inventory_db
psql -U postgres -d inventory_db -f db/schema.sql
```

## 4) Levantar backend

```bash
npm run dev
```

Servidor en: `http://localhost:4000`

## Perfil master

Al crear el esquema, se registra automaticamente:

- Email: `master@gesta.com`
- Rol: `master`
- Plan: `EMPRESARIAL`

## Endpoints principales

- `GET /health`
- `GET /api/dashboard/stats`
- `GET/POST/PUT/DELETE /api/categories`
- `GET/POST/PUT/DELETE /api/suppliers`
- `GET/POST/PUT/DELETE /api/products`
- `GET/POST /api/movements`
- `GET /api/alerts`
- `PATCH /api/alerts/:id/read`

## Nota

Las respuestas de PostgreSQL salen en `snake_case` (por ejemplo `category_id`, `created_at`).
