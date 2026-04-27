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
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, RouterModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule, MatIconModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword implements OnInit {
  form!: FormGroup;
  isLoading: boolean = false;
  hidePassword = true;
  hideConfirmPassword = true;
  snackBar = inject(MatSnackBar);
  token: any = '';

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private _router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      this.token = token;
    });
  }

  ngOnInit() {
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30),
      CustomValidators.noOnlyWhitespace, Validators.pattern('^(?=.*[0-9]).*$')]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30),
      CustomValidators.noOnlyWhitespace]],
    }, { validator: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    const password = g.get('password')?.value;
    const confirmPassword = g.get('confirmPassword')?.value;
    if (!confirmPassword) return null;
    return password === confirmPassword ? null : { mismatch: true };
  }


  forgotPassword() {
    this.isLoading = true;
    let payload = {
      email: this.form.get('email')?.value
    }
    this.apiService
      .post(API_ENDPOINTS.auth.forgotPassword, payload)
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
          this.snackBar.open(res?.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.isLoading = false;
          this.cdr.detectChanges();
          this._router.navigate(['/check-email']);
        }
      );
    this.isLoading = false;
    this.cdr.detectChanges();
  }
}