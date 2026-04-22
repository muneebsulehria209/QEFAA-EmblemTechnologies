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
    selector: 'app-level',
    standalone: true,
    imports: [CommonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        FormsModule,
        ReactiveFormsModule],
    templateUrl: './level.html',
    styleUrl: './level.scss',
})
export class Level {
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    isEditMode = false;
    boards: any = [];
    constructor(
        private fb: FormBuilder,
        private cdr: ChangeDetectorRef,
        private apiService: ApiService,
        public dialogRef: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.getBoards();
    }

    ngOnInit() {
        this.form = this.fb.group({
            level_name: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
            level_code: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
            description: ['', [CustomValidators.noOnlyWhitespace]],
            board_id: [null, [Validators.required]],
            status: ['Active', [Validators.required]]
        });
        if (this.data) {
            this.isEditMode = true;
            this.form.patchValue(this.data);
            console.log(this.form.value);
        }
    }

    getBoards() {
        this.boards = [];
        let url = API_ENDPOINTS.boards.getAll;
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
        let url = API_ENDPOINTS.levels.addLevel;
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

                }
            );
    }

    update() {
        this.isLoading = true;
        this.apiService
            .put(`${API_ENDPOINTS.levels.updateLevel}/${this.data?.id}`, this.form.value)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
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
                    this.snackBar.open(res?.message, '', {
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