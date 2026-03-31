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
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    isEditMode = false;
    boards: any = [];
    levels: any = [];
    subjects: any = [];
    years: any = [
        { value: '2024', text: '2024' },
        { value: '2023', text: '2023' },
        { value: '2022', text: '2022' },
        { value: '2021', text: '2021' },
        { value: '2020', text: '2020' },
    ];
    resourceTypes: any = [];
    difficultyLevels: any = [
        { value: 'easy', text: 'Easy' },
        { value: 'medium', text: 'Medium' },
        { value: 'hard', text: 'Hard' },
    ];
    sessions: any = [
        { value: 'may', text: 'May' },
        { value: 'june', text: 'June' },
    ];
    regions: any = [
        { value: 'region_1', text: 'Region 1' },
        { value: 'region_2', text: 'Region 2' },
        { value: 'region_3', text: 'Region 3' },
    ];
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
        // this.getLevels();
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
            // this.years = this.data.years || [];
            this.resourceTypes = this.data.types || [];
            // this.difficultyLevels = this.data.difficultyLevels || [];
            // this.sessions = this.data.sessions || [];
            // this.regions = this.data.regions || [];
        }
        if (this.data?.formData) {
            this.isEditMode = true;
            this.existingFileName = this.getFileName(this.data.formData.resource_file);
            console.log('Existing File Name:', this.existingFileName);
            // this.selectedFile.name = this.data.formData.title || '';
            this.form.patchValue(this.data.formData);
        }
    }

    getFileName(url: string | null | undefined): string {
        if (!url || typeof url !== 'string') return '';

        // 1. Remove any query parameters (e.g., ?expires=...)
        const urlWithoutParams = url.split('?')[0];

        // 2. Split by forward slash and get the last part
        const parts = urlWithoutParams.split('/');
        const fileName = parts.pop() || '';

        // 3. Clean up (in case of URL encoding like %20 for spaces)
        return decodeURIComponent(fileName);
    }

    // Handle manual file selection
    onFileSelected(event: any) {
        const file = event.target.files[0];
        this.processFile(file);
    }

    // Handle Drag & Drop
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
        // Validate File Type
        if (file.type !== 'application/pdf') {
            alert('Please upload a PDF file.');
            return;
        }

        // Validate File Size (10MB)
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
        const formData = new FormData();
        Object.keys(this.form.controls).forEach(key => {
            const value = this.form.get(key)?.value;
            if (value !== null && value !== undefined) {
                if (key !== 'resource_file' && this.selectedFile) {
                formData.append(key, value);
                }
            }
        });
        // if (this.selectedFile) {
        //     formData.append('resource_file', this.selectedFile);
        // }
        // if (this.selectedFile instanceof File) {
        //     formData.append('resource_file', this.selectedFile);
        // }
        this.apiService
            .put(`${API_ENDPOINTS.resource.updateResource}/${this.data.formData.id}`, formData)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err.detail.message || 'Something went wrong!', '', {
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