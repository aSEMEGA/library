import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

export interface Reservation {
  id: number;
  user_id: number;
  book_id: number;
  book?: any;
  user?: any;
  reserved_at: string;
  expires_at: string;
  fulfilled_at?: string;
  is_active: boolean;
  priority: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiService = inject(ApiService);

  getReservations(page: number = 1, limit: number = 15): Observable<any> {
    return this.apiService.get('/reservations', { page, limit }).pipe(
      map(response => response.data)
    );
  }

  getReservation(id: number): Observable<any> {
    return this.apiService.get(`/reservations/${id}`).pipe(
      map(response => response.data)
    );
  }

  createReservation(bookId: number): Observable<any> {
    return this.apiService.post('/reservations', { book_id: bookId }).pipe(
      map(response => response.data)
    );
  }

  cancelReservation(id: number): Observable<any> {
    return this.apiService.delete(`/reservations/${id}`).pipe(
      map(response => response.data)
    );
  }

  getMyReservations(): Observable<any> {
    return this.apiService.get('/reservations/my-reservations').pipe(
      map(response => response.data)
    );
  }

  getWaitingQueue(bookId: number): Observable<any> {
    return this.apiService.get(`/reservations/book/${bookId}/queue`).pipe(
      map(response => response.data)
    );
  }
}
