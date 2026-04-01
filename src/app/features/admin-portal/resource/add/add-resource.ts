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
import { APP_DATA } from '../../../../core/constants/constants';

@Component({
    selector: 'app-add-resource',
    standalone: true,
    imports: [CommonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        FormsModule,
        ReactiveFormsModule],
    templateUrl: './add-resource.html',
    styleUrl: './add-resource.scss',
})
export class AddResource {
    readonly years = APP_DATA.years;
    readonly regions = APP_DATA.regions;
    readonly difficultyLevels = APP_DATA.difficultyLevels;
    readonly sessions = APP_DATA.sessions;
    readonly statuses = APP_DATA.resourceStatuses;
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    isEditMode = false;
    boards: any = [];
    levels: any = [];
    subjects: any = [];
    resourceTypes: any = [];
    selectedFile: File | any = null;
    existingFileName: any = null;
    isDragging = false;

    constructor(
        private fb: FormBuilder,
        private apiService: ApiService,
        private cdr: ChangeDetectorRef,
        public dialogRef: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
    }

    ngOnInit() {
        this.form = this.fb.group({
            title: ['', [Validators.required, CustomValidators.noOnlyWhitespace]],
            description: ['', [CustomValidators.noOnlyWhitespace]],
            board_id: [null, [Validators.required]],
            level_id: [null, [Validators.required]],
            subject_id: [null, [Validators.required]],
            year: [null, [Validators.required]],
            resource_type: [null, [Validators.required]],
            difficulty_level: [null, [Validators.required]],
            session: [null, [Validators.required]],
            region: [null, [Validators.required]],
            resource_file: [null, [Validators.nullValidator]],
            tags: ['', [CustomValidators.noOnlyWhitespace]],
            status: ['Draft', [Validators.required]]
        });
        if (this.data) {
            this.boards = this.data.boards || [];
            this.levels = this.data.levels || [];
            this.subjects = this.data.subjects || [];
            this.resourceTypes = this.data.types || [];
        }
        if (this.data?.formData) {
            this.isEditMode = true;
            this.existingFileName = this.getFileName(this.data.formData.resource_file);
            this.form.patchValue(this.data.formData);
        }
    }

    getFileName(url: string | null | undefined): string {
        if (!url || typeof url !== 'string') return '';
        const urlWithoutParams = url.split('?')[0];
        const parts = urlWithoutParams.split('/');
        const fileName = parts.pop() || '';
        return decodeURIComponent(fileName);
    }

    onFileSelected(event: any) {
        const file = event.target.files[0];
        this.processFile(file);
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = true;
    }

    onDragLeave(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = false;
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragging = false;
        const file = event.dataTransfer?.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    processFile(file: File) {
        if (file.type !== 'application/pdf') {
            alert('Please upload a PDF file.');
            return;
        }

        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            alert('File size exceeds 10MB limit.');
            return;
        }
        this.selectedFile = file;
        console.log('File Ready for Upload:', this.selectedFile);
    }

    removeFile() {
        this.selectedFile = null;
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
        let url = API_ENDPOINTS.resource.addResource;
        const formData = new FormData();
        Object.keys(this.form.controls).forEach(key => {
            const value = this.form.get(key)?.value;
            if (value !== null && value !== undefined) {
                formData.append(key, value);
            }
        });
        if (this.selectedFile) {
            formData.append('resource_file', this.selectedFile);
        }
        this.apiService
            .post(url, formData)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err?.error.message || 'Something went wrong!', '', {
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
        const formData = new FormData();
        Object.keys(this.form.controls).forEach(key => {
            const value = this.form.get(key)?.value;
            if (value !== null && value !== undefined) {
                if (key !== 'resource_file') {
                    formData.append(key, value);
                }
            }
        });
        this.apiService
            .put(`${API_ENDPOINTS.resource.updateResource}/${this.data.formData.id}`, formData)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err?.detail?.message || 'Something went wrong!', '', {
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