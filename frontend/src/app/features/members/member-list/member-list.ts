import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MemberService } from '../../../core/services/member.service';

@Component({
  selector: 'app-member-list',
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './member-list.html',
  styleUrl: './member-list.scss',
})
export class MemberList implements OnInit {
  private memberService = inject(MemberService);
  private router = inject(Router);

  members = signal<any[]>([]);
  totalItems = signal(0);
  pageSize = signal(15);
  currentPage = signal(0);
  isLoading = signal(false);
  displayedColumns = ['name', 'email', 'role', 'status', 'borrows', 'actions'];

  ngOnInit() {
    this.loadMembers();
  }

  loadMembers() {
    this.isLoading.set(true);
    this.memberService.getMembers('MEMBER', this.currentPage() + 1, this.pageSize()).subscribe({
      next: (response) => {
        this.members.set(response?.data || []);
        this.totalItems.set(response?.total || 0);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onPageChange(event: PageEvent) {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadMembers();
  }

  navigateToMember(id: number) {
    this.router.navigate(['/members', id]);
  }
}
