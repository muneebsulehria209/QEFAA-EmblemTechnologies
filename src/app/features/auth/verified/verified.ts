import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../core/api/api.service';
import { catchError } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomValidators } from '../../../core/validators/SpaceValidation';

@Component({
  selector: 'app-verified',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, RouterModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule, MatIconModule],
  templateUrl: './verified.html',
  styleUrl: './verified.scss',
})
export class Verified implements OnInit {
  form!: FormGroup;
  isLoading: boolean = false;
  snackBar = inject(MatSnackBar);
  token: any = '';
  isVerified: boolean = false;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private _router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.initResendEmailForm();
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      this.token = token;
    });
  }
  
  ngOnInit() {
    if (this.token) {
      this.verifyEmail();
    }
  }

  verifyEmail() {
    this.isLoading = true;
    let payload = {
      token: this.token
    }
    this.apiService
      .post(API_ENDPOINTS.auth.verifyEmail, payload)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.isLoading = false;
          this.isVerified = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.isLoading = false;
          this.isVerified = true;
          if (!res?.success && res?.message === 'Invalid or expired token') {
            this.isVerified = false;
          } else if (res?.success && res?.message === "Email already verified") {
            this.isVerified = true;
          }
          this.snackBar.open(res?.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.cdr.detectChanges();
          // this._router.navigate(['/login']);
        }
      );
    this.isLoading = false;
    this.cdr.detectChanges();
    console.log('isVerified', this.isVerified);
    
  }

  initResendEmailForm() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email, Validators.maxLength(50), CustomValidators.noOnlyWhitespace]],
    });
  }


  resendEmail() {
    this.isLoading = true;
    let payload = {
      email: this.form.get('email')?.value
    }
    this.apiService
      .post(API_ENDPOINTS.auth.resendEmail, payload)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.snackBar.open(res?.message , '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.isLoading = false;
          this.cdr.detectChanges();
          this._router.navigate(['/verification']);
        }
      );
    this.isLoading = false;
    this.cdr.detectChanges();
  }
}