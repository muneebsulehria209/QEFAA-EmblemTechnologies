import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ApiService } from '../../../../core/api/api.service';
import { API_ENDPOINTS } from '../../../../core/api/endpoints';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, RouterModule],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  showLoader: boolean = false;
  snackBar = inject(MatSnackBar);
  token: any = '';
  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private _router: Router,
  ) {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      this.token = token;
    });
    if (this.token) {
      this.verifyEmail();
    }
  }

  ngOnInit() { }

  verifyEmail() {
    this.showLoader = true;
    let payload = {
      token: this.token
    }
    this.apiService
      .post(API_ENDPOINTS.auth.verifyEmail, payload)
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
          this._router.navigate(['/login']);
        }
      );
    this.showLoader = false;
  }
}