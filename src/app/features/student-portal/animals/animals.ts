import { Component, AfterViewInit, ViewChild, inject } from '@angular/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Filters } from '../../../shared/components/filters/filters';
import { Details } from '../../../shared/components/details/details';
import { CommonModule } from '@angular/common';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError } from 'rxjs';
import { ApiService } from '../../../core/api/api.service';
import { FormsModule } from '@angular/forms';
import { InitialsPipe } from '../../../core/pipes/initials.pipe';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-animals',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatPaginator, MatTableModule, Filters,
    CommonModule, Details, FormsModule, InitialsPipe, RouterModule
  ],
  providers: [provideNativeDateAdapter()],

  templateUrl: './animals.html',
  styleUrl: './animals.scss',
})
export class Animals implements AfterViewInit {
  displayedColumns: string[] = ['id', 'date', 'species', 'slaughterer', 'halal', 'parameter', 'health', 'status', 'recordings'];
  ELEMENT_DATA: PeriodicElement[] = [];
  parameterColors: Record<string, string> = {
    'knife_sharpness': '#FBE7E9',
    'Qibla': '#EDE7FB',
    'takbeer': '#D4F8D3',
    'Healthy': '#FFF0BB',
    'orientation': '#bbffbb',
  };
  dataSource = new MatTableDataSource<PeriodicElement>(this.ELEMENT_DATA);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  showFilters: boolean = false;
  showDetails: boolean = false;
  snackBar = inject(MatSnackBar);
  maxDate: Date = new Date();
  startDate: Date | null = null;
  endDate: Date | null = null;
  detailItem: any;

  constructor(
    private apiService: ApiService,
  ) { }

  ngOnInit() {
    this.getAnimals();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  onReset() {
    this.startDate = null;
    this.endDate = null;
    this.getAnimals();
  }

  getAnimals() {
    // this.isLoading = true;
    this.ELEMENT_DATA = [];
    this.dataSource.data = [];
    let url = API_ENDPOINTS.animals.recent;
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
          this.ELEMENT_DATA = res;
          this.snackBar.open("Data fetch successfully", '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.dataSource.data = res;
          // this.isLoading = false;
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
      if (this.endDate && (this.startDate <= this.endDate)) {
        const selectedEnd = new Date(this.endDate);
        if (selectedEnd.getTime() >= this.maxDate.getTime()) {
          this.endDate = new Date(this.maxDate);
          alert("Future dates are not allowed");
        }
        this.getAnimals();
      }
    }
  }

  openDetailPanel(element: any) {
    this.showDetails = true;
    this.detailItem = element;
  }

  hideRightPanels() {
    this.showDetails = false;
    this.showFilters = false;
    this.detailItem = null;
  }

  encodeMyUrl(url: string) {
    localStorage.setItem('videoUrl', url);
  }
}

export interface PeriodicElement {
  id: number;
  date: string;
  species: string;
  slaughterer: string;
  halal: string;
  parameter: string[];
  recordings: '';
}