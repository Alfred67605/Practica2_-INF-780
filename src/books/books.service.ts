import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Book } from './entities/book.entity';

@Injectable()
export class BooksService {
  private readonly booksRepository: Repository<Book>;

  /* istanbul ignore next */
  constructor(
    @InjectRepository(Book)
    booksRepository: Repository<Book>,
  ) {
    this.booksRepository = booksRepository;
  }

  async create(createBookDto: CreateBookDto): Promise<Book> {
    const book = this.booksRepository.create(createBookDto);
    return await this.booksRepository.save(book);
  }

  async findAll(): Promise<Book[]> {
    return await this.booksRepository.find();
  }

  async findCompleted(): Promise<Book[]> {
    return await this.booksRepository.find({ where: { completed: true } });
  }

  async findOne(id: string): Promise<Book> {
    const book = await this.booksRepository.findOne({ where: { id } });
    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }
    return book;
  }

  async update(id: string, updateBookDto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(id);
    this.booksRepository.merge(book, updateBookDto);
    return await this.booksRepository.save(book);
  }

  async remove(id: string): Promise<void> {
    const book = await this.findOne(id);
    await this.booksRepository.remove(book);
  }

  async getStats() {
    const total = await this.booksRepository.count();
    const completed = await this.booksRepository.count({ where: { completed: true } });
    return {
      total,
      completed,
      pending: total - completed,
    };
  }
}
