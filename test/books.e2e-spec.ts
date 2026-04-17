import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import supertest from 'supertest';
const request = supertest;
import { AppModule } from './../src/app.module';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

describe('BooksController (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    await app.init();
    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  beforeEach(async () => {
    // Clean database before each test
    const entities = dataSource.entityMetadatas;
    for (const entity of entities) {
      const repository = dataSource.getRepository(entity.name);
      await repository.query(`TRUNCATE TABLE "${entity.tableName}" CASCADE;`);
    }
  });

  const validBook = {
    title: 'Cien años de soledad',
    author: 'Gabriel García Márquez',
    pages: 417,
    readDate: '2023-10-27',
    completed: true,
  };

  // 1. POST /books - Crear libro con datos válidos
  it('1. POST /books -> 201 (Valid data)', () => {
    return request(app.getHttpServer())
      .post('/books')
      .send(validBook)
      .expect(201)
      .expect((res) => {
        expect(res.body.id).toBeDefined();
        expect(res.body.title).toBe(validBook.title);
      });
  });

  // 2. POST /books - Crear libro sin título
  it('2. POST /books -> 400 (Missing title)', () => {
    const { title, ...bookWithoutTitle } = validBook;
    return request(app.getHttpServer())
      .post('/books')
      .send(bookWithoutTitle)
      .expect(400);
  });

  // 3. POST /books - Crear libro sin autor
  it('3. POST /books -> 400 (Missing author)', () => {
    const { author, ...bookWithoutAuthor } = validBook;
    return request(app.getHttpServer())
      .post('/books')
      .send(bookWithoutAuthor)
      .expect(400);
  });

  // 4. POST /books - Crear libro con páginas negativas
  it('4. POST /books -> 400 (Negative pages)', () => {
    return request(app.getHttpServer())
      .post('/books')
      .send({ ...validBook, pages: -10 })
      .expect(400);
  });

  // 5. GET /books - Listar todos cuando existen registros
  it('5. GET /books -> 200 (With records)', async () => {
    await request(app.getHttpServer()).post('/books').send(validBook);
    const response = await request(app.getHttpServer()).get('/books').expect(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(1);
  });

  // 6. GET /books - Listar cuando no hay registros
  it('6. GET /books -> 200 (Empty array)', () => {
    return request(app.getHttpServer())
      .get('/books')
      .expect(200)
      .expect([]);
  });

  // 7. GET /books/:id - Obtener libro existente
  it('7. GET /books/:id -> 200 (Existing ID)', async () => {
    const createRes = await request(app.getHttpServer()).post('/books').send(validBook);
    const id = createRes.body.id;
    return request(app.getHttpServer())
      .get(`/books/${id}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe(id);
      });
  });

  // 8. GET /books/:id - Obtener libro con UUID inexistente
  it('8. GET /books/:id -> 404 (Non-existent UUID)', () => {
    const fakeId = uuidv4();
    return request(app.getHttpServer())
      .get(`/books/${fakeId}`)
      .expect(404);
  });

  // 9. GET /books/:id - Obtener libro con UUID inválido
  it('9. GET /books/:id -> 400 (Invalid format)', () => {
    return request(app.getHttpServer())
      .get('/books/not-a-uuid')
      .expect(400);
  });

  // 10. PATCH /books/:id - Actualizar título
  it('10. PATCH /books/:id -> 200 (Update title)', async () => {
    const createRes = await request(app.getHttpServer()).post('/books').send(validBook);
    const id = createRes.body.id;
    return request(app.getHttpServer())
      .patch(`/books/${id}`)
      .send({ title: 'Updated Title' })
      .expect(200)
      .expect((res) => {
        expect(res.body.title).toBe('Updated Title');
      });
  });

  // 11. PATCH /books/:id - Actualizar inexistente
  it('11. PATCH /books/:id -> 404 (Non-existent UUID)', () => {
    return request(app.getHttpServer())
      .patch(`/books/${uuidv4()}`)
      .send({ title: 'New Title' })
      .expect(404);
  });

  // 12. PATCH /books/:id - Actualizar con datos inválidos
  it('12. PATCH /books/:id -> 400 (Invalid data - negative pages)', async () => {
    const createRes = await request(app.getHttpServer()).post('/books').send(validBook);
    const id = createRes.body.id;
    return request(app.getHttpServer())
      .patch(`/books/${id}`)
      .send({ pages: -5 })
      .expect(400);
  });

  // 13. DELETE /books/:id - Eliminar existente
  it('13. DELETE /books/:id -> 200 (Delete existing)', async () => {
    const createRes = await request(app.getHttpServer()).post('/books').send(validBook);
    const id = createRes.body.id;
    return request(app.getHttpServer())
      .delete(`/books/${id}`)
      .expect(200);
  });

  // 14. DELETE /books/:id - Eliminar inexistente
  it('14. DELETE /books/:id -> 404 (Non-existent UUID)', () => {
    return request(app.getHttpServer())
      .delete(`/books/${uuidv4()}`)
      .expect(404);
  });

  // 15. Flujo completo: Crear -> Leer -> Actualizar -> Verificar -> Eliminar -> Verificar 404
  it('15. Full flow -> lifecycle test', async () => {
    // 1. Crear
    const createRes = await request(app.getHttpServer())
      .post('/books')
      .send(validBook)
      .expect(201);
    const id = createRes.body.id;

    // 2. Leer
    const getRes = await request(app.getHttpServer())
      .get(`/books/${id}`)
      .expect(200);
    expect(getRes.body.title).toBe(validBook.title);

    // 3. Actualizar
    await request(app.getHttpServer())
      .patch(`/books/${id}`)
      .send({ author: 'New Author' })
      .expect(200);

    // 4. Verificar cambio
    const getUpdatedRes = await request(app.getHttpServer())
      .get(`/books/${id}`)
      .expect(200);
    expect(getUpdatedRes.body.author).toBe('New Author');

    // 5. Eliminar
    await request(app.getHttpServer())
      .delete(`/books/${id}`)
      .expect(200);

    // 6. Verificar 404
    await request(app.getHttpServer())
      .get(`/books/${id}`)
      .expect(404);
  });

  // Bonus: GET /books/stats
  it('Bonus: GET /books/stats -> 200', async () => {
    await request(app.getHttpServer()).post('/books').send(validBook);
    await request(app.getHttpServer()).post('/books').send({...validBook, completed: false});
    
    const res = await request(app.getHttpServer()).get('/books/stats').expect(200);
    expect(res.body.total).toBe(2);
    expect(res.body.completed).toBe(1);
    expect(res.body.pending).toBe(1);
  });
});
