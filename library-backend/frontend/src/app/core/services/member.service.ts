import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

export interface Member {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'LIBRARIAN' | 'MEMBER';
  is_suspended: boolean;
  suspension_reason?: string;
  borrow_records_count?: number;
}

@Injectable({
  providedIn: 'root'
})
export class MemberService {
  private apiService = inject(ApiService);

  getMembers(role?: string, page: number = 1, limit: number = 15): Observable<any> {
    const params: any = { page, limit };
    if (role) params.role = role;
    return this.apiService.get('/users', params).pipe(
      map(response => response.data)
    );
  }

  getMember(id: number): Observable<any> {
    return this.apiService.get(`/users/${id}`).pipe(
      map(response => response.data)
    );
  }

  updateMember(id: number, member: Partial<Member>): Observable<any> {
    return this.apiService.put(`/users/${id}`, member).pipe(
      map(response => response.data)
    );
  }

  updateMemberStatus(id: number, isSuspended: boolean, reason?: string): Observable<any> {
    return this.apiService.put(`/users/${id}/status`, {
      is_suspended: isSuspended,
      suspension_reason: reason
    }).pipe(
      map(response => response.data)
    );
  }

  getMemberPenalties(id: number): Observable<any> {
    return this.apiService.get(`/users/${id}/penalties`).pipe(
      map(response => response.data)
    );
  }

  deleteMember(id: number): Observable<any> {
    return this.apiService.delete(`/users/${id}`).pipe(
      map(response => response.data)
    );
  }

  getProfile(): Observable<any> {
    return this.apiService.get('/users/profile').pipe(
      map(response => response.data)
    );
  }
}
