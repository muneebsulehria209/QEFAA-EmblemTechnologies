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
import { ApiService } from '../../../core/api/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { FormsModule } from '@angular/forms';
import { AddNewDevice } from './add-new/add-new-device';

@Component({
  selector: 'app-devices',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatPaginator, MatTableModule, Filters,
    CommonModule, Details, FormsModule, AddNewDevice
  ],
  providers: [provideNativeDateAdapter()],

  templateUrl: './devices.html',
  styleUrl: './devices.scss',
})
export class Devices implements AfterViewInit {
  displayedColumns: string[] = ['id', 'date', 'device', 'type', 'component_type', 'status', 'action'];
  ELEMENT_DATA: PeriodicElement[] = [];
  dataSource = new MatTableDataSource<PeriodicElement>(this.ELEMENT_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  showFilters: boolean = false;
  showDetails: boolean = false;
  addNew: boolean = false;
  snackBar = inject(MatSnackBar);
  maxDate: Date = new Date();
  startDate: Date | null = null;
  endDate: Date | null = null;
  detailItem: any;
  detailType: any;
  deviceObj: any = null;
  componentObj: any = null;
  editObj: any = null;

  constructor(
    private apiService: ApiService,
  ) { }

  ngOnInit() {
    this.getDevices();
  }

  onReset() {
    this.startDate = null;
    this.endDate = null;
    this.getDevices();
  }

  getDevices() {
    // this.isLoading = true;
    this.ELEMENT_DATA = [];
    this.dataSource.data = [];
    let url = API_ENDPOINTS.devices.getAll;
    if (this.startDate) {
      const year = this.startDate.getFullYear();
      const month = String(this.startDate.getMonth() + 1).padStart(2, '0');
      const day = String(this.startDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      const separator = url.includes('?') ? '&' : '?';
      url += `${separator}start_date=${formattedDate}`;
    }
    if (this.endDate) {
      const year = this.endDate.getFullYear();
      const month = String(this.endDate.getMonth() + 1).padStart(2, '0');
      const day = String(this.endDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      const separator = url.includes('?') ? '&' : '?';
      url += `${separator}end_date=${formattedDate}`;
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
        this.getDevices();
      }
    }
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  openDetailPanel(element: any) {
    this.showDetails = true;
    this.detailItem = element;
    this.detailType = 'Device';
  }

  hideRightPanels() {
    this.showDetails = false;
    this.showFilters = false;
    this.addNew = false;
    this.detailItem = null;
    this.detailType = '';
    this.deviceObj = null;
    this.componentObj = null;
    this.editObj = null;
  }

  hideAddNewPanels() {
    this.addNew = false;
    this.deviceObj = null;
    this.componentObj = null;
    this.editObj = null;
    this.getDevices();
  }

  editComponent(device: any, component: any) {
    this.addNew = true;
    this.deviceObj = device;
    this.componentObj = component;
  }

  editRecord(element: any) {
    this.addNew = true;
    this.editObj = element;
  }

  deleteRecord(element: any) {
    this.apiService
      .delete(`${API_ENDPOINTS.devices.deleteDevice}/${element.id}`)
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
          this.getDevices();
        }
      );
  }
}

export interface PeriodicElement {
  id: number;
  date: string;
  device: number;
  type: string;
  status: string;
}
