import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { InitialsPipe } from '../../../core/pipes/initials.pipe';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/api/api.service';
import { catchError } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, InitialsPipe, CommonModule, RouterLink],
  templateUrl: './student-detail.html',
  styleUrl: './student-detail.scss',
})

export class StudentDetail {
  @Output() onClose = new EventEmitter<void>();
  isLoading = false;
  studentData: any = null;
  studentId: any = null;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
  ) {
    this.route.paramMap.subscribe(params => {
      this.studentId = params.get('id');
      // Call your API to get student data here
      this.loadStudentData(this.studentId);
    });
  }

  goBack(): void {
    // this.onClose.emit();
  }

  loadStudentData(studentId: any) {
    this.isLoading = true;
    this.studentData = null;
    let url = API_ENDPOINTS.students.studentInfo;
    let id = +studentId;
    this.apiService
      .get(`${url}/${id}`)
      .pipe(
        catchError((err) => {
          this.studentData = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.studentData = res?.data?.student;
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }
}
