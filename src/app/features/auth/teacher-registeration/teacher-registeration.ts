import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
import { catchError, finalize } from 'rxjs';
import { Router, RouterModule } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { CustomValidators } from '../../../core/validators/SpaceValidation';

@Component({
  selector: 'app-teacher-registeration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule,
    RouterModule, MatIconModule],
  templateUrl: './teacher-registeration.html',
  styleUrl: './teacher-registeration.scss',
})
export class TeacherRegisteration implements OnInit {
  loginForm!: FormGroup;
  showLoader: boolean = false;
  hidePassword = true;
  qualifications: any = [
    { id: 1, board_name: 'CBSE' },
    { id: 2, board_name: 'ICSE' },
    { id: 3, board_name: 'State Board' },
  ];
  grades: any = [
    { id: 1, grade_name: 'CBSE' },
    { id: 2, grade_name: 'ICSE' },
    { id: 3, grade_name: 'State Board' },
  ];
  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private _router: Router,
    private snackBar: MatSnackBar,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email, Validators.maxLength(35), CustomValidators.noOnlyWhitespace]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30), CustomValidators.noOnlyWhitespace]],
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.showLoader = true;
    this.apiService
      .post(API_ENDPOINTS.auth.login, this.loginForm.value)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          throw err;
        }),
        finalize(() => {
          this.showLoader = false;
          this.cd.detectChanges();
        })
      )
      .subscribe((res: any) => {
        localStorage.setItem('access_token', res?.data?.access_token);
        localStorage.setItem('refresh_token', res?.data?.refresh_token);
        localStorage.setItem('user', JSON.stringify(res?.data?.user));
        if (res?.data?.user?.role === 'slaughter_admin') {
          this._router.navigate(['/slaughterhouse-admin/dashboard']);
        }
        else if (res?.data?.user?.role === 'superadmin') {
          this._router.navigate(['/admin-portal/dashboard']);
        }
        else if (
          res?.data?.user?.role === 'govt_admin' ||
          res?.data?.user?.role === 'govt_regulator' ||
          res?.data?.user?.role === 'govt_auditor'
        ) {
          this._router.navigate(['/govt_admin/dashboard']);
        }
      });
  }

  backToRoleSelection() {
    this._router.navigate(['/role']);
  }

  studentSubmit() {
    this._router.navigate(['/role']);
  }
}