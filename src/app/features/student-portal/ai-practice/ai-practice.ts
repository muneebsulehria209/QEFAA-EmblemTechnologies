import { Component, ViewChild, ChangeDetectorRef, inject } from '@angular/core';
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
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { GenerateAIPractice } from './generate-ai-practice/generate-ai-practice';
import { aiPracticeFilters } from '../../../core/models/filter-config.model';
import { Filters } from '../../../shared/components/filters/filters';
import { PdfViewer } from '../../../shared/components/pdf-viewer/pdf-viewer';

@Component({
  selector: 'app-ai-practice',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule, Filters, PdfViewer,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './ai-practice.html',
  styleUrl: './ai-practice.scss',
})
export class AIPractice {
  isLoading = false;
  snackBar = inject(MatSnackBar);
  table_data: TableData[] = [];
  displayedColumns: string[] = ['difficulty_level', 'subject_name', 'created_at', 'time', 'duration', 'total_marks', 'mock_exam_url', 'marking_scheme_url'];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);
  filterConfig = aiPracticeFilters;

  statsObj: any = {};
  subjects: any = [];
  filters: any = {
    subject_id: null,
    difficulty_level: null,
    exam_viewed: null,
    searchText: null
  }
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  fileURL: any = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog
  ) {
    this.getMockExams();
    this.getSubjects();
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

  openDialog(record?: any) {
    const dialogRef = this.dialog.open(GenerateAIPractice, {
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
    querySegments.push(`exam_type=topic_wise`);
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
      // window.open(obj?.marking_scheme_url, '_blank');
      this.fileURL = obj?.marking_scheme_url;
      if (!obj.solution_viewed) {
        this.viewedPDF(obj.id, text);
      }
    }
    else if (text === 'Exam') {
      // window.open(obj?.mock_exam_url, '_blank');
      this.fileURL = obj?.mock_exam_url;
      if (!obj.exam_viewed) {
        this.viewedPDF(obj.id, text);
      }
    } else {
      this.snackBar.open('PDF link not available', 'Close', { duration: 3000 });
    }
  }

    handleClose() {
    this.fileURL = null;
    this.cdr.detectChanges();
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

  onFilterChange() {
    this.onFilterApply();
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
  topic: string;
  paper_type: string;
}