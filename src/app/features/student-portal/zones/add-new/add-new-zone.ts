import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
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
import { CustomValidators } from '../../../../core/validators/SpaceValidation';
import { TrimInputDirective } from '../../../../core/directives/TrimDirective';

@Component({
    selector: 'app-add-new-zone',
    standalone: true,
    imports: [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatDatepickerModule, MatInputModule,
        MatSelectModule, MatIconModule, CommonModule, MatProgressSpinnerModule, TrimInputDirective],
    templateUrl: './add-new-zone.html',
    styleUrl: './add-new-zone.scss',
})
export class AddNewZone {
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
        private cdr: ChangeDetectorRef,
    ) {
        this.getDevicesArray();
        this.addForm = this.fb.group({
            id: [null, Validators.nullValidator],
            zone_name: ['', Validators.required, CustomValidators.noOnlyWhitespace],
            device_ids: [[], Validators.required]
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['editObj']) {
            this.editObj = changes['editObj'].currentValue || null;
        }
        if (this.editObj) {
            const device_ids = this.editObj?.devices.map((item: any) => item.id);
            this.editObj.device_ids = device_ids;
            this.addForm.patchValue(this.editObj);
            this.addForm.markAllAsTouched();
            this.cdr.detectChanges();
        }
    }

    ngOnInit() {
    }

    getDevicesArray() {
        this.devices = [];
        let url = API_ENDPOINTS.devices.getAll;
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
                    this.devices = [];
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
                    this.devices = res;
                    // this.close.emit();
                }
            );
    }

    onSubmit() {
        if (this.addForm.invalid) {
            this.addForm.markAllAsTouched();
            return;
        }
        this.editObj?.id ? this.update() : this.save();
    }

    save() {
        this.showLoader = true;
        let url = API_ENDPOINTS.zones.addZone;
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
            .put(`${API_ENDPOINTS.zones.updateZone}/${this.editObj.id}`, this.addForm.value).pipe(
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