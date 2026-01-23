import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {
  private apiService = inject(ApiService);

  getGeneralStats(): Observable<any> {
    return this.apiService.get('/statistics/general').pipe(
      map(response => response.data)
    );
  }

  getMostBorrowedBooks(limit: number = 10): Observable<any> {
    return this.apiService.get('/statistics/most-borrowed', { limit }).pipe(
      map(response => response.data)
    );
  }

  getLoansByPeriod(period: 'week' | 'month' | 'year' = 'month'): Observable<any> {
    return this.apiService.get('/statistics/loans-by-period', { period }).pipe(
      map(response => response.data)
    );
  }

  getFrequentDelays(limit: number = 10): Observable<any> {
    return this.apiService.get('/statistics/frequent-delays', { limit }).pipe(
      map(response => response.data)
    );
  }

  getOverdueLoans(): Observable<any> {
    return this.apiService.get('/statistics/overdue-loans').pipe(
      map(response => response.data)
    );
  }

  getStatsByGenre(): Observable<any> {
    return this.apiService.get('/statistics/by-genre').pipe(
      map(response => response.data)
    );
  }

  getTopBorrowers(limit: number = 10): Observable<any> {
    return this.apiService.get('/statistics/top-borrowers', { limit }).pipe(
      map(response => response.data)
    );
  }
}
