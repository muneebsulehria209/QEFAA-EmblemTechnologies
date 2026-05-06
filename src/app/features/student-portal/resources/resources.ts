import { ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/api/api.service';
import { catchError, debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { PdfViewer } from '../../../shared/components/pdf-viewer/pdf-viewer';

@Component({
  selector: 'app-resources',
  imports: [MatInputModule, MatFormFieldModule, FormsModule, MatSelectModule, CommonModule,
    MatPaginator, MatIconModule, PdfViewer],
  templateUrl: './resources.html',
  styleUrl: './resources.scss',
})
export class StudentResources {
  private searchSubject = new Subject<string>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  snackBar = inject(MatSnackBar);
  isLoading = false;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  boards: any = [];
  levels: any = [];
  subjects: any = [];
  resources: any = [];

  filters: any = {
    board_id: null,
    subject_id: null,
    level_id: null,
    searchText: ''
  };
  fileURL: any = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
  ) {
    this.getBoards();
    // this.getLevels();
    // this.getSubjects();
    this.getResources();
    this.searchSubject.pipe(
      debounceTime(1000),
      distinctUntilChanged()
    ).subscribe((searchText) => {
      this.getResources();
    });
  }

  getBoards() {
    this.boards = [];
    let url = API_ENDPOINTS.public.getBoards;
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
    let url = API_ENDPOINTS.public.getLevels;
    this.apiService
      .get(`${url}?board_id=${this.filters.board_id}`)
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

  getSubjects() {
    this.subjects = [];
    let url = API_ENDPOINTS.public.getSubjects;
    this.apiService
      .get(`${url}?level_id=${this.filters.level_id}`)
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

  onSearchChange(value: string) {
    this.searchSubject.next(value);
    this.pageIndex = 0;
  }

  onFilterApply() {
    this.pageIndex = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.getResources();
  }

  onBoardChange() {
    this.filters.level_id = null;
    this.filters.subject_id = null;
    this.getLevels();
    this.onFilterApply();
  }

  onLevelChange() {
    // this.filters.level_id = null;
    this.filters.subject_id = null;
    this.getSubjects();
    this.onFilterApply();
  }

  resetFilters() {
    this.filters = {
      board_id: null,
      level_id: null,
      subject_id: null,
      searchText: ''
    };
    this.onFilterApply();
  }

  checkIfFiltersEmpty() {
    return !this.filters.board_id && !this.filters.level_id && !this.filters.subject_id && !this.filters.searchText;
  }

  getResources() {
    this.isLoading = true;
    this.resources = [];
    let url = API_ENDPOINTS.resource.studentResources;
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
    // if (this.difficulty_level) {
    //   querySegments.push(`difficulty_level=${this.difficulty_level}`);
    // }
    // if (typeof this.exam_viewed === 'boolean') {
    //   querySegments.push(`exam_viewed=${this.exam_viewed}`);
    // }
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
          this.resources = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.resources = res?.data?.resources;
          this.totalRecords = res?.data?.total_count || 0;
          if (this.paginator) {
            this.paginator.length = res?.data?.total_count;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      );
  }

  viewPdf(element: any) {
    if (element?.resource_file) {
      if (!element.is_viewed) {
        this.viewedPDF(element);
      } else {
        // window.open(element.resource_file, '_blank');
        this.fileURL = element.resource_file;
      }
    } else {
      this.snackBar.open('PDF link not available', 'Close', { duration: 3000 });
    }
  }
  
  handleClose() {
    this.fileURL = null;
    this.cdr.detectChanges();
  }

  viewedPDF(element: any) {
    let url = `${API_ENDPOINTS.resource.updateResource}/${element.id}/view`;
    // let querySegments: string[] = [];
    // if (text === 'Exam') {
    //   querySegments.push(`exam_viewed=${true}`);
    // }
    // if (querySegments.length > 0) {
    //   url += '?' + querySegments.join('&');
    // }
    this.apiService
      .post(url)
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
          window.open(element.resource_file, '_blank');
          this.onFilterApply();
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
    this.getResources();
  }
}