import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BookService } from '../../../core/services/book.service';
import { AuthorService } from '../../../core/services/author.service';

@Component({
  selector: 'app-book-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './book-form.html',
  styleUrl: './book-form.scss',
})
export class BookFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private bookService = inject(BookService);
  private authorService = inject(AuthorService);
  private dialogRef = inject(MatDialogRef<BookFormComponent>);
  private data = inject(MAT_DIALOG_DATA);

  bookForm: FormGroup;
  authors = signal<any[]>([]);
  isEdit = false;
  isLoading = false;

  constructor() {
    this.bookForm = this.fb.group({
      title: ['', [Validators.required]],
      isbn: ['', [Validators.required]],
      published_date: ['', [Validators.required]],
      author_id: ['', [Validators.required]],
      genre: [''],
      total_stock: [1, [Validators.required, Validators.min(1)]],
      available_stock: [1, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    this.loadAuthors();
    if (this.data?.book) {
      this.isEdit = true;
      this.bookForm.patchValue({
        title: this.data.book.title,
        isbn: this.data.book.isbn,
        published_date: this.data.book.published_date ? new Date(this.data.book.published_date) : null,
        author_id: this.data.book.author_id,
        genre: this.data.book.genre || '',
        total_stock: this.data.book.total_stock,
        available_stock: this.data.book.available_stock
      });
    }
  }

  loadAuthors() {
    this.authorService.getAuthors(1, 100).subscribe({
      next: (response) => {
        this.authors.set(response?.data || []);
      }
    });
  }

  onSubmit() {
    if (this.bookForm.valid) {
      this.isLoading = true;
      const formValue = this.bookForm.value;
      const bookData = {
        title: formValue.title,
        isbn: formValue.isbn,
        // Le backend attend une date au format AAAA-MM-JJ
        published_date: formValue.published_date
          ? (formValue.published_date instanceof Date
              ? formValue.published_date.toISOString().split('T')[0]
              : formValue.published_date)
          : undefined,
        // S'assurer que author_id est un nombre (undefined si absent pour TypeScript)
        author_id: formValue.author_id ? parseInt(formValue.author_id, 10) : undefined,
        genre: formValue.genre || undefined,
        total_stock: parseInt(formValue.total_stock, 10),
        available_stock: parseInt(formValue.available_stock, 10)
      };

      const operation = this.isEdit
        ? this.bookService.updateBook(this.data.book.id, bookData)
        : this.bookService.createBook(bookData);

      operation.subscribe({
        next: () => {
          this.dialogRef.close(true);
        },
        error: (err) => {
          console.error('Erreur lors de la création/mise à jour du livre :', err);
          console.error('Données envoyées :', bookData);
          const errorMessage = err?.error?.message || 'Erreur lors de la mise à jour du livre';
          alert(errorMessage);
          this.isLoading = false;
        }
      });
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
