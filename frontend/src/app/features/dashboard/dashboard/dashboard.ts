import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { StatisticsService } from '../../../core/services/statistics.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    MatCardModule,
    MatGridListModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private statisticsService = inject(StatisticsService);
  private authService = inject(AuthService);

  get isLibrarian() {
    return this.authService.isLibrarian();
  }

  get isMember() {
    return this.authService.isMember();
  }

  stats = signal<any>(null);
  mostBorrowed = signal<any[]>([]);
  overdueLoans = signal<any[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading.set(true);

    this.statisticsService.getGeneralStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });

    this.statisticsService.getMostBorrowedBooks(5).subscribe({
      next: (books) => {
        this.mostBorrowed.set(books || []);
      }
    });

    this.statisticsService.getOverdueLoans().subscribe({
      next: (loans) => {
        this.overdueLoans.set(loans || []);
      }
    });
  }
}
