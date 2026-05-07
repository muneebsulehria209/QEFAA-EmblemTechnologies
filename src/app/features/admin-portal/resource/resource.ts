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
import { catchError, forkJoin } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { AddResource } from './add/add-resource';
import { APP_DATA } from '../../../core/constants/constants';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { PdfViewer } from '../../../shared/components/pdf-viewer/pdf-viewer';
import { SearchService } from '../../../core/services/search.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Filters } from '../../../shared/components/filters/filters';
import { adminResourcesFilters } from '../../../core/models/filter-config.model';

@Component({
  selector: 'app-resource',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule, Filters,
    MatPaginator, MatSlideToggleModule, PdfViewer
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './resource.html',
  styleUrl: './resource.scss',
})
export class Resource {
  displayedColumns: string[] = ['title', 'board', 'subject', 'type', 'size', 'views', 'status', 'action'];
  table_data: TableData[] = [];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  filterConfig = adminResourcesFilters;
  readonly resourceTypes = APP_DATA.resourceTypes;
  snackBar = inject(MatSnackBar);
  isLoading = false;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;

  statsObj: any = {};
  boards: any = [];
  levels: any = [];
  subjects: any = [];
  filters: any = {
    board_id: null,
    level_id: null,
    subject_id: null,
    resource_type: null,
    searchText: ''
  };
  filterArrays: any = {
    boards: [],
    levels: [],
    subjects: []
  };
  fileURL: any = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog,
    private searchService: SearchService
  ) { }

  ngOnInit() {
    this.loadAllData();
    this.getResourceStats();
    this.getResources();
  }

  loadAllData() {
    const boardsReq = this.apiService.get(API_ENDPOINTS.boards.getAll);
    const levelsReq = this.apiService.get(API_ENDPOINTS.levels.getAll);
    const subjectsReq = this.apiService.get(API_ENDPOINTS.subjects.getAll);
    forkJoin({
      boards: boardsReq,
      levels: levelsReq,
      subjects: subjectsReq
    }).subscribe({
      next: (res: any) => {
        this.boards = res.boards?.data?.boards || [];
        this.levels = res.levels?.data?.levels || [];
        this.subjects = res.subjects?.data?.subjects || [];
        this.filterArrays = {
          boards: this.boards,
          levels: this.levels,
          subjects: this.subjects
        };
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading filter data', err);
      }
    });
  }


  getResourceStats() {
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

  getResources() {
    this.isLoading = true;
    this.table_data = [];
    this.tableDataSource.data = [];
    let url = API_ENDPOINTS.resource.getAll;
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
    if (this.filters.resource_type) {
      querySegments.push(`resource_type=${this.filters.resource_type}`);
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
          this.table_data = res?.data?.resources;
          this.tableDataSource.data = res?.data?.resources;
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

  openDialog(record?: any) {
    let editObj = {
      formData: record ? record : null,
      boards: this.boards,
      levels: this.levels,
      subjects: this.subjects,
      resourceTypes: this.resourceTypes
    }
    const dialogRef = this.dialog.open(AddResource, {
      panelClass: 'large-form-dialog',
      disableClose: true,
      autoFocus: false,
      data: editObj
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getResources();
        this.getResourceStats();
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
        this.getResources();
        this.getResourceStats();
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
    this.getResourceStats();
  }

  onStatusToggle(element: any, event: any) {
    const newStatus = event.checked ? 'published' : 'draft';
    element.status = newStatus;
    let formData = {
      status: newStatus
    };
    this.isLoading = true;
    this.apiService
      .put(`${API_ENDPOINTS.resource.updateResource}/${element?.id}`, formData)
      .pipe(
        catchError((err) => {
          element.status = newStatus === 'published' ? 'draft' : 'published';
          this.isLoading = false;
          return [];
        })
      )
      .subscribe((res: any) => {
        this.isLoading = false;
        this.getResources();
      });
  }

  onFilterChange() {
    this.onFilterApply();
  }
}

export interface TableData {
  title: string;
  board: any;
  subject: string;
  type: string;
  size: string;
  views: number;
  status: string;
}