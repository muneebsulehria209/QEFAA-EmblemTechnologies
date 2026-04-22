import { Component, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, inject } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';

import { ApiService } from '../../../core/api/api.service';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { catchError, Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { APP_DATA } from '../../../core/constants/constants';
import { InitialsPipe } from '../../../core/pipes/initials.pipe';
import { GenerateExam } from './generate-exam/generate-exam';

@Component({
  selector: 'app-mock-exam',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule,
    //  InitialsPipe,
    // MatPaginator,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './mock-exam.html',
  styleUrl: './mock-exam.scss',
})
export class MockExam implements AfterViewInit {
  readonly statuses = APP_DATA.viewStatuses;
  readonly difficultyLevels = APP_DATA.difficultyLevels;
  isLoading = false;
  snackBar = inject(MatSnackBar);
  table_data: TableData[] = [];
  displayedColumns: string[] = ['difficulty_level', 'subject_name', 'created_at', 'time', 'duration', 'total_marks', 'mock_exam_url', 'marking_scheme_url'];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);

  statsObj: any = {};
  subjects: any = [];
  subject_id: any;
  difficulty: any;
  status: any;
  searchText: string = '';
  private searchSubject = new Subject<string>();

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog
  ) {
    this.getMockExams();
    this.getSubjects();
    this.searchSubject.pipe(
      debounceTime(1000),
      distinctUntilChanged()
    ).subscribe((searchText) => {
      console.log('Debounced Search Triggered:', searchText);
      this.getMockExams();
    });
  }

  getSubjects() {
    this.subjects = [];
    let url = API_ENDPOINTS.subjects.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.subjects = [];
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.subjects = res?.data?.subjects;
          this.cdr.detectChanges();
        }
      );
  }

  ngOnInit() {
    // this.getResourceStats();
  }

  ngAfterViewInit() {
  }

  onSearchChange(value: string) {
    this.searchSubject.next(value);
  }

  openDialog(record?: any) {
    const dialogRef = this.dialog.open(GenerateExam, {
      // width: '850px',
      panelClass: 'large-form-dialog',
      disableClose: true,
      autoFocus: false,
      data: this.subjects
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getMockExams();
        this.cdr.detectChanges();
      }
    });
  }

  getMockExams() {
    this.isLoading = true;
    this.table_data = [];
    this.tableDataSource.data = [];
    let url = API_ENDPOINTS.mockExams.getAll;
    let querySegments: string[] = [];
    if (typeof this.status === 'boolean') {
      querySegments.push(`status=${this.status}`);
    }
    if (this.searchText) {
      querySegments.push(`search=${encodeURIComponent(this.searchText)}`);
    }
    if (querySegments.length > 0) {
      url += '?' + querySegments.join('&');
    }

    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.tableDataSource.data = [];
          this.table_data = [];
          this.statsObj = {};
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.table_data = res?.data?.mock_exams;
          this.statsObj = res?.data?.stats;
          this.tableDataSource.data = res?.data?.mock_exams;
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }

  deleteRecord(record: any) {
    this.apiService
      .delete(`${API_ENDPOINTS.resource.deleteResource}/${record.id}`)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err?.error?.message || 'Something went wrong!', '', {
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
          this.snackBar.open(res?.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.getMockExams();
          this.cdr.detectChanges();
        }
      );
  }

  viewPdf(url: string) {
    if (url) {
      window.open(url, '_blank');
    } else {
      this.snackBar.open('PDF link not available', 'Close', { duration: 3000 });
    }
  }
}


export interface TableData {
  difficulty_level: string;
  subject_name: string;
  created_at: string;
  time: string;
  duration: number;
  total_marks: number;
  mock_exam_url: string;
  marking_scheme_url: string;
}