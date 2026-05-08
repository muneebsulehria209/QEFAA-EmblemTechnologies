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
import { APP_DATA } from '../../../core/constants/constants';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { Filters } from '../../../shared/components/filters/filters';
import { adminAIProcessingFilters } from '../../../core/models/filter-config.model';
import { PdfViewer } from '../../../shared/components/pdf-viewer/pdf-viewer';

@Component({
  selector: 'app-ai-processing',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule, Filters, PdfViewer,
    MatPaginator,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './ai-processing.html',
  styleUrl: './ai-processing.scss',
})
export class AIprocessing {
  readonly difficultyLevels = APP_DATA.difficultyLevels;
  filterConfig = adminAIProcessingFilters;
  isLoading = false;
  snackBar = inject(MatSnackBar);
  table_data: TableData[] = [];
  displayedColumns: string[] = ['student', 'board', 'subject', 'difficulty_level', 'date', 'type', 'category', 'action'];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;

  statsObj: any = {};
  filters: any = {
    board_id: null,
    level_id: null,
    subject_id: null,
    difficulty_level: null,
    searchText: ''
  };
  fileURL: any = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog,
  ) { }

  ngOnInit() {
    this.getMockExamStats();
    this.getMockExams();
  }

  getMockExamStats() {
    this.statsObj = {};
    let url = API_ENDPOINTS.resource.stats;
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

  getMockExams() {
    this.isLoading = true;
    this.table_data = [];
    this.tableDataSource.data = [];
    let url = API_ENDPOINTS.mockExams.getAll;
    let querySegments: string[] = [];
    if (this.filters.board_id) {
      querySegments.push(`board_id=${this.filters.board_id}`);
    }
    if (this.filters.level_id) {
      querySegments.push(`level_id=${this.filters.level_id}`);
    }
    if (this.filters.subject_id) {
      querySegments.push(`subject_id=${this.filters.subject_id}`);
    }
    if (this.filters.difficulty_level) {
      querySegments.push(`difficulty_level=${this.filters.difficulty_level}`);
    }
    if (this.filters.searchText) {
      querySegments.push(`search=${encodeURIComponent(this.filters.searchText)}`);
    }
    querySegments.push(`exam_type=paper_mock`);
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
          this.totalRecords = res?.data?.total_count || 0;
          if (this.paginator) {
            this.paginator.length = res?.data?.total_count;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }

  viewPdf(url: string) {
    if (url) {
      // window.open(url, '_blank');
      this.fileURL = url;
    } else {
      this.snackBar.open('PDF link not available', 'Close', { duration: 3000 });
    }
  }

  handleClose() {
    this.fileURL = null;
    this.cdr.detectChanges();
  }

  downloadPdfForce(url: string, fileName: string) {
    this.http.get(url, { responseType: 'blob' }).subscribe((blob) => {
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${fileName}.pdf`;
      link.click();
      window.URL.revokeObjectURL(blobUrl);
    }, (error: any) => {
      console.error('Download failed', error);
    });
  }

  deleteRecord(record: any) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Delete Resource',
        message: `Are you sure you want to delete "${record?.title || 'this record'}"?`
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.executeDelete(record.id);
      }
    });
  }

  executeDelete(id: number) {
    this.apiService
      .delete(`${API_ENDPOINTS.resource.deleteResource}/${id}`)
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
      .subscribe((res: any) => {
        this.snackBar.open(res?.message, '', {
          duration: 3000,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
        this.getMockExams();
      });
  }

  onPageChange(event: any) {
    if (this.pageSize !== event.pageSize) {
      this.pageIndex = 0;
      if (this.paginator) {
        this.paginator.pageIndex = 0;
      }
    } else {
      this.pageIndex = event.pageIndex;
    }
    this.pageSize = event.pageSize;
    this.getMockExams();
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
  student: string;
  board: any;
  subject: string;
  difficulty_level: string;
  size: string;
  type: number;
  category: string;
}