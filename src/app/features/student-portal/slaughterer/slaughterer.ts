import { Component, AfterViewInit, ViewChild, inject } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Filters } from '../../../shared/components/filters/filters';
import { Details } from '../../../shared/components/details/details';
import { CommonModule } from '@angular/common';
import { AddNewSlaughterMan } from './add-new/add-new-slaughterMan';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { ApiService } from '../../../core/api/api.service';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { InitialsPipe } from '../../../core/pipes/initials.pipe';

@Component({
  selector: 'app-slaughterer',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatPaginator, MatTableModule, Filters,
    CommonModule, Details, AddNewSlaughterMan, FormsModule, InitialsPipe
  ],
  providers: [provideNativeDateAdapter()],

  templateUrl: './slaughterer.html',
  styleUrl: './slaughterer.scss',
})
export class Slaughterer implements AfterViewInit {

  displayedColumns: string[] = ['id', 'date', 'name', 'phone', 'shift', 'count', 'action'];
  ELEMENT_DATA: PeriodicElement[] = [];
  dataSource = new MatTableDataSource<PeriodicElement>(this.ELEMENT_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  showFilters: boolean = false;
  showDetails: boolean = false;
  addNew: boolean = false;
  maxDate: Date = new Date();
  startDate: Date | null = null;
  endDate: Date | null = null;
  snackBar = inject(MatSnackBar);
  detailItem: any;
  editObj: any = null;

  constructor(
    private apiService: ApiService,
  ) { }

  ngOnInit() {
    this.getRecentActivities();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  openDetailPanel(element: any) {
    this.showDetails = true;
    this.detailItem = element;
  }

  hideRightPanels() {
    this.showDetails = false;
    this.showFilters = false;
    this.detailItem = null;
    this.addNew = false;
    this.editObj = null;
  }

  hideAddNewPanels() {
    this.addNew = false;
    this.editObj = null;
    this.getRecentActivities();
  }

  editRecord(element: any) {
    this.addNew = true;
    this.editObj = element;
  }

  deleteRecord(element: any) {
    this.apiService
      .delete(`${API_ENDPOINTS.slaughterer.deleteslaughterman}/${element.id}`)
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
          this.getRecentActivities();
        }
      );
  }

  onlyNumbers(event: KeyboardEvent) {
    const pattern = /[0-9\/]/;
    const inputChar = String.fromCharCode(event.charCode);
    if (!pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  validatePaste(event: any) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9\/]/g, '');
  }

  onDateChange() {
    if (this.startDate && this.endDate) {
      if (this.endDate && this.startDate <= this.endDate) {
        const selectedEnd = new Date(this.endDate);
        if (selectedEnd.getTime() > this.maxDate.getTime()) {
          this.endDate = new Date(this.maxDate);
          alert("Future dates are not allowed");
        }
        this.getRecentActivities();
      }
    }
  }

  onReset() {
    this.startDate = null;
    this.endDate = null;
    this.getRecentActivities();
  }

  getRecentActivities() {
    // this.isLoading = true;
    this.ELEMENT_DATA = [];
    this.dataSource.data = [];
    let url = API_ENDPOINTS.slaughterer.getAll;
    if (this.startDate) {
      const year = this.startDate.getFullYear();
      const month = String(this.startDate.getMonth() + 1).padStart(2, '0');
      const day = String(this.startDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      const separator = url.includes('?') ? '&' : '?';
      url += `${separator}from_date=${formattedDate}`;
    }
    if (this.endDate) {
      const year = this.endDate.getFullYear();
      const month = String(this.endDate.getMonth() + 1).padStart(2, '0');
      const day = String(this.endDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      const separator = url.includes('?') ? '&' : '?';
      url += `${separator}to_date=${formattedDate}`;
    }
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
          this.dataSource.data = [];
          this.ELEMENT_DATA = [];
          // this.isLoading = false;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.ELEMENT_DATA = res.data;
          this.snackBar.open(res.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.dataSource.data = res.data;
          // this.isLoading = false;
        }
      );
  }
}

export interface PeriodicElement {
  id: number;
  date: string;
  name: string;
  phone: string;
  shift: string;
  count: number;
}