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
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { APP_DATA } from '../../../../core/constants/constants';

@Component({
    selector: 'app-generate-ai-practice',
    standalone: true,
    imports: [CommonModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatButtonModule,
        FormsModule,
        ReactiveFormsModule],
    templateUrl: './generate-ai-practice.html',
    styleUrl: './generate-ai-practice.scss',
})
export class GenerateAIPractice {
    readonly difficultyLevels = APP_DATA.difficultyLevels;
    form!: FormGroup;
    isLoading = false;
    snackBar = inject(MatSnackBar);
    subjects: any = [];
    subjectCodes: any = [];
    paperOptions: string[] = [];
    topics: any = [];
    user: any;
    constructor(private fb: FormBuilder,
        private apiService: ApiService,
        private cdr: ChangeDetectorRef,
        public dialogRef: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        let userObj: any = localStorage.getItem('user');
        this.user = JSON.parse(userObj);
        this.getSubjectCodes();
    }

    ngOnInit() {
        this.form = this.fb.group({
            board: [''],
            level: [''],
            subject_id: ['', [Validators.required]],
            paper_type: ['', [Validators.required]],
            topic: ['', [Validators.required]],
            difficulty_level: ['', [Validators.required]],
        });
        if (this.data) {
            this.subjects = this.data || [];
            this.form.get('board')?.patchValue(this.user.board_name);
            this.form.get('level')?.patchValue(this.user.level_name);
            this.form.patchValue(this.data);
        }
    }

    getSubjectCodes() {
        this.subjectCodes = [];
        let url = API_ENDPOINTS.subjects.getSubjectCodes;
        this.apiService
            .get(url)
            .pipe(
                catchError((err) => {
                    this.subjectCodes = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    this.subjectCodes = res?.data?.items;
                    this.cdr.detectChanges();
                }
            );
    }

    getTopics() {
        this.topics = [];
        let url = API_ENDPOINTS.topics.getAll;
        this.apiService
            .get(`${url}?subject_id=${this.form.get('subject_id')?.value}&paper_type=${this.form.get('paper_type')?.value}`)
            .pipe(
                catchError((err) => {
                    this.topics = [];
                    return [];
                })
            )
            .subscribe(
                (res: any) => {
                    this.topics = res?.data?.topics;
                    this.cdr.detectChanges();
                }
            );
    }

    getPapers(event: any) {
        const selectedId = event.value;
        const selectedSubject = this.subjects.find((s: any) => s.id === selectedId);
        if (selectedSubject) {
            const noOfPapers = this.subjectCodes.find((s: any) => s.subject_code === selectedSubject.subject_code)?.no_of_papers || 0;
            if (noOfPapers > 0) {
                this.paperOptions = Array.from({ length: noOfPapers }, (_, i) => `P${i + 1}`);
            }   else {
                this.paperOptions = [];
                this.form.get('paper_type')?.setValue('');
            }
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
        this.save();
    }

    save() {
        this.isLoading = true;
        let url = API_ENDPOINTS.topics.addTopicWiseExam;
        let payload = {
            subject_id: this.form.get('subject_id')?.value,
            difficulty_level: this.form.get('difficulty_level')?.value,
            paper_type: this.form.get('paper_type')?.value,
            topic: this.form.get('topic')?.value
        }
        this.apiService
            .post(url, payload)
            .pipe(
                catchError((err) => {
                    this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
                        duration: 3000,
                        panelClass: ['error-snackbar'],
                        horizontalPosition: 'right',
                        verticalPosition: 'top'
                    });
                    this.isLoading = false;
                    this.cdr.detectChanges();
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