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
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule, InitialsPipe,
    MatPaginator, RouterLink],
  providers: [provideNativeDateAdapter()],
  templateUrl: './student.html',
  styleUrl: './student.scss',
})
export class Student implements AfterViewInit {
  readonly statuses = APP_DATA.statuses;
  readonly subscriptions = APP_DATA.subscriptions;
  isLoading = false;
  snackBar = inject(MatSnackBar);
  table_data: TableData[] = [];
  displayedColumns: string[] = ['id', 'full_name', 'email', 'board', 'subscription', 'studyHours', 'accuracy', 'join_date', 'status', 'action'];
  tableDataSource = new MatTableDataSource<TableData>(this.table_data);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  statsObj: any = {};
  boards: any = [];
  levels: any = [];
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
  private searchSubject = new Subject<string>();

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog
  ) {
    this.getBoards();
    this.getLevels();
    this.searchSubject.pipe(
      debounceTime(1000),
      distinctUntilChanged()
    ).subscribe((searchText) => {
      this.getStudents();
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

  ngOnInit() {
    this.getStudents();
  }

  ngAfterViewInit() {
    this.tableDataSource.paginator = this.paginator;
  }

  onSearchChange(value: string) {
    this.searchSubject.next(value);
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

  resetFilters() {
    this.filters = {
      board_id: null,
      level_id: null,
      subject_id: null,
      status: null,
      searchText: ''
    };
    this.onFilterApply();
  }

checkIfFiltersEmpty() {
  // Returns false (meaning filters are NOT empty) if any value is not null/undefined/''
  return !Object.values(this.filters).some(value => 
    value !== null && value !== undefined && value !== ''
  );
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