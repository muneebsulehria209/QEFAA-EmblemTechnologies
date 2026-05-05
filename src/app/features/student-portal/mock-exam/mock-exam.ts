import { Component, AfterViewInit, ViewChild, ChangeDetectorRef, inject } from '@angular/core';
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
import { GenerateExam } from './generate-exam/generate-exam';

@Component({
  selector: 'app-mock-exam',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule,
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
  filters: any = {
    subject_id: null,
    difficulty_level: null,
    exam_viewed: null,
    searchText: ''
  }
  private searchSubject = new Subject<string>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;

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
    this.getMockExamStats();
  }

  ngAfterViewInit() {
  }

  getMockExamStats() {
    this.statsObj = {};
    let url = API_ENDPOINTS.mockExams.stats;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.statsObj = {};
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.statsObj = res?.data;
          this.cdr.detectChanges();
        }
      );
  }

  onSearchChange(value: string) {
    this.searchSubject.next(value);
    this.pageIndex = 0;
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
    if (this.filters.subject_id) {
      querySegments.push(`subject_id=${this.filters.subject_id}`);
    }
    if (this.filters.difficulty_level) {
      querySegments.push(`difficulty_level=${this.filters.difficulty_level}`);
    }
    if (typeof this.filters.exam_viewed === 'boolean') {
      querySegments.push(`exam_viewed=${this.filters.exam_viewed}`);
    }
    if (this.filters.searchText) {
      querySegments.push(`search=${encodeURIComponent(this.filters.searchText)}`);
    }
    querySegments.push(`page=${this.pageIndex + 1}`);
    querySegments.push(`page_size=${this.pageSize}`);
    if (querySegments.length > 0) {
      url += '?' + querySegments.join('&');
    }

    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.tableDataSource.data = [];
          this.table_data = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.table_data = res?.data?.mock_exams;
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

  viewPdf(obj: any, text: string) {
    if (text === 'Solution') {
      window.open(obj?.marking_scheme_url, '_blank');
      if (!obj.solution_viewed) {
        this.viewedPDF(obj.id, text);
      }
    }
    else if (text === 'Exam') {
      window.open(obj?.mock_exam_url, '_blank');
      if (!obj.exam_viewed) {
        this.viewedPDF(obj.id, text);
      }
    } else {
      this.snackBar.open('PDF link not available', 'Close', { duration: 3000 });
    }
  }

  viewedPDF(id: number, text: string) {
    let url = `${API_ENDPOINTS.mockExams.update}/${id}/view`;
    let querySegments: string[] = [];
    if (text === 'Exam') {
      querySegments.push(`exam_viewed=${true}`);
    } else if (text === 'Solution') {
      querySegments.push(`solution_viewed=${true}`);
    }
    if (querySegments.length > 0) {
      url += '?' + querySegments.join('&');
    }
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.onFilterApply();
          this.cdr.detectChanges();
        }
      );
  }

  onFilterApply() {
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.getMockExams();
    this.getMockExamStats();
  }

    resetFilters() {
    this.filters = {
      subject_id: null,
      difficulty_level: null,
      exam_viewed: null,
      searchText: ''
    };
    this.onFilterApply();
  }

  checkIfFiltersEmpty() {
    return !this.filters.subject_id && !this.filters.difficulty_level && !this.filters.exam_viewed && !this.filters.searchText;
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
  exam_viewed: boolean;
  solution_viewed: boolean;
}