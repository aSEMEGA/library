import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { LoanService } from '../../../core/services/loan.service';

@Component({
  selector: 'app-loan-list',
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTabsModule
  ],
  templateUrl: './loan-list.html',
  styleUrl: './loan-list.scss',
})
export class LoanList implements OnInit {
  private loanService = inject(LoanService);

  activeLoans = signal<any[]>([]);
  returnedLoans = signal<any[]>([]);
  overdueLoans = signal<any[]>([]);
  totalItems = signal(0);
  pageSize = signal(15);
  currentPage = signal(0);
  isLoading = signal(false);
  displayedColumns = ['book', 'user', 'borrowed_at', 'due_at', 'status', 'actions'];

  ngOnInit() {
    this.loadLoans('active');
  }

  onTabChange(event: any) {
    const status = event.index === 0 ? 'active' : event.index === 1 ? 'returned' : 'overdue';
    this.loadLoans(status);
  }

  loadLoans(status?: 'active' | 'returned' | 'overdue') {
    this.isLoading.set(true);
    this.loanService.getBorrowRecords(status, this.currentPage() + 1, this.pageSize()).subscribe({
      next: (response) => {
        const loans = response?.data || [];
        if (status === 'active') {
          this.activeLoans.set(loans);
        } else if (status === 'returned') {
          this.returnedLoans.set(loans);
        } else if (status === 'overdue') {
          this.overdueLoans.set(loans);
        }
        this.totalItems.set(response?.total || 0);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onPageChange(event: PageEvent) {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadLoans();
  }

  returnLoan(loan: any) {
    if (confirm('Confirmer le retour de ce livre ?')) {
      // Utiliser directement l'ID du BorrowRecord plutôt que de passer par le livre
      const borrowRecordId = loan.id;
      
      if (!borrowRecordId) {
        alert('Impossible de récupérer l\'ID de l\'emprunt. Veuillez réessayer.');
        console.error('BorrowRecord ID not found in loan object:', loan);
        return;
      }

      this.loanService.returnLoan(borrowRecordId).subscribe({
        next: () => {
          // Recharger les emprunts actifs et retournés pour mettre à jour les deux onglets
          this.loadLoans('active');
          this.loadLoans('returned');
        },
        error: (err) => {
          console.error('Erreur lors du retour du livre :', err);
          const errorMessage = err?.error?.message || 'Erreur lors du retour du livre';
          alert(errorMessage);
        }
      });
    }
  }
}
