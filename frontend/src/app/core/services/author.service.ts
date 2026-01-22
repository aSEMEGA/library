import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

export interface Author {
  id: number;
  name: string;
  bio?: string;
  birthdate: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthorService {
  private apiService = inject(ApiService);

  getAuthors(page: number = 1, limit: number = 15): Observable<any> {
    return this.apiService.get('/authors', { page, limit }).pipe(
      map(response => response.data)
    );
  }

  getAuthor(id: number): Observable<any> {
    return this.apiService.get(`/authors/${id}`).pipe(
      map(response => response.data)
    );
  }

  createAuthor(author: Partial<Author>): Observable<any> {
    return this.apiService.post('/authors', author).pipe(
      map(response => response.data)
    );
  }

  updateAuthor(id: number, author: Partial<Author>): Observable<any> {
    return this.apiService.put(`/authors/${id}`, author).pipe(
      map(response => response.data)
    );
  }

  deleteAuthor(id: number): Observable<any> {
    return this.apiService.delete(`/authors/${id}`).pipe(
      map(response => response.data)
    );
  }
}
