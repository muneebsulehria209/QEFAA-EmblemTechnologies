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

@Component({
    selector: 'app-board',
    standalone: true,
    imports: [CommonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        FormsModule,
        ReactiveFormsModule],
    templateUrl: './board.html',
    styleUrl: './board.scss',
})
export class Board {
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    isEditMode = false;

    constructor(private fb: FormBuilder,
        private apiService: ApiService,
        public dialogRef: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
    }

    ngOnInit() {
        this.form = this.fb.group({
            name: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
            board_code: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
            description: ['', [CustomValidators.noOnlyWhitespace]],
            status: ['Active', [Validators.required]]
        });
        if (this.data) {
            this.isEditMode = true;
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
        this.isEditMode ? this.update() : this.save();
    }

    save() {
        this.isLoading = true;
        let url = API_ENDPOINTS.boards.addBoard;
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
            .put(`${API_ENDPOINTS.boards.updateBoard}/${this.data?.id}`, this.form.value)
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