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
import { unzip, Unzipped } from 'fflate';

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
    selectedFiles: File[] = [];
    readonly MAX_FILE_COUNT = 20;
    readonly MAX_TOTAL_SIZE = 50 * 1024 * 1024; // 50MB Total
    existingFileName: any = null;
    isDragging = false;

    readonly MAX_FILE_SIZE_MB = 50;
    originalZipFile: File | null = null;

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
            board_id: [null, [Validators.required]],
            level_id: [null, [Validators.required]],
            subject_id: [null, [Validators.required]],
            year: [null, [Validators.required]],
            resource_type: [null, [Validators.required]],
            session: [null, [Validators.required]],
            region: [null, [Validators.required]],
            resource_files: [null, [Validators.nullValidator]],
        });
        if (this.data) {
            this.boards = this.data?.boards || [];
            this.levels = this.data?.levels || [];
            this.subjects = this.data?.subjects || [];
            this.resourceTypes = this.data?.resourceTypes || [];
        }
        if (this.data?.formData) {
            this.isEditMode = true;
            this.existingFileName = this.getFileName(this.data?.formData.resource_files);
            this.form.patchValue(this.data?.formData);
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
        const files = Array.from(event.target.files as FileList);
        this.processFiles(files);
        event.target.value = '';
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
        const files = Array.from(event.dataTransfer?.files || []);
        if (files.length > 0) {
            this.processFiles(files);
        }
    }

    processFiles(files: File[]) {
        if (this.selectedFiles.length + files.length > this.MAX_FILE_COUNT) {
            this.showError(`You can only upload a maximum of ${this.MAX_FILE_COUNT} files.`);
            return;
        }
        const currentTotalSize = this.selectedFiles.reduce((sum, f) => sum + f.size, 0);
        const incomingTotalSize = files.reduce((sum, f) => sum + f.size, 0);
        if (currentTotalSize + incomingTotalSize > this.MAX_TOTAL_SIZE) {
            this.showError('The total size of all files combined cannot exceed 50MB.');
            return;
        }
        files.forEach(file => {
            if (file.type !== 'application/pdf') {
                this.showError(`${file.name} is not a PDF.`);
                return;
            }

            const isDuplicate = this.selectedFiles.some(f => f.name === file.name && f.size === file.size);
            if (!isDuplicate) {
                this.selectedFiles.push(file);
            }
        });
    }

    showError(message: string) {
        this.snackBar.open(message, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
    }

    removeFile(index: number) {
        this.selectedFiles.splice(index, 1);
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
        let url = API_ENDPOINTS.resource.addResource;
        const formData = new FormData();
        Object.keys(this.form.controls).forEach(key => {
            const value = this.form.get(key)?.value;
            if (value !== null && value !== undefined) {
                formData.append(key, value);
            }
        });
        if (this.selectedFiles && this.selectedFiles.length > 0) {
            this.selectedFiles.forEach((file: File) => {
                formData.append('resource_files', file, file.name);
            });
        }
        this.apiService
            .post(url, formData)
            .pipe(
                catchError((err) => {
                    const errorData = err?.error?.detail;
                    let errorMessage = errorData?.message || 'Something went wrong!';
                    const existingFiles = errorData?.error?.existing_filename_files || [];
                    if (existingFiles.length > 0) {
                        const fileList = existingFiles.join(', ');
                        errorMessage = `${errorMessage}: ${fileList}`;
                    }
                    this.snackBar.open(errorMessage, '', {
                        duration: 5000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
                    this.isLoading = false;
                    return [];
                })
            )
            .subscribe((res: any) => {
                this.snackBar.open(res?.message, '', {
                    duration: 3000,
                    panelClass: ['success-snackbar'],
                    horizontalPosition: 'right',
                    verticalPosition: 'top'
                });
                this.isLoading = false;
                this.dialogRef.close(true);
            });
    }

    // save() {
    //     this.isLoading = true;
    //     let url = API_ENDPOINTS.resource.addResource;
    //     const formData = new FormData();

    //     // Append standard form fields
    //     Object.keys(this.form.controls).forEach(key => {
    //         const value = this.form.get(key)?.value;
    //         if (value !== null && value !== undefined) {
    //             formData.append(key, value);
    //         }
    //     });

    //     // CHANGE: Send the single ZIP file instead of individual PDFs
    //     if (this.originalZipFile) {
    //         // Use the key your backend expects (e.g., 'zip_file' or 'resource_files')
    //         formData.append('resource_files', this.originalZipFile, this.originalZipFile.name);
    //     } else {
    //         this.snackBar.open('Please select a ZIP file first', '', { duration: 3000 });
    //         this.isLoading = false;
    //         return;
    //     }

    //     this.apiService.post(url, formData)
    //         .pipe(
    //             catchError((err) => {
    //                 // ... your existing error handling ...
    //                 this.isLoading = false;
    //                 return [];
    //             })
    //         )
    //         .subscribe((res: any) => {
    //             // ... your existing success handling ...
    //             this.isLoading = false;
    //             this.dialogRef.close(true);
    //         });
    // }

    // Triggered by the hidden file input


    // async onFileSelected(event: any) {
    //     const file = event.target.files[0];
    //     if (file) {
    //         await this.handleZipProcess(file);
    //     }
    // }

    // // Triggered by the drop event
    // async onDrop(event: DragEvent) {
    //     event.preventDefault();
    //     this.isDragging = false;

    //     const file = event.dataTransfer?.files[0];
    //     if (file) {
    //         await this.handleZipProcess(file);
    //     }
    // }

    // private async handleZipProcess(file: File) {
    //     this.originalZipFile = file;
    //     // Basic validation
    //     if (!file.name.toLowerCase().endsWith('.zip')) {
    //         alert('Please upload a ZIP file.');
    //         return;
    //     }

    //     if (file.size > this.MAX_FILE_SIZE_MB * 1024 * 1024) {
    //         alert('File size exceeds 50MB limit.');
    //         return;
    //     }

    //     try {
    //         const buffer = await file.arrayBuffer();
    //         const uint8Array = new Uint8Array(buffer);

    //         unzip(uint8Array, (err, unzipped: Unzipped) => {
    //             if (err) {
    //                 console.error('Decompression error:', err);
    //                 return;
    //             }

    //             const extractedPDFs: File[] = [];

    //             for (const path in unzipped) {
    //                 // Skip directories and search for .pdf extension
    //                 if (!path.endsWith('/') && path.toLowerCase().endsWith('.pdf')) {
    //                     const fileData: any = unzipped[path];
    //                     const fileName = path.split('/').pop() || path;

    //                     // Convert Uint8Array back to a File object
    //                     const pdfFile = new File([fileData], fileName, {
    //                         type: 'application/pdf'
    //                     });

    //                     extractedPDFs.push(pdfFile);
    //                 }
    //             }

    //             if (extractedPDFs.length > 0) {
    //                 this.selectedFiles = [...this.selectedFiles, ...extractedPDFs];
    //             } else {
    //                 alert('No PDF files found inside the ZIP structure.');
    //             }
    //         });
    //     } catch (error) {
    //         console.error('File reading error:', error);
    //     }
    // }

    // // Drag & Drop UI Helpers
    // onDragOver(event: DragEvent) {
    //     event.preventDefault();
    //     this.isDragging = true;
    // }

    // onDragLeave(event: DragEvent) {
    //     event.preventDefault();
    //     this.isDragging = false;
    // }
}