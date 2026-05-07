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
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { APP_DATA } from '../../../core/constants/constants';
import { InitialsPipe } from '../../../core/pipes/initials.pipe';
import { RouterLink } from "@angular/router";
import { Filters } from '../../../shared/components/filters/filters';
import { adminStudentsFilters } from '../../../core/models/filter-config.model';

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule, InitialsPipe, Filters,
    MatPaginator, RouterLink],
  providers: [provideNativeDateAdapter()],
  templateUrl: './student.html',
  styleUrl: './student.scss',
})
export class Student implements AfterViewInit {
  readonly statuses = APP_DATA.statuses;
  readonly subscriptions = APP_DATA.subscriptions;
  filterConfig = adminStudentsFilters;
  isLoading = false;
  snackBar = inject(MatSnackBar);
  table_data: TableData[] = [];
  displayedColumns: string[] = ['id', 'full_name', 'email', 'board', 'subscription', 'studyHours', 'accuracy', 'join_date', 'status', 'action'];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  statsObj: any = {};
  filters: any = {
    board_id: null,
    level_id: null,
    subscription: null,
    status: null,
    searchText: ''
  };
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.getStudents();
  }

  ngAfterViewInit() {
    this.tableDataSource.paginator = this.paginator;
  }

  getStudents() {
    this.isLoading = true;
    this.table_data = [];
    this.tableDataSource.data = [];
    let url = API_ENDPOINTS.students.getAll;
    let querySegments: string[] = [];
    if (this.filters.board_id) {
      querySegments.push(`board_id=${this.filters.board_id}`);
    }
    if (this.filters.level_id) {
      querySegments.push(`level_id=${this.filters.level_id}`);
    }
    if (this.filters.subscription) {
      querySegments.push(`subscription=${this.filters.subscription}`);
    }
    if (typeof this.filters.status === 'boolean') {
      querySegments.push(`status=${this.filters.status}`);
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
          this.statsObj = {};
          this.isLoading = false;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.table_data = res?.data?.students;
          this.statsObj = res?.data?.stats;
          this.tableDataSource.data = res?.data?.students;
          this.totalRecords = res?.data?.total_count || 0;
          this.isLoading = false;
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
          this.getStudents();
          this.cdr.detectChanges();
        }
      );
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
    this.getStudents();
  }

  onFilterApply() {
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.getStudents();
  }

  onFilterChange() {
    this.onFilterApply();
  }
}


export interface TableData {
  id: number;
  full_name: string;
  email: string;
  board: string;
  subscription: string;
  studyHours: string;
  accuracy: number;
  join_date: string;
  status: string;
}