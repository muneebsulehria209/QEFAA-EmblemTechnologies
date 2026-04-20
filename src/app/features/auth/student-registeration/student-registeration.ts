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
import { APP_DATA } from '../../../core/constants/constants';

@Component({
  selector: 'app-student-registeration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatCheckboxModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule,
    RouterModule, MatIconModule],
  templateUrl: './student-registeration.html',
  styleUrl: './student-registeration.scss',
})
export class StudentRegisteration implements OnInit {
  readonly provinces = APP_DATA.provinces;
  readonly languages = APP_DATA.languages;
  readonly subjects = APP_DATA.subjectsOfInterest;
  form!: FormGroup;
  showLoader: boolean = false;
  hidePassword = true;
  boards: any = [];
  grades: any = [];
  selectedSubjects: string[] = [];
  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private _router: Router,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
  ) {
    this.getBoards();
  }
  
  ngOnInit() {
    this.form = this.fb.group({
      role: ['student'],
      full_name: ['', [Validators.required, Validators.maxLength(50), CustomValidators.noOnlyWhitespace]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(35), CustomValidators.noOnlyWhitespace]],
      phone: ['', [Validators.nullValidator, Validators.minLength(10), Validators.maxLength(15), CustomValidators.noOnlyWhitespace]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30), 
        CustomValidators.noOnlyWhitespace, Validators.pattern('^(?=.*[0-9]).*$')]],
      confirm_password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(30), 
        CustomValidators.noOnlyWhitespace]],
      academic_board_id: ['', [Validators.required]],
      grade_level_id: ['', [Validators.required]],
      school_name: ['', [Validators.required, Validators.maxLength(100), CustomValidators.noOnlyWhitespace]],
      city: ['', [Validators.required, Validators.maxLength(100), CustomValidators.noOnlyWhitespace]],
      province: ['', [Validators.required]],
      mother_language: ['', [Validators.required]],
      preferred_language: ['', [Validators.required]],
      subjects_of_interest: [[], [Validators.required]],
      other_language: ['', [Validators.nullValidator, Validators.maxLength(50), CustomValidators.noOnlyWhitespace]],
      terms_accepted: [false, [Validators.requiredTrue]]
    }, { validator: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    const password = g.get('password')?.value;
    const confirmPassword = g.get('confirm_password')?.value;
    if (!confirmPassword) return null;
    console.log('password', password ,'confirm', confirmPassword)
    console.log('match', password === confirmPassword)
    return password === confirmPassword ? null : { mismatch: true };
  }

  onLanguageSelect(val: string) {
    const currentVal = this.form.get('preferred_language')?.value;
    this.form.get('preferred_language')?.setValue(currentVal === val ? null : val);
  }

  onSubjectChange(event: any, subjectValue: string) {
    if (event.checked) {
      this.selectedSubjects.push(subjectValue);
    } else {
      this.selectedSubjects = this.selectedSubjects.filter(s => s !== subjectValue);
    }
    this.form.get('subjects_of_interest')?.setValue(this.selectedSubjects);
  }

  getBoards() {
    this.boards = [];
    let url = API_ENDPOINTS.public.getBoards;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.boards = [];
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.boards = res?.data?.boards;
          this.cdr.detectChanges();
        }
      );
  }

  getGrades() {
    this.grades = [];
    // let url = API_ENDPOINTS.public.getGrades;
    let url = `${API_ENDPOINTS.public.getGrades}/?board_id=${this.form.get('academic_board_id')?.value}`;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.grades = [];
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.grades = res?.data?.levels;
          this.cdr.detectChanges();
        }
      );
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.showLoader = true;
    this.apiService
      .post(API_ENDPOINTS.auth.signup, this.form.value)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.detail.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          throw err;
        }),
        finalize(() => {
          this.showLoader = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((res: any) => {
        this.snackBar.open(res.message || 'Account created successfully! Please verify your email before logging in.', '', {
          duration: 3000,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
          this._router.navigate(['/verification']);
      });
  }

  print(){
    console.log('form', this.form);
    
  }
}