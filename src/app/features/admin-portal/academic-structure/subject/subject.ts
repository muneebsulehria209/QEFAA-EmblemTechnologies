import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Inject, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { API_ENDPOINTS } from '../../../../core/api/endpoints';
import { ApiService } from '../../../../core/api/api.service';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomValidators } from '../../../../core/validators/SpaceValidation';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-subject',
    standalone: true,
    imports: [CommonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        FormsModule,
        ReactiveFormsModule],
    templateUrl: './subject.html',
    styleUrl: './subject.scss',
})
export class Subject {
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    isEditMode = false;
    levels: any = [];
    categories: any = [];
    subjectCodes: any = [];

    constructor(
        private fb: FormBuilder,
        private apiService: ApiService,
        private cdr: ChangeDetectorRef,
        public dialogRef: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.getLevels();
        this.getCategories();
        this.getSubjectCodes();
    }

    ngOnInit() {
        this.form = this.fb.group({
            subject_name: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
            subject_code: ['', [Validators.required, Validators.pattern('^[0-9]{4}$'), CustomValidators.noOnlyWhitespace]],
            category_id: [null, [Validators.required]],
            level_id: [null, [Validators.required]],
            status: ['Active', [Validators.required]]
        });
        if (this.data) {
            this.isEditMode = true;
            this.form.patchValue(this.data);
        }
    }

    getLevels() {
        this.levels = [];
        let url = API_ENDPOINTS.levels.getAll;
        this.apiService
            .get(url)
            .pipe(
                catchError((err) => {
                    this.levels = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    this.levels = res?.data?.levels;
                    this.cdr.detectChanges();
                }
            );
    }

    getCategories() {
        this.categories = [];
        let url = API_ENDPOINTS.subjects.getSubjectCategories;
        this.apiService
            .get(url)
            .pipe(
                catchError((err) => {
                    this.categories = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    this.categories = res?.data;
                    this.cdr.detectChanges();
                }
            );
    }

    getSubjectCodes() {
        this.subjectCodes = [];
        let url = API_ENDPOINTS.subjects.getSubjectCodes;
        this.apiService
            .get(url)
            .pipe(
                catchError((err) => {
                    this.subjectCodes = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    this.subjectCodes = res?.data?.items;
                    this.cdr.detectChanges();
                }
            );
    }

    searchSubjectCode() {
        const code = this.form.value.subject_code;
        if (code && code.length === 4) {
            const foundSubject = this.subjectCodes?.find((c: any) =>
                String(c.subject_code) === String(code)
            );
            if (foundSubject) {
                this.form.patchValue({ subject_name: foundSubject.subject_name });
            } else {
                this.form.patchValue({ subject_name: '' });
            }
        } else if (!code || code.length < 4) {
            this.form.patchValue({ subject_name: '' });
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onSubmit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.isEditMode ? this.update() : this.save();
    }

    save() {
        this.isLoading = true;
        let url = API_ENDPOINTS.subjects.addSubject;
        this.apiService
            .post(url, this.form.value)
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
                    this.dialogRef.close(true);
                    this.cdr.detectChanges();
                }
            );
    }

    update() {
        this.isLoading = true;
        this.apiService
            .put(`${API_ENDPOINTS.subjects.updateSubject}/${this.data?.id}`, this.form.value)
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
                    this.dialogRef.close(true);
                    this.cdr.detectChanges();
                }
            );
    }
}