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

@Component({
  selector: 'app-student',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule,
    MatTableModule, CommonModule, MatProgressSpinnerModule, FormsModule, InitialsPipe,
    MatPaginator,
  ],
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
  board_id: any;
  level_id: any;
  subscription: any;
  status: any;
  searchText: string = '';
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
      console.log('Debounced Search Triggered:', searchText);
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
    // this.getResourceStats();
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
    if (this.board_id) {
      querySegments.push(`board_id=${this.board_id}`);
    }
    if (this.level_id) {
      querySegments.push(`level_id=${this.level_id}`);
    }
    // if (this.subscription) {
    //   querySegments.push(`subscription=${this.subscription}`);
    // }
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
          // this.snackBar.open(err.error.message || 'Something went wrong!', '', {
          //   duration: 3000,
          //   panelClass: ['error-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.tableDataSource.data = [];
          this.table_data = [];
          this.statsObj = {};
          this.isLoading = false;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.table_data = res.data.students;
          this.statsObj = res.data.stats;
          // this.snackBar.open(res.message, '', {
          //   duration: 3000,
          //   panelClass: ['success-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.tableDataSource.data = res.data.students;
          // this.isLoading = false;
        }
      );
  }

  deleteRecord(record: any) {
        this.apiService
      .delete(`${API_ENDPOINTS.resource.deleteResource}/${record.id}`)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.message || 'Something went wrong!', '', {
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
          this.snackBar.open(res.message, '', {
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