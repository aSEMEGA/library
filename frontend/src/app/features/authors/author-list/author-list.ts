import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthorService } from '../../../core/services/author.service';
import { AuthService } from '../../../core/services/auth.service';
import { AuthorFormComponent } from '../author-form/author-form';

@Component({
  selector: 'app-author-list',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './author-list.html',
  styleUrl: './author-list.scss',
})
export class AuthorList implements OnInit {
  private authorService = inject(AuthorService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  authors = signal<any[]>([]);
  totalItems = signal(0);
  pageSize = signal(15);
  currentPage = signal(0);
  isLoading = signal(false);

  get isLibrarian() {
    return this.authService.isLibrarian();
  }

  ngOnInit() {
    this.loadAuthors();
  }

  loadAuthors() {
    this.isLoading.set(true);
    this.authorService.getAuthors(this.currentPage() + 1, this.pageSize()).subscribe({
      next: (response) => {
        // response est déjà l'objet paginé (response.data du service)
        this.authors.set(response?.data || []);
        this.totalItems.set(response?.total || 0);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des auteurs:', err);
        this.isLoading.set(false);
      }
    });
  }

  onPageChange(event: PageEvent) {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadAuthors();
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(AuthorFormComponent, {
      width: '600px',
      data: { author: null }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadAuthors();
      }
    });
  }

  deleteAuthor(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet auteur ?')) {
      this.authorService.deleteAuthor(id).subscribe({
        next: () => {
          this.loadAuthors();
        }
      });
    }
  }
}
