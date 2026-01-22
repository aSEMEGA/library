import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { Observable, tap, map } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'LIBRARIAN' | 'MEMBER';
  is_suspended?: boolean;
  suspension_reason?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiService = inject(ApiService);
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  isAuthenticated = signal<boolean>(false);

  constructor() {
    this.loadUserFromStorage();
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.apiService.post<LoginResponse>('/login', { email, password }).pipe(
      map(response => {
        if (response.status && response.data) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          this.currentUser.set(response.data.user);
          this.isAuthenticated.set(true);
          return response.data;
        }
        throw new Error(response.message || 'Erreur de connexion');
      })
    );
  }

  register(name: string, email: string, password: string): Observable<LoginResponse> {
    return this.apiService.post<LoginResponse>('/register', { name, email, password }).pipe(
      map(response => {
        if (response.status && response.data) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          this.currentUser.set(response.data.user);
          this.isAuthenticated.set(true);
          return response.data;
        }
        throw new Error(response.message || 'Erreur d\'inscription');
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUser.set(user);
        this.isAuthenticated.set(true);
      } catch (e) {
        this.logout();
      }
    }
  }

  hasRole(role: string): boolean {
    return this.currentUser()?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  isLibrarian(): boolean {
    return this.hasRole('LIBRARIAN') || this.isAdmin();
  }

  isMember(): boolean {
    return this.hasRole('MEMBER');
  }
}
