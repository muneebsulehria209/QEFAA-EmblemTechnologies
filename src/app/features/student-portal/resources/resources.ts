import { ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/api/api.service';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { catchError, debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-resources',
  imports: [MatInputModule, MatFormFieldModule, FormsModule, MatSelectModule, CommonModule, MatPaginator],
  templateUrl: './resources.html',
  styleUrl: './resources.scss',
})
export class StudentResources {
  private searchSubject = new Subject<string>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  snackBar = inject(MatSnackBar);
  searchText: string = '';
  isLoading = false;
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  subject_id: any;
  subjects: any = [];
  resources: any = [];

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
    private dialog: MatDialog
  ) {
    this.getResources();
    this.getSubjects();
    this.searchSubject.pipe(
      debounceTime(1000),
      distinctUntilChanged()
    ).subscribe((searchText) => {
      console.log('Debounced Search Triggered:', searchText);
      this.getResources();
    });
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

  getResources() {
    this.isLoading = true;
    this.resources = [];
    let url = API_ENDPOINTS.resource.studentResources;
    let querySegments: string[] = [];
    if (this.subject_id) {
      querySegments.push(`subject_id=${this.subject_id}`);
    }
    // if (this.difficulty_level) {
    //   querySegments.push(`difficulty_level=${this.difficulty_level}`);
    // }
    // if (typeof this.exam_viewed === 'boolean') {
    //   querySegments.push(`exam_viewed=${this.exam_viewed}`);
    // }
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
        window.open(element.resource_file, '_blank');
      }
    } else {
      this.snackBar.open('PDF link not available', 'Close', { duration: 3000 });
    }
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