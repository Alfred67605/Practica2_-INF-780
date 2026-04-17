# Books API - Seguimiento de Libros Leídos

API RESTful para el seguimiento de libros leídos, desarrollada con NestJS, TypeORM y PostgreSQL.

## Tecnologías

- NestJS 11
- TypeORM
- PostgreSQL
- Swagger/OpenAPI
- Jest + Supertest (pruebas unitarias y E2E)

## Requisitos Previos

- Node.js >= 18
- PostgreSQL >= 14
- npm

## Instalación

```bash
npm install
```

## Configuración de Base de Datos

### Base de datos de desarrollo

Crear la base de datos `books_api`:

```bash
createdb -U postgres books_api
```

Crear el archivo `.env` en la raíz del proyecto:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=books_api
```

### Base de datos de pruebas E2E

Crear la base de datos `books_test`:

```bash
createdb -U postgres books_test
```

Crear el archivo `.env.test` en la raíz del proyecto:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=books_test
```

## Ejecución

```bash
# Modo desarrollo
npm run start:dev

# Modo producción
npm run start:prod
```

## Documentación API (Swagger)

Disponible en: `http://localhost:3000/api`

## Endpoints

| Método | Ruta             | Descripción                               |
|--------|------------------|-------------------------------------------|
| POST   | /books           | Crear un nuevo registro de libro leído    |
| GET    | /books           | Listar todos los libros leídos            |
| GET    | /books/stats     | Obtener estadísticas de lectura           |
| GET    | /books/completed | Listar libros completados                 |
| GET    | /books/:id       | Obtener un libro por su UUID              |
| PATCH  | /books/:id       | Actualizar parcialmente un libro          |
| DELETE | /books/:id       | Eliminar un registro de libro             |

## Pruebas

### Pruebas unitarias

```bash
npm test
```

### Pruebas unitarias con cobertura

```bash
npm run test:cov
```

### Pruebas E2E

```bash
npm run test:e2e
```

## Estructura del Proyecto

```
books-api/
├── src/
│   ├── books/
│   │   ├── dto/
│   │   │   ├── create-book.dto.ts
│   │   │   └── update-book.dto.ts
│   │   ├── entities/
│   │   │   └── book.entity.ts
│   │   ├── books.controller.ts
│   │   ├── books.controller.spec.ts
│   │   ├── books.module.ts
│   │   ├── books.service.ts
│   │   └── books.service.spec.ts
│   ├── app.module.ts
│   └── main.ts
├── test/
│   ├── books.e2e-spec.ts
│   └── jest-e2e.json
├── .env
├── .env.test
├── package.json
└── tsconfig.json
```

## Pruebas E2E - Casos de Prueba

| #  | Endpoint         | Caso de Prueba                                                     |
|----|------------------|--------------------------------------------------------------------|
| 1  | POST /books      | Crear libro con datos validos -> 201                               |
| 2  | POST /books      | Crear libro sin titulo (campo obligatorio) -> 400                  |
| 3  | POST /books      | Crear libro sin autor (campo obligatorio) -> 400                   |
| 4  | POST /books      | Crear libro con numero de paginas negativo -> 400                  |
| 5  | GET /books       | Listar todos los libros cuando existen registros -> 200            |
| 6  | GET /books       | Listar libros cuando no hay registros -> 200 (array vacio)         |
| 7  | GET /books/:id   | Obtener libro existente por ID -> 200                              |
| 8  | GET /books/:id   | Obtener libro con UUID inexistente -> 404                          |
| 9  | GET /books/:id   | Obtener libro con UUID invalido (formato incorrecto) -> 400        |
| 10 | PATCH /books/:id | Actualizar titulo de un libro existente -> 200                     |
| 11 | PATCH /books/:id | Actualizar libro con UUID inexistente -> 404                       |
| 12 | PATCH /books/:id | Actualizar con datos invalidos (paginas negativas) -> 400          |
| 13 | DELETE /books/:id| Eliminar libro existente -> 200                                    |
| 14 | DELETE /books/:id| Eliminar libro con UUID inexistente -> 404                         |
| 15 | Flujo completo   | Crear -> Leer -> Actualizar -> Verificar cambio -> Eliminar -> 404 |
| 16 | GET /books/stats | Obtener estadisticas de lectura -> 200                             |
