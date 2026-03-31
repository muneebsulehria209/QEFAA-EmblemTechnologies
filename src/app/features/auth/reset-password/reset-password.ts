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
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TrimInputDirective } from '../../../core/directives/TrimDirective';
import { CustomValidators } from '../../../core/validators/SpaceValidation';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, RouterModule, MatIconModule, TrimInputDirective],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword implements OnInit {
  form!: FormGroup;
  showLoader: boolean = false;
  snackBar = inject(MatSnackBar);
  token: any = '';
  hidePassword = true;
  hideConfirmPassword = true;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private _router: Router,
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

  onSubmit() {
    if (this.form.valid) {
      this.showLoader = true;
      const payload = {
        token: this.token,
        new_password: this.form.get('password')?.value
      }
      this.apiService
        .post(API_ENDPOINTS.auth.resetPassword, payload)
        .pipe(
          catchError((err) => {
            this.showLoader = false;
            this.snackBar.open(err.error.message || 'Something went wrong!', '', {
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
            this.snackBar.open(res.message, '', {
              duration: 3000,
              panelClass: ['success-snackbar'],
              horizontalPosition: 'right',
              verticalPosition: 'top'
            });
            this.showLoader = false;
            this._router.navigate(['/reset-password-successful']);
          }
        );
      this.showLoader = false;
    } else {
      this.form.markAllAsTouched();
      this.showLoader = false;
    }
  }
}