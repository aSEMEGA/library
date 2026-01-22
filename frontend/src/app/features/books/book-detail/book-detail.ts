import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BookService } from '../../../core/services/book.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { BookFormComponent } from '../book-form/book-form';

@Component({
  selector: 'app-book-detail',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './book-detail.html',
  styleUrl: './book-detail.scss',
})
export class BookDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private bookService = inject(BookService);
  private reservationService = inject(ReservationService);
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  book = signal<any>(null);
  isLoading = signal(true);

  get isLibrarian() {
    return this.authService.isLibrarian();
  }

  get isMember() {
    return this.authService.isMember();
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadBook(+id);
    }
  }

  loadBook(id: number) {
    this.isLoading.set(true);
    this.bookService.getBook(id).subscribe({
      next: (book) => {
        this.book.set(book);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  borrowBook() {
    if (this.book()) {
      this.bookService.borrowBook(this.book().id).subscribe({
        next: () => {
          this.loadBook(this.book().id);
        }
      });
    }
  }

  returnBook() {
    if (this.book()) {
      this.bookService.returnBook(this.book().id).subscribe({
        next: () => {
          this.loadBook(this.book().id);
        }
      });
    }
  }

  reserveBook() {
    if (this.book()) {
      this.reservationService.createReservation(this.book().id).subscribe({
        next: () => {
          alert('Livre réservé avec succès');
          this.loadBook(this.book().id);
        }
      });
    }
  }

  openEditDialog() {
    const dialogRef = this.dialog.open(BookFormComponent, {
      width: '700px',
      data: { book: this.book() }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadBook(this.book().id);
      }
    });
  }

  deleteBook() {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce livre ?')) {
      this.bookService.deleteBook(this.book().id).subscribe({
        next: () => {
          this.router.navigate(['/books']);
        }
      });
    }
  }
}
