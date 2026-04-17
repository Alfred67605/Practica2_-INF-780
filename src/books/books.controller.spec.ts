import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

describe('BooksController', () => {
  let controller: BooksController;
  let service: BooksService;

  const mockBook = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Test Book',
    author: 'Test Author',
    pages: 300,
    readDate: new Date('2023-01-01'),
    completed: false,
  };

  const MOCK_SERVICE = {
    create: jest.fn().mockResolvedValue(mockBook),
    findAll: jest.fn().mockResolvedValue([mockBook]),
    findCompleted: jest.fn().mockResolvedValue([mockBook]),
    findOne: jest.fn().mockResolvedValue(mockBook),
    update: jest.fn().mockResolvedValue(mockBook),
    remove: jest.fn().mockResolvedValue(undefined),
    getStats: jest.fn().mockResolvedValue({ total: 1, completed: 0, pending: 1 }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: MOCK_SERVICE,
        },
      ],
    }).compile();

    controller = module.get<BooksController>(BooksController);
    service = module.get<BooksService>(BooksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a book', async () => {
    const dto: CreateBookDto = { title: 'Test', author: 'Author', pages: 300, readDate: '2023-01-01' };
    expect(await controller.create(dto)).toEqual(mockBook);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should find all books', async () => {
    expect(await controller.findAll()).toEqual([mockBook]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should find completed books', async () => {
    expect(await controller.findCompleted()).toEqual([mockBook]);
    expect(service.findCompleted).toHaveBeenCalled();
  });

  it('should find one book', async () => {
    expect(await controller.findOne('550e8400-e29b-41d4-a716-446655440000')).toEqual(mockBook);
    expect(service.findOne).toHaveBeenCalledWith('550e8400-e29b-41d4-a716-446655440000');
  });

  it('should update a book', async () => {
    const dto: UpdateBookDto = { title: 'Updated' };
    expect(await controller.update('550e8400-e29b-41d4-a716-446655440000', dto)).toEqual(mockBook);
    expect(service.update).toHaveBeenCalledWith('550e8400-e29b-41d4-a716-446655440000', dto);
  });

  it('should remove a book', async () => {
    expect(await controller.remove('550e8400-e29b-41d4-a716-446655440000')).toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith('550e8400-e29b-41d4-a716-446655440000');
  });

  it('should get stats', async () => {
    expect(await controller.getStats()).toEqual({ total: 1, completed: 0, pending: 1 });
    expect(service.getStats).toHaveBeenCalled();
  });
});
