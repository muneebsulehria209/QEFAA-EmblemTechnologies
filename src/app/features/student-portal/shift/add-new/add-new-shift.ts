import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { TrimInputDirective } from '../../../../core/directives/TrimDirective';
import { CustomValidators } from '../../../../core/validators/SpaceValidation';

@Component({
    selector: 'app-add-new-shift',
    standalone: true,
    imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatDatepickerModule, MatInputModule,
        MatSelectModule, MatIconModule, CommonModule, MatProgressSpinnerModule, MatTimepickerModule,
        TrimInputDirective],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './add-new-shift.html',
    styleUrl: './add-new-shift.scss',
})
export class AddNewShift {
    @Input() editObj: any;
    @Output() apply = new EventEmitter<any>();
    @Output() close = new EventEmitter<void>();
    devices: any = [];
    addForm!: FormGroup;
    snackBar = inject(MatSnackBar);
    showLoader: boolean = false;

    constructor(
        private fb: FormBuilder,
        private apiService: ApiService,
    ) {
        this.addForm = this.fb.group({
            id: [null, Validators.nullValidator],
            name: ['', Validators.required, CustomValidators.noOnlyWhitespace],
            start_time: ['', Validators.required],
            end_time: ['', Validators.required]
        }, { validators: this.timeRangeValidator });
    }

    timeRangeValidator(g: FormGroup) {
        const start = g.get('start_time')?.value;
        const endControl = g.get('end_time');
        const end = endControl?.value;
        if (!start || !end) return null;
        const startTime = new Date(start).getTime();
        const endTime = new Date(end).getTime();
        if (endTime <= startTime) {
            endControl?.setErrors({ ...endControl.errors, invalidRange: true });
            return { invalidRange: true };
        } else {
            const errors = endControl?.errors;
            if (errors) {
                delete errors['invalidRange'];
                endControl?.setErrors(Object.keys(errors).length ? errors : null);
            }
            return null;
        }
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['editObj']) {
            this.editObj = changes['editObj'].currentValue || null;
        }
        this.addForm.patchValue(this.editObj);
    }

    ngOnInit() {
    }

    onSubmit() {
        const selectedStartTime = this.addForm.value.start_time;
        const formattedTime = selectedStartTime.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit'
        });
        const selectedEndTime = this.addForm.value.end_time;
        const formattedEndTime = selectedEndTime.toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit'
        });

        this.addForm.get('start_time')?.setValue(formattedTime);
        this.addForm.get('end_time')?.setValue(formattedEndTime);
        if (this.addForm.invalid) {
            this.addForm.markAllAsTouched();
            return;
        }
        this.editObj?.id ? this.update() : this.save();
    }

    save() {
        this.showLoader = true;
        let url = API_ENDPOINTS.shift.addShift;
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
                    this.showLoader = false;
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
                    this.showLoader = false;
                    this.close.emit();
                }
            );
    }

    update() {
        this.showLoader = true;
        this.apiService
            .put(`${API_ENDPOINTS.shift.updateShift}/${this.editObj.id}`, this.addForm.value).pipe(
                catchError((err) => {
                    this.showLoader = false;
                    this.snackBar.open(err.error.message || 'Something went wrong!', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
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
                    this.showLoader = false;
                    this.close.emit();
                }
            );
        this.showLoader = false;
    }
}