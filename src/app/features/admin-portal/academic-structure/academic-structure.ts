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

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  isLoading = false;
  snackBar = inject(MatSnackBar);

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
    this.boardDataSource.paginator = this.paginator;
    this.levelDataSource.paginator = this.paginator;
    this.subjectDataSource.paginator = this.paginator;
  }

  getBoards() {
    // this.isLoading = true;
    this.board_data = [];
    this.boardDataSource.data = [];
    let url = API_ENDPOINTS.boards.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.boardDataSource.data = [];
          this.board_data = [];
          // this.isLoading = false;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.board_data = res.data;
          this.snackBar.open(res.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.boardDataSource.data = res.data;
          // this.isLoading = false;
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
    this.apiService
      .delete(`${API_ENDPOINTS.boards.deleteBoard}/${element.id}`)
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
          this.getBoards();
          this.cdr.detectChanges();
        }
      );
  }

  getLevels() {
    // this.isLoading = true;
    this.level_data = [];
    this.levelDataSource.data = [];
    let url = API_ENDPOINTS.levels.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.levelDataSource.data = [];
          this.level_data = [];
          // this.isLoading = false;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.level_data = res.data;
          this.snackBar.open(res.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.levelDataSource.data = res.data;
          // this.isLoading = false;
        }
      );
  }

  openLevelDialog(levelData?: any) {
    const dialogRef = this.dialog.open(Level, {
      width: '550px',
      disableClose: true, // Prevents closing by clicking outside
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
    this.apiService
      .delete(`${API_ENDPOINTS.levels.deleteLevel}/${element.id}`)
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
          this.getLevels();
          this.cdr.detectChanges();
        }
      );
  }

  getSubjects() {
    // this.isLoading = true;
    this.subject_data = [];
    this.subjectDataSource.data = [];
    let url = API_ENDPOINTS.subjects.getAll;
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.subjectDataSource.data = [];
          this.subject_data = [];
          // this.isLoading = false;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.subject_data = res.data;
          this.snackBar.open(res.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.subjectDataSource.data = res.data;
          // this.isLoading = false;
        }
      );
  }

  openSubjectDialog(subjectData?: any) {
    const dialogRef = this.dialog.open(Subject, {
      width: '550px',
      disableClose: true, // Prevents closing by clicking outside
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
    this.apiService
      .delete(`${API_ENDPOINTS.subjects.deleteSubject}/${element.id}`)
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
          this.getSubjects();
          this.cdr.detectChanges();
        }
      );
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