import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthorService } from '../../../core/services/author.service';

@Component({
  selector: 'app-author-form',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './author-form.html',
  styleUrl: './author-form.scss',
})
export class AuthorFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authorService = inject(AuthorService);
  private dialogRef = inject(MatDialogRef<AuthorFormComponent>);
  private data = inject(MAT_DIALOG_DATA);

  authorForm: FormGroup;
  isEdit = false;
  isLoading = false;

  constructor() {
    this.authorForm = this.fb.group({
      name: ['', [Validators.required]],
      bio: [''],
      birthdate: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    if (this.data?.author) {
      this.isEdit = true;
      this.authorForm.patchValue({
        name: this.data.author.name,
        bio: this.data.author.bio || '',
        birthdate: this.data.author.birthdate ? new Date(this.data.author.birthdate) : null
      });
    }
  }

  onSubmit() {
    if (this.authorForm.valid) {
      this.isLoading = true;
      const formValue = this.authorForm.value;
      const authorData = {
        name: formValue.name,
        bio: formValue.bio,
        // Le backend attend une date valide; on envoie au format AAAA-MM-JJ
        birthdate: formValue.birthdate
          ? (formValue.birthdate instanceof Date
              ? formValue.birthdate.toISOString().split('T')[0]
              : formValue.birthdate)
          : null
      };

      const operation = this.isEdit
        ? this.authorService.updateAuthor(this.data.author.id, authorData)
        : this.authorService.createAuthor(authorData);

      operation.subscribe({
        next: () => {
          this.dialogRef.close(true);
        },
        error: () => {
          this.isLoading = false;
        }
      });
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
