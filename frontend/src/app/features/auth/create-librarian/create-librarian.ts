import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { MemberService } from '../../../core/services/member.service';
import { ApiService } from '../../../core/services/api.service';
import { map } from 'rxjs';

@Component({
  selector: 'app-create-librarian',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterLink
  ],
  templateUrl: './create-librarian.html',
  styleUrl: './create-librarian.scss',
})
export class CreateLibrarian {
  private fb = inject(FormBuilder);
  private memberService = inject(MemberService);
  private apiService = inject(ApiService);
  private router = inject(Router);

  librarianForm: FormGroup;
  isLoading = signal(false);
  error = signal<string | null>(null);
  hidePassword = true;

  constructor() {
    this.librarianForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.librarianForm.valid) {
      this.isLoading.set(true);
      this.error.set(null);

      this.apiService.post('/users/create-librarian', this.librarianForm.value).pipe(
        map(response => response.data)
      ).subscribe({
        next: () => {
          this.router.navigate(['/members']);
        },
        error: (err: any) => {
          this.error.set(err.error?.message || 'Erreur lors de la création');
          this.isLoading.set(false);
        }
      });
    }
  }
}
