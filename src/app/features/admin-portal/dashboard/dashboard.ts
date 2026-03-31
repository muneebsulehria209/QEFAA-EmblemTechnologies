import { Component, AfterViewInit, ViewChild, ElementRef, ChangeDetectorRef, inject } from '@angular/core';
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
import {
  Chart,
  LineController,
  LineElement,
  BarController,
  BarElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController
} from 'chart.js';
import { ApiService } from '../../../core/api/api.service';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { catchError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController,
  BarController,
  BarElement,
);
@Component({
  selector: 'app-amanah-dashboard',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule,
    // MatPaginator, 
    MatTableModule, Filters,
    CommonModule, Details, MatProgressSpinnerModule, FormsModule
  ],
  providers: [provideNativeDateAdapter()],

  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class AdminDashboard implements AfterViewInit {
  @ViewChild('resourcesChart') resourcesChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('downloadsChart') downloadsChartRef!: ElementRef<HTMLCanvasElement>;

  resourcesChart!: Chart;
  downloadsChart!: Chart;
  snackBar = inject(MatSnackBar);
  stats: any = null;

  isLoading = false;
  maxDate: Date = new Date();
  startDate: Date | null = null;
  endDate: Date | null = null;

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit() {
    this.getGraphStats();
  }

  ngAfterViewInit() {
  }

  getGraphStats() {
    this.stats = null;
    this.isLoading = true;
    this.apiService
      .get(API_ENDPOINTS.dashboard.stats)
      .pipe(
        catchError((err) => {
          this.snackBar.open(err.error.message || 'Something went wrong!', '', {
            duration: 3000,
            panelClass: ['error-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.isLoading = false;
          this.stats = null;
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          this.stats = res.data;
          this.snackBar.open(res.message, '', {
            duration: 3000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top'
          });
          this.isLoading = false;
          setTimeout(() => { this.createResourcesChart() }, 100);
          setTimeout(() => { this.createDownloadsChart() }, 100);
          this.cdr.detectChanges();
        }
      );
  }


  createResourcesChart() {
    const ctx = this.resourcesChartRef.nativeElement.getContext('2d')!;
    this.resourcesChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Upper Limit',
            fill: true,
            backgroundColor: 'transparent',
            data: [12, 19, 3, 5, 2, 3, 12, 19, 3, 5, 2, 3],
            borderColor: '#1D60E5',
            tension: 0.4,
            pointRadius: 0
          },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            display: true
          },
          y: {
            grid: {
              display: false,
            },
            display: true
          }
        }
      }
    });
  }

  createDownloadsChart() {
    const ctx = this.downloadsChartRef.nativeElement.getContext('2d')!;
    this.downloadsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: '',
            // fill: true,
            backgroundColor: '#1D60E5',
            data: [12, 19, 3, 5, 2, 3, 12, 19, 3, 5, 2, 3],
            borderColor: '#1D60E5',
            // tension: 0.4,
            borderRadius: 5,
            barThickness: 20,     // Fixed width for the bars
            maxBarThickness: 30
          },

        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            border: {
              display: false,
            },
            ticks: {
              display: true,
            }
          },
          y: {
            grid: {
              display: false,
            },
            border: {
              display: false,
            },
            ticks: {
              display: true,
            }
          }
        }
      }
    });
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
        // this.getRecentActivities();
      }
    }
  }

  onReset() {
    this.startDate = null;
    this.endDate = null;
    // this.getRecentActivities();
  }

}