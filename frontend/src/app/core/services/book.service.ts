import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

export interface Book {
  id: number;
  title: string;
  isbn: string;
  published_date: string;
  author_id: number;
  author?: Author;
  status: 'AVAILABLE' | 'BORROWED' | 'LOST';
  total_stock: number;
  available_stock: number;
  genre?: string;
}

export interface Author {
  id: number;
  name: string;
  bio?: string;
  birthdate: string;
}

export interface BookSearchParams {
  q?: string;
  title?: string;
  author?: string;
  genre?: string;
  isbn?: string;
  availability?: 'available' | 'borrowed' | 'lost';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  page?: number;
  perPage?: number;
}

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiService = inject(ApiService);

  getBooks(page: number = 1, limit: number = 15): Observable<any> {
    return this.apiService.get('/books', { page, limit }).pipe(
      map(response => response.data)
    );
  }

  getBook(id: number): Observable<any> {
    return this.apiService.get(`/books/${id}`).pipe(
      map(response => response.data)
    );
  }

  searchBooks(params: BookSearchParams): Observable<any> {
    return this.apiService.get('/books/search', params).pipe(
      map(response => response.data)
    );
  }

  createBook(book: Partial<Book>): Observable<any> {
    return this.apiService.post('/books', book).pipe(
      map(response => response.data)
    );
  }

  updateBook(id: number, book: Partial<Book>): Observable<any> {
    return this.apiService.put(`/books/${id}`, book).pipe(
      map(response => response.data)
    );
  }

  deleteBook(id: number): Observable<any> {
    return this.apiService.delete(`/books/${id}`).pipe(
      map(response => response.data)
    );
  }

  borrowBook(id: number, dueDate?: string): Observable<any> {
    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 7);
    const body = { due_date: dueDate || defaultDueDate.toISOString().split('T')[0] };
  
    return this.apiService.post(`/books/${id}/borrow`, body).pipe(
      map(response => response.data)
    );
  }
  

  returnBook(id: number): Observable<any> {
    return this.apiService.post(`/books/${id}/return`, {}).pipe(
      map(response => response.data)
    );
  }
}
