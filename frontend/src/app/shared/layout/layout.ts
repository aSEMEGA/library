import { Component, signal, inject, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
    MatBadgeModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class Layout implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private resizeListener?: () => void;

  currentUser = this.authService.currentUser;
  isSidenavOpen = signal(true);
  isMobile = signal(false);

  get isAdmin() {
    return this.authService.isAdmin();
  }

  get isLibrarian() {
    return this.authService.isLibrarian();
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.checkScreenSize();
      this.resizeListener = () => this.checkScreenSize();
      window.addEventListener('resize', this.resizeListener);
    }
  }

  ngOnDestroy() {
    if (isPlatformBrowser(this.platformId) && this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
  }

  private checkScreenSize() {
    if (isPlatformBrowser(this.platformId)) {
      const mobile = window.innerWidth <= 768;
      this.isMobile.set(mobile);
      if (mobile) {
        this.isSidenavOpen.set(false);
      } else {
        this.isSidenavOpen.set(true);
      }
    }
  }

  onNavClick() {
    if (this.isMobile()) {
      this.isSidenavOpen.set(false);
    }
  }

  toggleSidenav() {
    this.isSidenavOpen.set(!this.isSidenavOpen());
  }

  logout() {
    this.authService.logout();
  }
}
