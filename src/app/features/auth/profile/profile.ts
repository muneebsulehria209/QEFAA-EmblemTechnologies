import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ApiService } from '../../../core/api/api.service';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';
import { TrimInputDirective } from '../../../core/directives/TrimDirective';
import { CustomValidators } from '../../../core/validators/SpaceValidation';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, RouterModule, TrimInputDirective],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  form!: FormGroup;
  snackBar = inject(MatSnackBar);
  profileInfo: any = null;
  isLoading: boolean = false;
  genders = [
    { value: 'Male', viewValue: 'Male' },
    { value: 'Female', viewValue: 'Female' },
  ];
  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
      date_of_birth: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
      zipcode: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
      city: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
      companyName: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
      gender: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(35), CustomValidators.noOnlyWhitespace]],
    });
  }

  ngOnInit() {
    this.getProfileInfo();
  }

  getProfileInfo() {
    this.profileInfo = null;
    this.apiService
      .get(API_ENDPOINTS.auth.profileInfo)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.profileInfo = null;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.profileInfo = res?.data;
          this.snackBar.open("Data fetch successfully", '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.profileInfo.companyName = res?.data?.slaughterhouse?.name; 
          this.form.patchValue(this.profileInfo);
        }
      );
  }

  onSubmit() {
    if (this.form.valid) {
      this.isLoading = true;
      this.apiService
        .put(API_ENDPOINTS.auth.updateProfile, this.form.value)
        .pipe(
          catchError((err) => {
            this.isLoading = false;
            this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
              duration: 3000,
              panelClass: ['error-snackbar'],
              horizontalPosition: 'right',
              verticalPosition: 'top'
            });
            return [];
          })
        )
        .subscribe(
          (res: any) => {
            this.isLoading = false;
            this.snackBar.open(res?.message, '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
              horizontalPosition: 'right',
              verticalPosition: 'top'
            });
          }
        );
      this.isLoading = false;
    } else {
      this.form.markAllAsTouched();
      this.isLoading = false;
    }
  }
}