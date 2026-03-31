import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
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
    selector: 'app-add-new-device',
    standalone: true,
    imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatDatepickerModule, MatInputModule,
        MatSelectModule, MatIconModule, CommonModule, TrimInputDirective],
    templateUrl: './add-new-device.html',
    styleUrl: './add-new-device.scss',
})
export class AddNewDevice {
    @Input() deviceObj: any;
    @Input() componentObj: any;
    @Output() apply = new EventEmitter<any>();
    @Output() close = new EventEmitter<void>();
    componentTypes: any = [];
    addForm!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    selectedFile: File | null = null;
    imagePreview: string | ArrayBuffer | null = null;

    constructor(private fb: FormBuilder,
        private apiService: ApiService,
    ) {
        this.addForm = this.fb.group({
            id: ['', Validators.required],
            device_name: ['', Validators.required, CustomValidators.noOnlyWhitespace],
            model_name: ['', Validators.required, CustomValidators.noOnlyWhitespace],
            component_type: ['', Validators.required],
            is_active: [true],
            threshold_value: ['', CustomValidators.noOnlyWhitespace]
        });
    }

    ngOnInit() {
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['deviceObj']) {
            this.deviceObj = changes['deviceObj'].currentValue || null;
            this.componentTypes = this.deviceObj?.components;
        }
        if (changes['componentObj']) {
            this.componentObj = changes['componentObj'].currentValue || null;
        }
        if (this.deviceObj && this.componentObj) {
            let obj = {
                id: this.componentObj.id,
                device_name: this.deviceObj.device_name,
                model_name: this.componentObj.model_name,
                component_type: this.componentObj.component_type,
                is_active: this.componentObj.is_active,
                threshold_value: this.componentObj.threshold_value,
            }
            this.addForm.patchValue(obj);
        }
    }

    onSubmit() {
        if (this.addForm.invalid) {
            this.addForm.markAllAsTouched();
            return;
        }
        this.deviceObj?.id ? this.update() : this.save();
    }

    save() {
        this.isLoading = true;
        let url = API_ENDPOINTS.slaughterer.addslaughterman;
        this.apiService
            .post(url, this.addForm.value)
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

    update() {
        this.isLoading = true;
        this.apiService
            .put(`${API_ENDPOINTS.devices.updateDevice}/${this.componentObj.id}`, this.addForm.value)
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
}
