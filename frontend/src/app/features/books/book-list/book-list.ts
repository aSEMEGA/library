import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BookService, Book } from '../../../core/services/book.service';
import { AuthService } from '../../../core/services/auth.service';
import { BookFormComponent } from '../book-form/book-form';

@Component({
  selector: 'app-book-list',
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatPaginatorModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './book-list.html',
  styleUrl: './book-list.scss',
})
export class BookList implements OnInit {
  private bookService = inject(BookService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);

  books = signal<any[]>([]);
  totalItems = signal(0);
  pageSize = signal(15);
  currentPage = signal(0);
  isLoading = signal(false);
  searchForm: FormGroup;

  get isLibrarian() {
    return this.authService.isLibrarian();
  }

  constructor() {
    this.searchForm = this.fb.group({
      q: [''],
      title: [''],
      author: [''],
      genre: [''],
      availability: ['']
    });
  }

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.isLoading.set(true);
    const formValue = this.searchForm.value;

    const hasSearch =
      !!formValue.q ||
      !!formValue.title ||
      !!formValue.author ||
      !!formValue.genre ||
      !!formValue.availability;

    if (!hasSearch) {
      // Chargement par défaut sans recherche : /books
      this.bookService.getBooks(this.currentPage() + 1, this.pageSize()).subscribe({
        next: (response) => {
          // response est déjà l'objet paginé (response.data du service)
          this.books.set(response?.data || []);
          this.totalItems.set(response?.total || 0);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Erreur lors du chargement des livres:', err);
          this.isLoading.set(false);
        }
      });
      return;
    }

    const params: any = {
      page: this.currentPage() + 1,
      perPage: this.pageSize()
    };

    if (formValue.q) {
      params.q = formValue.q;
    } else {
      if (formValue.title) params.title = formValue.title;
      if (formValue.author) params.author = formValue.author;
      if (formValue.genre) params.genre = formValue.genre;
      if (formValue.availability) params.availability = formValue.availability;
    }

    this.bookService.searchBooks(params).subscribe({
      next: (response) => {
        this.books.set(response?.data || []);
        this.totalItems.set(response?.total || 0);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onSearch() {
    this.currentPage.set(0);
    this.loadBooks();
  }

  onPageChange(event: PageEvent) {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadBooks();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'AVAILABLE': return 'primary';
      case 'BORROWED': return 'accent';
      case 'LOST': return 'warn';
      default: return '';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'AVAILABLE': return 'Disponible';
      case 'BORROWED': return 'Emprunté';
      case 'LOST': return 'Perdu';
      default: return status;
    }
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(BookFormComponent, {
      width: '700px',
      data: { book: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadBooks();
      }
    });
  }

  openEditDialog(book: any) {
    const dialogRef = this.dialog.open(BookFormComponent, {
      width: '700px',
      data: { book: book }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadBooks();
      }
    });
  }

  deleteBook(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce livre ?')) {
      this.bookService.deleteBook(id).subscribe({
        next: () => {
          this.loadBooks();
        }
      });
    }
  }
}
