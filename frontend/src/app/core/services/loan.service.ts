import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

export interface BorrowRecord {
  id: number;
  user_id: number;
  book_id: number;
  book?: any;
  user?: any;
  borrowed_at: string;
  due_at: string;
  returned_at?: string;
  penalty_amount: number;
  penalty_paid: boolean;
  days_overdue: number;
}

@Injectable({
  providedIn: 'root'
})
export class LoanService {
  private apiService = inject(ApiService);

  getBorrowRecords(status?: 'active' | 'returned' | 'overdue', page: number = 1, limit: number = 15): Observable<any> {
    const params: any = { page, limit };
    if (status) params.status = status;
    return this.apiService.get('/borrow-records', params).pipe(
      map(response => response.data)
    );
  }

  getBorrowRecord(id: number): Observable<any> {
    return this.apiService.get(`/borrow-records/${id}`).pipe(
      map(response => response.data)
    );
  }

  getUserHistory(page: number = 1, limit: number = 15): Observable<any> {
    return this.apiService.get('/borrow-records/my-history', { page, limit }).pipe(
      map(response => response.data)
    );
  }

  markAsLost(id: number): Observable<any> {
    return this.apiService.post(`/borrow-records/${id}/mark-lost`, {}).pipe(
      map(response => response.data)
    );
  }

  payPenalty(id: number): Observable<any> {
    return this.apiService.post(`/borrow-records/${id}/pay-penalty`, {}).pipe(
      map(response => response.data)
    );
  }

  returnLoan(borrowRecordId: number): Observable<any> {
    return this.apiService.post(`/borrow-records/${borrowRecordId}/return`, {}).pipe(
      map(response => response.data)
    );
  }
}
