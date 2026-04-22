import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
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
import { APP_DATA } from '../../../../core/constants/constants';

@Component({
    selector: 'app-generate-exam',
    standalone: true,
    imports: [CommonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        FormsModule,
        ReactiveFormsModule],
    templateUrl: './generate-exam.html',
    styleUrl: './generate-exam.scss',
})
export class GenerateExam {
    readonly difficultyLevels = APP_DATA.difficultyLevels;
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    subjects: any = [];
    user: any;
    constructor(private fb: FormBuilder,
        private apiService: ApiService,
        public dialogRef: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        let userObj: any = localStorage.getItem('user');
        this.user = JSON.parse(userObj); 
    }

    ngOnInit() {
        this.form = this.fb.group({
            board: [''],
            level: [''],
            subject_id: [''],
            difficulty_level: ['']
        });
        if (this.data) {
            this.subjects = this.data || [];
            this.form.get('board')?.patchValue(this.user.board_name);
            this.form.get('level')?.patchValue(this.user.level_name);
            this.form.patchValue(this.data);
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
        // this.isEditMode ? this.update() : this.save();
        this.save();
    }

    save() {
        this.isLoading = true;
        let url = API_ENDPOINTS.mockExams.add;
        let payload = {
            subject_id: this.form.get('subject_id')?.value,
            difficulty_level: this.form.get('difficulty_level')?.value
        }
        this.apiService
            .post(url, payload)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err.error.message || 'Something went wrong!', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
                    this.isLoading = false;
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
                    this.isLoading = false;
                    this.dialogRef.close(true);

                }
            );
    }

    update() {
        this.isLoading = true;
        this.apiService
            .put(`${API_ENDPOINTS.boards.updateBoard}/${this.data.id}`, this.form.value)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err.error.message || 'Something went wrong!', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
                    this.isLoading = false;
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
                    this.isLoading = false;
                    this.dialogRef.close(true);
                }
            );
    }
}