import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { API_ENDPOINTS } from '../../../../core/api/endpoints';
import { ApiService } from '../../../../core/api/api.service';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TrimInputDirective } from '../../../../core/directives/TrimDirective';
import { CustomValidators } from '../../../../core/validators/SpaceValidation';

@Component({
    selector: 'app-add-new-slaughterMan',
    standalone: true,
    imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatDatepickerModule, MatInputModule,
        MatSelectModule, MatIconModule, CommonModule, TrimInputDirective],
    templateUrl: './add-new-slaughterMan.html',
    styleUrl: './add-new-slaughterMan.scss',
})
export class AddNewSlaughterMan {
    @Input() editObj: any;
    @Output() apply = new EventEmitter<any>();
    @Output() close = new EventEmitter<void>();
    foods = [
        { value: 1, viewValue: '1 Year' },
        { value: 2, viewValue: '2 Year' },
        { value: 3, viewValue: '3 Year' },
    ];
    zones: any = [];
    shifts: any = [];
    addForm!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    selectedProfile: File | null = null;
    selectedID: File | null = null;
    fileProfile: string | null = null;
    fileId: string | null = null;
    profileImagePreview: string | ArrayBuffer | null = null;
    idImagePreview: string | ArrayBuffer | null = null;
    maxDate: Date = new Date();
    hidePassword = true;

    constructor(private fb: FormBuilder,
        private apiService: ApiService,
    ) {
        this.addForm = this.fb.group({
            id: [''],
            name: ['', Validators.required, CustomValidators.noOnlyWhitespace],
            email: ['', [Validators.required, Validators.email, Validators.maxLength(35), CustomValidators.noOnlyWhitespace]],
            password: ['', [Validators.required, Validators.pattern('^(?=.*[0-9]).*$'), Validators.minLength(6), Validators.maxLength(30),
            CustomValidators.noOnlyWhitespace]],
            phone: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(15),
            Validators.pattern(/^[0-9]+$/), CustomValidators.noOnlyWhitespace]],
            date_of_birth: [''],
            experience: [''],
            assignments: this.fb.array([])
        });
        this.addAssignment();
        this.getZonesArray();
        this.getShiftsArray();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['editObj']) {
            this.editObj = changes['editObj'].currentValue || null;
        }
        this.addForm.patchValue(this.editObj);
    }

    ngOnInit() {
    }

    get assignments(): FormArray {
        return this.addForm.get('assignments') as FormArray;
    }

    addAssignment() {
        // if (!this.isLastAssignmentValid()) {
        //     this.assignments.at(this.assignments.length - 1).markAllAsTouched();
        //     return;
        // }

        const assignment = this.fb.group({
            zone_id: ['', Validators.required],
            shift_id: ['', Validators.required]
        });
        this.assignments.push(assignment);
    }

    removeAssignment(index: number) {
        this.assignments.removeAt(index);
    }

    isLastAssignmentValid(): boolean {
        if (this.assignments.length === 0) return false;
        const last = this.assignments.at(this.assignments.length - 1);
        return last.valid;
    }

    getZonesArray() {
        this.zones = [];
        let url = API_ENDPOINTS.zones.getAll;
        this.apiService
            .get(url)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err.error.message || 'Something went wrong!', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
                    this.zones = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    // this.snackBar.open(res.message, '', {
                    //     duration: 3000,
                    //     panelClass: ['success-snackbar'],
                    //     horizontalPosition: 'right',
                    //     verticalPosition: 'top'
                    // });
                    this.zones = res.data;
                    // this.close.emit();
                }
            );
    }

    getShiftsArray() {
        this.shifts = [];
        let url = API_ENDPOINTS.shift.getAll;
        this.apiService
            .get(url)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err.error.message || 'Something went wrong!', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
                    this.shifts = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    // this.snackBar.open(res.message, '', {
                    //     duration: 3000,
                    //     panelClass: ['success-snackbar'],
                    //     horizontalPosition: 'right',
                    //     verticalPosition: 'top'
                    // });
                    this.shifts = res.data;
                    // this.close.emit();
                }
            );
    }

    onSubmit() {
        if (this.addForm.invalid) {
            this.addForm.markAllAsTouched();
            return;
        }
        const dobValue = this.addForm.get('date_of_birth')?.value;

        if (dobValue) {
            const dob = new Date(dobValue);
            let year = dob.toISOString();
            year = year.split('T')[0]
            this.addForm.get('date_of_birth')?.setValue(year);
        }
        const formData = new FormData();
        Object.keys(this.addForm.controls).forEach(key => {
            const value = this.addForm.get(key)?.value;
            if (value !== null && value !== undefined) {
                formData.append(key, value);
            }
        });
        if (this.selectedProfile) {
            formData.append('profile_picture', this.selectedProfile);
        }
        // if (this.selectedID) {
        //     formData.append('govt_id', this.selectedID);
        // }
        this.isLoading = true;
        let url = API_ENDPOINTS.slaughterer.addslaughterman;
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
                    // this.isLoading = false;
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
                    // this.isLoading = false;
                    this.close.emit();
                }
            );

    }

    onProfileSelected(event: any) {
        const file = event.target.files[0];
        const maxSizeInMB = 2;
        if (file.size > 124) {
            this.fileProfile = `File is too large (Max ${maxSizeInMB}MB)`;
            this.removeProfile();
            return;
        }
        if (file) {
            this.selectedProfile = file;
            const reader = new FileReader();
            reader.onload = () => {
                this.profileImagePreview = reader.result;
            };
            reader.readAsDataURL(file);
        }
    }

    onIdSelected(event: any) {
        const file = event.target.files[0];
        const maxSizeInMB = 2;
        if (file.size > 124) {
            this.fileId = `File is too large (Max ${maxSizeInMB}MB)`;
            this.removeID();
            return;
        }
        if (file) {
            this.selectedID = file;
            const reader = new FileReader();
            reader.onload = () => {
                this.idImagePreview = reader.result;
            };
            reader.readAsDataURL(file);
        }
    }

    removeProfile() {
        this.selectedProfile = null;
        this.profileImagePreview = null;
    }

    removeID() {
        this.selectedID = null;
        this.idImagePreview = null;
    }
}