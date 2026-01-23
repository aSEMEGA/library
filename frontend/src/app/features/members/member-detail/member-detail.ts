import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MemberService } from '../../../core/services/member.service';
import { LoanService } from '../../../core/services/loan.service';

@Component({
  selector: 'app-member-detail',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTableModule
  ],
  templateUrl: './member-detail.html',
  styleUrl: './member-detail.scss',
})
export class MemberDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private memberService = inject(MemberService);
  private loanService = inject(LoanService);

  member = signal<any>(null);
  penalties = signal<any>(null);
  borrowHistory = signal<any[]>([]);
  isLoading = signal(true);
  displayedColumns = ['book', 'borrowed_at', 'returned_at', 'penalty', 'status'];
  isProfile = false;

  ngOnInit() {
    this.isProfile = this.route.snapshot.data['isProfile'] || false;
    const id = this.route.snapshot.paramMap.get('id');
    if (id && !this.isProfile) {
      this.loadMember(+id);
      this.loadPenalties(+id);
      this.loadBorrowHistory(+id);
    } else {
      // Charger le profil de l'utilisateur connecté
      this.loadProfile();
      this.loadBorrowHistory();
    }
  }

  loadProfile() {
    this.isLoading.set(true);
    this.memberService.getProfile().subscribe({
      next: (data) => {
        console.log('Profile data:', data);
        this.member.set(data?.user || data || null);
        if (data?.penalties) {
          this.penalties.set(data.penalties);
        }
        this.loadBorrowHistory();
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Erreur lors du chargement du profil:', err);
        this.isLoading.set(false);
      }
    });
  }

  loadMember(id: number) {
    this.isLoading.set(true);
    this.memberService.getMember(id).subscribe({
      next: (data) => {
        this.member.set(data?.user || data || null);
        this.loadBorrowHistory(id);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  loadPenalties(id: number) {
    this.memberService.getMemberPenalties(id).subscribe({
      next: (penalties) => {
        this.penalties.set(penalties || null);
      }
    });
  }

  loadBorrowHistory(userId?: number) {
    // Pour l'instant, on charge l'historique de l'utilisateur connecté
    // TODO: Ajouter une méthode pour charger l'historique d'un utilisateur spécifique
    this.loanService.getUserHistory().subscribe({
      next: (history) => {
        const loans = history?.data || [];
        // Ajouter is_overdue si manquant
        const loansWithOverdue = loans.map((loan: any) => ({
          ...loan,
          is_overdue: loan.is_overdue || (loan.due_at && !loan.returned_at && new Date(loan.due_at) < new Date())
        }));
        this.borrowHistory.set(loansWithOverdue);
      }
    });
  }

  isLoanOverdue(loan: any): boolean {
    if (loan.returned_at) return false;
    if (loan.is_overdue) return true;
    if (loan.due_at) {
      return new Date(loan.due_at) < new Date();
    }
    return false;
  }
}
