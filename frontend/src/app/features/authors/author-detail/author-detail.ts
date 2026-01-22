import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthorService } from '../../../core/services/author.service';
import { BookService } from '../../../core/services/book.service';
import { AuthService } from '../../../core/services/auth.service';
import { AuthorFormComponent } from '../author-form/author-form';

@Component({
  selector: 'app-author-detail',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './author-detail.html',
  styleUrl: './author-detail.scss',
})
export class AuthorDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authorService = inject(AuthorService);
  private bookService = inject(BookService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);

  author = signal<any>(null);
  books = signal<any[]>([]);
  isLoading = signal(true);

  get isLibrarian() {
    return this.authService.isLibrarian();
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadAuthor(+id);
      this.loadAuthorBooks(+id);
    }
  }

  loadAuthor(id: number) {
    this.isLoading.set(true);
    this.authorService.getAuthor(id).subscribe({
      next: (author) => {
        this.author.set(author);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  loadAuthorBooks(authorId: number) {
    this.bookService.searchBooks({ author: authorId.toString() }).subscribe({
      next: (response) => {
        this.books.set(response?.data || []);
      }
    });
  }

  openEditDialog() {
    const dialogRef = this.dialog.open(AuthorFormComponent, {
      width: '600px',
      data: { author: this.author() }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAuthor(this.author().id);
      }
    });
  }

  deleteAuthor() {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet auteur ?')) {
      this.authorService.deleteAuthor(this.author().id).subscribe({
        next: () => {
          this.router.navigate(['/authors']);
        }
      });
    }
  }
}
