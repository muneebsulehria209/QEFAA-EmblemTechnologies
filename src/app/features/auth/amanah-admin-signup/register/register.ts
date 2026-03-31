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
import { ApiService } from '../../../../core/api/api.service';
import { API_ENDPOINTS } from '../../../../core/api/endpoints';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TrimInputDirective } from '../../../../core/directives/TrimDirective';
import { CustomValidators } from '../../../../core/validators/SpaceValidation';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatIconModule, TrimInputDirective],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register implements OnInit {
  signupForm!: FormGroup;
  showLoader: boolean = false;
  snackBar = inject(MatSnackBar);
  hidePassword = true;

  constructor(private fb: FormBuilder,
    private apiService: ApiService,
    private _router: Router,
  ) { }

  ngOnInit() {
    this.signupForm = this.fb.group({
      name: ['', Validators.required, CustomValidators.noOnlyWhitespace],
      phone: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(15),
      Validators.pattern(/^[0-9]+$/), CustomValidators.noOnlyWhitespace]],
      date_of_birth: ['', Validators.required, CustomValidators.noOnlyWhitespace],
      gender: ['', Validators.required, CustomValidators.noOnlyWhitespace],
      zipcode: ['', CustomValidators.noOnlyWhitespace],
      city: ['', CustomValidators.noOnlyWhitespace],
      email: ['', [Validators.required, Validators.maxLength(35), CustomValidators.noOnlyWhitespace, Validators.email]],
      password: ['', [Validators.required, CustomValidators.noOnlyWhitespace, Validators.minLength(6), 
        Validators.maxLength(30), Validators.pattern('^(?=.*[0-9]).*$')]],
    });
  }

  onSubmit() {
    if (this.signupForm.valid) {
      this.showLoader = true;
      this.apiService
        .post(API_ENDPOINTS.auth.signup, this.signupForm.value)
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
            this.showLoader = false;
            this._router.navigate(['/verify-email']);
          }
        );
      this.showLoader = false;
    } else {
      this.signupForm.markAllAsTouched();
      this.showLoader = false;
    }
  }
}