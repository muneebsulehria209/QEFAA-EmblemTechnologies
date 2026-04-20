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
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog } from '@angular/material/dialog';
import { Board } from './board/board';
import { Level } from './level/level';
import { Subject } from './subject/subject';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-academic-structure',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule,
    MatPaginator,
    MatTableModule, MatTabsModule,
    CommonModule, MatProgressSpinnerModule, FormsModule
  ],
  providers: [provideNativeDateAdapter()],

  templateUrl: './academic-structure.html',
  styleUrl: './academic-structure.scss',
})
export class AcademicStructure implements AfterViewInit {
  board_columns: string[] = ['name', 'board_code', 'total_levels', 'total_subjects', 'status', 'action'];
  board_data: BoardDataSet[] = [];
  boardDataSource = new MatTableDataSource<BoardDataSet>(this.board_data);

  level_columns: string[] = ['level_name', 'level_code', 'description', 'board', 'status', 'action'];
  level_data: LevelDataSet[] = [];
  levelDataSource = new MatTableDataSource<LevelDataSet>(this.level_data);

  subject_columns: string[] = ['subject_name', 'subject_code', 'category', 'level', 'status', 'action'];
  subject_data: SubjectDataSet[] = [];
  subjectDataSource = new MatTableDataSource<SubjectDataSet>(this.subject_data);

  @ViewChild('boardPaginator') boardPaginator!: MatPaginator;
  @ViewChild('levelPaginator') levelPaginator!: MatPaginator;
  @ViewChild('subjectPaginator') subjectPaginator!: MatPaginator;
  isLoading = false;
  snackBar = inject(MatSnackBar);

  totalBoardRecords = 0;
  boardPageSize = 10;
  boardPageIndex = 0;
  totalLevelRecords = 0;
  levelPageSize = 10;
  levelPageIndex = 0;
  totalSubjectRecords = 0;
  subjectPageSize = 10;
  subjectPageIndex = 0;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) { }

  ngOnInit() {
    this.getBoards();
    this.getLevels();
    this.getSubjects();
  }

  ngAfterViewInit() {
    // this.boardDataSource.paginator = this.paginator;
    // this.levelDataSource.paginator = this.paginator;
    // this.subjectDataSource.paginator = this.paginator;
  }

  getBoards() {
    this.isLoading = true;
    this.board_data = [];
    this.boardDataSource.data = [];
    let url = API_ENDPOINTS.boards.getAll;
    let querySegments: string[] = [];
    querySegments.push(`page=${this.boardPageIndex + 1}`);
    querySegments.push(`page_size=${this.boardPageSize}`);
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
          this.boardDataSource.data = [];
          this.board_data = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.board_data = res?.data?.boards;
          // this.snackBar.open(res.message, '', {
          //   duration: 3000,
          //   panelClass: ['success-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.boardDataSource.data = res?.data?.boards;
          this.totalBoardRecords = res?.data?.total_count || 0;
          if (this.boardPaginator) {
            this.boardPaginator.length = res?.data?.total_count;
            console.log('boardPaginator', this.boardPaginator.length);

          }
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }

  openBoardDialog(boardData?: any) {
    const dialogRef = this.dialog.open(Board, {
      width: '550px',
      disableClose: true,
      data: boardData ? boardData : null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getBoards();
        this.cdr.detectChanges();
      }
    });
  }

  deleteBoard(element: any) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Delete Board',
        message: `Are you sure you want to delete "${element.name || 'this board'}"?`
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.apiService
          .delete(`${API_ENDPOINTS.boards.deleteBoard}/${element.id}`)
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
            this.getBoards();
            this.cdr.detectChanges();
          });
      }
    });
  }

  getLevels() {
    this.isLoading = true;
    this.level_data = [];
    this.levelDataSource.data = [];
    let url = API_ENDPOINTS.levels.getAll;
    let querySegments: string[] = [];
    querySegments.push(`page=${this.levelPageIndex + 1}`);
    querySegments.push(`page_size=${this.levelPageSize}`);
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
          this.levelDataSource.data = [];
          this.level_data = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.level_data = res?.data?.levels;
          // this.snackBar.open(res.message, '', {
          //   duration: 3000,
          //   panelClass: ['success-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.levelDataSource.data = res?.data?.levels;
          this.totalLevelRecords = res?.data?.total_count || 0;
          if (this.levelPaginator) {
            this.levelPaginator.length = res?.data?.total_count;
            console.log('levelPaginator', this.levelPaginator.length);
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }

  openLevelDialog(levelData?: any) {
    const dialogRef = this.dialog.open(Level, {
      width: '550px',
      disableClose: true,
      data: levelData ? levelData : null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getLevels();
        this.cdr.detectChanges();
      }
    });
  }

  deleteLevel(element: any) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Delete Level',
        message: `Are you sure you want to delete "${element.level_name || 'this level'}"?`
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.apiService
          .delete(`${API_ENDPOINTS.levels.deleteLevel}/${element.id}`)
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
            this.getLevels();
            this.cdr.detectChanges();
          });
      }
    });
  }

  getSubjects() {
    this.isLoading = true;
    this.subject_data = [];
    this.subjectDataSource.data = [];
    let url = API_ENDPOINTS.subjects.getAll;
    let querySegments: string[] = [];
    querySegments.push(`page=${this.subjectPageIndex + 1}`);
    querySegments.push(`page_size=${this.subjectPageSize}`);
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
          this.subjectDataSource.data = [];
          this.subject_data = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.subject_data = res?.data?.subjects;
          // this.snackBar.open(res.message, '', {
          //   duration: 3000,
          //   panelClass: ['success-snackbar'],
          //   horizontalPosition: 'right',
          //   verticalPosition: 'top'
          // });
          this.subjectDataSource.data = res?.data?.subjects;
          this.totalSubjectRecords = res?.data?.total_count || 0;
          if (this.subjectPaginator) {
            this.subjectPaginator.length = res?.data?.total_count;
            console.log('subjectPaginator', this.subjectPaginator.length);
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }

  openSubjectDialog(subjectData?: any) {
    const dialogRef = this.dialog.open(Subject, {
      width: '550px',
      disableClose: true,
      data: subjectData ? subjectData : null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getSubjects();
        this.cdr.detectChanges();
      }
    });
  }

  deleteSubject(element: any) {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Delete Subject',
        message: `Are you sure you want to delete "${element.subject_name || 'this subject'}"?`
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.apiService
          .delete(`${API_ENDPOINTS.subjects.deleteSubject}/${element.id}`)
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
            this.getSubjects();
            this.cdr.detectChanges();
          });
      }
    });
  }

  onBoardPageChange(event: any) {
    if (this.boardPageSize !== event.pageSize) {
      this.boardPageIndex = 0;
      if (this.boardPaginator) {
        this.boardPaginator.pageIndex = 0;
      }
    } else {
      this.boardPageIndex = event.pageIndex;
    }
    this.boardPageSize = event.pageSize;
    this.getBoards();
  }

  onLevelPageChange(event: any) {
    if (this.levelPageSize !== event.pageSize) {
      this.levelPageIndex = 0;
      if (this.levelPaginator) {
        this.levelPaginator.pageIndex = 0;
      }
    } else {
      this.levelPageIndex = event.pageIndex;
    }
    this.levelPageSize = event.pageSize;
    this.getLevels();
  }

  onSubjectPageChange(event: any) {
    if (this.subjectPageSize !== event.pageSize) {
      this.subjectPageIndex = 0;
      if (this.subjectPaginator) {
        this.subjectPaginator.pageIndex = 0;
      }
    } else {
      this.subjectPageIndex = event.pageIndex;
    }
    this.subjectPageSize = event.pageSize;
    this.getSubjects();
  }
}


export interface BoardDataSet {
  name: string;
  board_code: string;
  total_levels: number;
  total_subjects: string;
  status: string;
  parameter: string[];
}

export interface LevelDataSet {
  level_name: string;
  level_code: string;
  description: string;
  board: string;
  status: string;
  parameter: string[];
}

export interface SubjectDataSet {
  subject_name: string;
  subject_code: string;
  category: string;
  level: string;
  status: string;
  parameter: string[];
}