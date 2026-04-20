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
import { AddResource } from './add/add-resource';
import { APP_DATA } from '../../../core/constants/constants';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-resource',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule,
    MatPaginator,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './resource.html',
  styleUrl: './resource.scss',
})
export class Resource implements AfterViewInit {
  readonly resourceTypes = APP_DATA.resourceTypes;
  isLoading = false;
  snackBar = inject(MatSnackBar);
  table_data: TableData[] = [];
  displayedColumns: string[] = ['title', 'board', 'subject', 'type', 'size', 'downloads', 'status', 'action'];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;

  statsObj: any = {};
  boards: any = [];
  levels: any = [];
  subjects: any = [];
  board_id: any;
  level_id: any;
  subject_id: any;
  resource_type: any;
  searchText: string = '';
  private searchSubject = new Subject<string>();

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog,
  ) {
    this.getBoards();
    this.getLevels();
    this.getSubjects();
    this.searchSubject.pipe(
      debounceTime(1000),
      distinctUntilChanged()
    ).subscribe((searchText) => {
      console.log('Debounced Search Triggered:', searchText);
      this.onFilterApply();
    });
  }

  getBoards() {
    this.boards = [];
    let url = API_ENDPOINTS.boards.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.boards = [];
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.boards = res?.data?.boards;
          this.cdr.detectChanges();
        }
      );
  }

  getLevels() {
    this.levels = [];
    let url = API_ENDPOINTS.levels.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.levels = [];
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.levels = res?.data?.levels;
          this.cdr.detectChanges();
        }
      );
  }

  getSubjects() {
    this.subjects = [];
    let url = API_ENDPOINTS.subjects.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.subjects = [];
          this.cdr.detectChanges();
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
    this.getResourceStats();
    this.getResources();
  }

  ngAfterViewInit() {
    // this.tableDataSource.paginator = this.paginator;
    console.log('paginator', this.paginator);
  }

  onSearchChange(value: string) {
    this.searchSubject.next(value);
    this.pageIndex = 0;
  }

  getResourceStats() {
    // this.isLoading = true;
    this.statsObj = {};
    let url = API_ENDPOINTS.resource.stats;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          // this.snackBar.open(err.error.message || 'Something went wrong!', '', {
          //   duration: 3000,
          //   panelClass: ['error-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.statsObj = {};
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.statsObj = res.data;
          // this.snackBar.open(res.message, '', {
          //   duration: 3000,
          //   panelClass: ['success-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.cdr.detectChanges();
          // this.isLoading = false;
        }
      );
  }

  getResources() {
    this.isLoading = true;
    this.table_data = [];
    this.tableDataSource.data = [];
    let url = API_ENDPOINTS.resource.getAll;
    let querySegments: string[] = [];
    if (this.board_id) {
      querySegments.push(`board_id=${this.board_id}`);
    }
    if (this.level_id) {
      querySegments.push(`level_id=${this.level_id}`);
    }
    if (this.subject_id) {
      querySegments.push(`subject_id=${this.subject_id}`);
    }
    if (this.resource_type) {
      querySegments.push(`resource_type=${this.resource_type}`);
    }
    if (this.searchText) {
      querySegments.push(`search=${encodeURIComponent(this.searchText)}`);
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
          // this.snackBar.open(err.error.message || 'Something went wrong!', '', {
          //   duration: 3000,
          //   panelClass: ['error-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.tableDataSource.data = [];
          this.table_data = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.table_data = res?.data?.resources;
          this.tableDataSource.data = res?.data?.resources;
          this.totalRecords = res?.data?.total_count || 0;
          if (this.paginator) {
            this.paginator.length = res?.data?.total_count;
          }
          // this.snackBar.open(res.message, '', {
          //   duration: 3000,
          //   panelClass: ['success-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.isLoading = false;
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

  openDialog(record?: any) {
    let editObj = {
      formData: record ? record : null,
      boards: this.boards,
      levels: this.levels,
      subjects: this.subjects,
      resourceTypes: this.resourceTypes
    }
    const dialogRef = this.dialog.open(AddResource, {
      // width: '850px',
      panelClass: 'large-form-dialog',
      disableClose: true,
      autoFocus: false,
      data: editObj
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getResources();
        this.cdr.detectChanges();
      }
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
          this.snackBar.open(err.error?.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          return [];
        })
      )
      .subscribe((res: any) => {
        this.snackBar.open(res.message, '', {
          duration: 3000,
          panelClass: ['success-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
        this.getResources(); // Refresh the list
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
    this.getResources();
  }

  onFilterApply() {
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.getResources();
  }
}

export interface TableData {
  title: string;
  board: any;
  subject: string;
  type: string;
  size: string;
  downloads: number;
  status: string;
}