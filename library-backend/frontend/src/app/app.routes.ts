import { Routes } from '@angular/router';
import { authGuard, librarianGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
  },
  {
    path: '',
    loadComponent: () => import('./shared/layout/layout').then(m => m.Layout),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'books',
        loadComponent: () => import('./features/books/book-list/book-list').then(m => m.BookList)
      },
      {
        path: 'books/new',
        loadComponent: () => import('./features/books/book-form/book-form').then(m => m.BookFormComponent)
      },
      {
        path: 'books/:id',
        loadComponent: () => import('./features/books/book-detail/book-detail').then(m => m.BookDetail)
      },
      {
        path: 'books/:id/edit',
        loadComponent: () => import('./features/books/book-form/book-form').then(m => m.BookFormComponent)
      },
      {
        path: 'authors',
        loadComponent: () => import('./features/authors/author-list/author-list').then(m => m.AuthorList)
      },
      {
        path: 'authors/:id',
        loadComponent: () => import('./features/authors/author-detail/author-detail').then(m => m.AuthorDetail)
      },
      {
        path: 'create-librarian',
        loadComponent: () => import('./features/auth/create-librarian/create-librarian').then(m => m.CreateLibrarian),
        canActivate: [librarianGuard]
      },
      {
        path: 'members',
        loadComponent: () => import('./features/members/member-list/member-list').then(m => m.MemberList),
        canActivate: [librarianGuard]
      },
      {
        path: 'members/:id',
        loadComponent: () => import('./features/members/member-detail/member-detail').then(m => m.MemberDetail),
        canActivate: [librarianGuard]
      },
      {
        path: 'loans',
        loadComponent: () => import('./features/loans/loan-list/loan-list').then(m => m.LoanList),
        canActivate: [librarianGuard]
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/members/member-detail/member-detail').then(m => m.MemberDetail),
        data: { isProfile: true }
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
