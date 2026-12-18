import { BadRequestException, Injectable } from '@nestjs/common';
import { Book } from './book';

@Injectable()
export class BooksService {
  private readonly books: Book[] = [];
  private nextId = 1;

  findAll(): Book[] {
    return this.books.slice();
  }

  create(body: unknown): Book {
    if (typeof body !== 'object' || body === null || !('title' in body)) {
      throw new BadRequestException('Введите название книги');
    }

    const title = body.title;
    if (typeof title !== 'string' || title.trim().length === 0) {
      throw new BadRequestException('Введите название книги');
    }

    const book: Book = { id: this.nextId, title: title.trim() };
    this.books.push(book);
    this.nextId += 1;
    return book;
  }
}
