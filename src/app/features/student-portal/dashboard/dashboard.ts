import { Component, AfterViewInit, ViewChild, ElementRef, inject, ChangeDetectorRef } from '@angular/core';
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
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend,
  BarElement,
  BarController
} from 'chart.js';
import { ApiService } from '../../../core/api/api.service';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { catchError } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

Chart.register(
  LineController,
  LineElement,
  BarController,
  BarElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend
);
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatPaginator, MatTableModule, Filters,
    CommonModule, Details, MatProgressSpinnerModule, FormsModule, RouterModule
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements AfterViewInit {
  @ViewChild('slaughtererChart') createSlaughtererChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('animalChart') createAnimalChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('deviceChart') createDeviceChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('doughnutChart') createDoughnutChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('carbonDioxideChart') createCarbonDioxideChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('temperatureChart') createTemperatureChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('humidityChart') createHumidityChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('slaughtererPerformanceChart') slaughtererPerformanceChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('successRateChart') successRateChartRef!: ElementRef<HTMLCanvasElement>;
  chart!: Chart;
  displayedColumns: string[] = ['date', 'id', 'slaughter_man', 'animal', 'halal', 'parameters', 'recordings'];
  ELEMENT_DATA: PeriodicElement[] = [];
  parameterColors: Record<string, string> = {
    'knife_sharpness': '#FBE7E9',
    'Qibla': '#EDE7FB',
    'takbeer': '#D4F8D3',
    'Healthy': '#FFF0BB',
    'orientation': '#bbffbb',
  };
  speciesColors: Record<string, string> = {
    'camel': '#59BAB0',
    'cow': '#215B55',
    'goat': '#FFCC91',
    'sheep': '#5E81F4',
  };
  // ['#59BAB0', '#215B55', '#FFCC91']
  dataSource = new MatTableDataSource<PeriodicElement>(this.ELEMENT_DATA);
  isLoading = false;
  snackBar = inject(MatSnackBar);
  graphStats: any = null;
  carbonDioxideStats: any = {
    labels: [],
    data: []
  };
  temperatureStats: any = {
    labels: [],
    data: []
  };
  humidityStats: any = {
    labels: [],
    data: []
  };
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  showFilters: boolean = false;
  showDetails: boolean = false;
  detailItem: any;
  maxDate: Date = new Date();
  startDate: Date | null = null;
  endDate: Date | null = null;
  chartStartDate: Date | null = null;
  chartEndDate: Date | null = null;
  alerts: any = [];
  speciesArray: any = [];
  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit() {
    // this.getRecentActivities();
    // this.getGraphStats();
    // this.getCarbonDioxideStats();
    // this.getTemperatureStats();
    // this.getHumidityStats();
  }

  onReset() {
    this.startDate = null;
    this.endDate = null;
    // this.getRecentActivities();
  }

  onChartReset() {
    this.chartStartDate = null;
    this.chartEndDate = null;
    // this.getGraphStats();
    // this.getCarbonDioxideStats();
    // this.getTemperatureStats();
    // this.getHumidityStats();
  }

  // getRecentActivities() {
  //   // this.isLoading = true;
  //   this.ELEMENT_DATA = [];
  //   this.dataSource.data = [];
  //   let url = API_ENDPOINTS.dashboard.recentActivities;
  //   if (this.startDate) {
  //     const year = this.startDate.getFullYear();
  //     const month = String(this.startDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.startDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}from_date=${formattedDate}`;
  //   }
  //   if (this.endDate) {
  //     const year = this.endDate.getFullYear();
  //     const month = String(this.endDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.endDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}to_date=${formattedDate}`;
  //   }
  //   this.apiService
  //     .get(url)
  //     .pipe(
  //       catchError((err) => {
  //         this.snackBar.open(err.error.message || 'Something went wrong!', '', {
  //           duration: 3000,
  //           panelClass: ['error-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.dataSource.data = [];
  //         this.ELEMENT_DATA = [];
  //         // this.isLoading = false;
  //         return [];
  //       })
  //     )
  //     .subscribe(
  //       (res: any) => {
  //         this.ELEMENT_DATA = res.data;
  //         this.snackBar.open(res.message, '', {
  //           duration: 3000,
  //           panelClass: ['success-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.dataSource.data = res.data;
  //         // this.isLoading = false;
  //       }
  //     );
  // }

  // getGraphStats() {
  //   this.graphStats = null;
  //   this.alerts = [];
  //   let url = API_ENDPOINTS.dashboard.graphStats;
  //   if (this.chartStartDate) {
  //     const year = this.chartStartDate.getFullYear();
  //     const month = String(this.chartStartDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartStartDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}from_date=${formattedDate}`;
  //   }
  //   if (this.chartEndDate) {
  //     const year = this.chartEndDate.getFullYear();
  //     const month = String(this.chartEndDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartEndDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}to_date=${formattedDate}`;
  //   }
  //   this.isLoading = true;
  //   this.apiService
  //     .get(url)
  //     .pipe(
  //       catchError((err) => {
  //         this.snackBar.open(err.error.message || 'Something went wrong!', '', {
  //           duration: 3000,
  //           panelClass: ['error-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         this.graphStats = null;
  //         this.alerts = [];
  //         return [];
  //       })
  //     )
  //     .subscribe(
  //       (res: any) => {
  //         this.graphStats = res.data;
  //         this.alerts = res.data.latest_alerts;
  //         this.snackBar.open(res.message, '', {
  //           duration: 3000,
  //           panelClass: ['success-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         setTimeout(() => { this.createSlaughtererChart() }, 100);
  //         // setTimeout(() => { this.createDeviceChart() }, 100);
  //         setTimeout(() => { this.createAnimalChart() }, 100);
  //         setTimeout(() => { this.createSlaughtererPerformanceChart() }, 100);
  //         setTimeout(() => { this.createDoughnutChart() }, 100);
  //         setTimeout(() => { this.createSuccessRateChart() }, 100);
  //         this.cdr.detectChanges();
  //       }
  //     );
  // }

  // getTemperatureStats() {
  //   this.temperatureStats = {
  //     labels: [],
  //     data: []
  //   };
  //   this.isLoading = true;
  //   let url = API_ENDPOINTS.dashboard.temperature;
  //   if (this.chartStartDate) {
  //     const year = this.chartStartDate.getFullYear();
  //     const month = String(this.chartStartDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartStartDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}from_date=${formattedDate}`;
  //   }
  //   if (this.chartEndDate) {
  //     const year = this.chartEndDate.getFullYear();
  //     const month = String(this.chartEndDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartEndDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}to_date=${formattedDate}`;
  //   }
  //   this.apiService
  //     .get(url)
  //     .pipe(
  //       catchError((err) => {
  //         this.snackBar.open(err.error.message || 'Something went wrong!', '', {
  //           duration: 3000,
  //           panelClass: ['error-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         this.temperatureStats = {
  //           labels: [],
  //           data: []
  //         };
  //         return [];
  //       })
  //     )
  //     .subscribe(
  //       (res: any) => {
  //         let responseArray = res.data;
  //         responseArray.forEach((item: any) => {
  //           // Format time (optional)
  //           const time = new Date(item.recorded_at).toLocaleTimeString([], {
  //             hour: '2-digit',
  //             minute: '2-digit',
  //             hour12: true // remove this line if you want AM/PM
  //           });

  //           this.temperatureStats.labels.push(time);
  //           this.temperatureStats.data.push(item.numeric_value);
  //         });
  //         this.snackBar.open(res.message, '', {
  //           duration: 3000,
  //           panelClass: ['success-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         // this.temperatureStats.data.reverse();
  //         // this.temperatureStats.labels.reverse();
  //         setTimeout(() => { this.createTemperatureChart() }, 100);
  //         this.cdr.detectChanges();
  //       }
  //     );
  // }

  // getCarbonDioxideStats() {
  //   this.carbonDioxideStats = {
  //     labels: [],
  //     data: []
  //   };
  //   this.isLoading = true;
  //   let url = API_ENDPOINTS.dashboard.carbonDioxide;
  //   if (this.chartStartDate) {
  //     const year = this.chartStartDate.getFullYear();
  //     const month = String(this.chartStartDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartStartDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}from_date=${formattedDate}`;
  //   }
  //   if (this.chartEndDate) {
  //     const year = this.chartEndDate.getFullYear();
  //     const month = String(this.chartEndDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartEndDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}to_date=${formattedDate}`;
  //   }
  //   this.apiService
  //     .get(url)
  //     .pipe(
  //       catchError((err) => {
  //         this.snackBar.open(err.error.message || 'Something went wrong!', '', {
  //           duration: 3000,
  //           panelClass: ['error-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         this.carbonDioxideStats = {
  //           labels: [],
  //           data: []
  //         };
  //         return [];
  //       })
  //     )
  //     .subscribe(
  //       (res: any) => {
  //         let responseArray = res.data;
  //         responseArray.forEach((item: any) => {
  //           // Format time (optional)
  //           const time = new Date(item.recorded_at).toLocaleTimeString([], {
  //             hour: '2-digit',
  //             minute: '2-digit',
  //             hour12: true // remove this line if you want AM/PM
  //           });

  //           this.carbonDioxideStats.labels.push(time);
  //           this.carbonDioxideStats.data.push(item.numeric_value);
  //         });
  //         this.snackBar.open(res.message, '', {
  //           duration: 3000,
  //           panelClass: ['success-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         // this.carbonDioxideStats.data.reverse();
  //         // this.carbonDioxideStats.labels.reverse();
  //         setTimeout(() => { this.createCarbonDioxideChart() }, 100);
  //         this.cdr.detectChanges();
  //       }
  //     );
  // }

  // getHumidityStats() {
  //   this.humidityStats = {
  //     labels: [],
  //     data: []
  //   };
  //   this.isLoading = true;
  //   let url = API_ENDPOINTS.dashboard.humidity;
  //   if (this.chartStartDate) {
  //     const year = this.chartStartDate.getFullYear();
  //     const month = String(this.chartStartDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartStartDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}from_date=${formattedDate}`;
  //   }
  //   if (this.chartEndDate) {
  //     const year = this.chartEndDate.getFullYear();
  //     const month = String(this.chartEndDate.getMonth() + 1).padStart(2, '0');
  //     const day = String(this.chartEndDate.getDate()).padStart(2, '0');
  //     const formattedDate = `${year}-${month}-${day}`;
  //     const separator = url.includes('?') ? '&' : '?';
  //     url += `${separator}to_date=${formattedDate}`;
  //   }
  //   this.apiService
  //     .get(url)
  //     .pipe(
  //       catchError((err) => {
  //         this.snackBar.open(err.error.message || 'Something went wrong!', '', {
  //           duration: 3000,
  //           panelClass: ['error-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         this.humidityStats = {
  //           labels: [],
  //           data: []
  //         };
  //         return [];
  //       })
  //     )
  //     .subscribe(
  //       (res: any) => {
  //         let responseArray = res.data;
  //         responseArray.forEach((item: any) => {
  //           const time = new Date(item.recorded_at).toLocaleTimeString([], {
  //             hour: '2-digit',
  //             minute: '2-digit',
  //             hour12: true
  //           });

  //           this.humidityStats.labels.push(time);
  //           this.humidityStats.data.push(item.numeric_value);
  //         });
  //         this.snackBar.open(res.message, '', {
  //           duration: 3000,
  //           panelClass: ['success-snackbar'],
  //           horizontalPosition: 'right',
  //           verticalPosition: 'top'
  //         });
  //         this.isLoading = false;
  //         setTimeout(() => { this.createHumidityChart() }, 100);
  //         this.cdr.detectChanges();
  //       }
  //     );
  // }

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
  }

  encodeMyUrl(url: string) {
    localStorage.setItem('videoUrl', url);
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

  onChartDateChange() {
    if (this.chartStartDate && this.chartEndDate) {
      if (this.chartEndDate && this.chartStartDate <= this.chartEndDate) {
        const selectedEnd = new Date(this.chartEndDate);
        if (selectedEnd.getTime() > this.maxDate.getTime()) {
          this.chartEndDate = new Date(this.maxDate);
          alert("Future dates are not allowed");
        }
        // this.getGraphStats();
        // this.getCarbonDioxideStats();
        // this.getTemperatureStats();
        // this.getHumidityStats();
      }
    }
  }

  createSlaughtererChart() {
    const ctx = this.createSlaughtererChartRef.nativeElement.getContext('2d')!;
    const height = this.createSlaughtererChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(255, 218, 142, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.graphStats?.total_slaughterer[0]?.graph?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.graphStats?.total_slaughterer[0]?.graph?.data,
            borderColor: '#FFDA8E',
            tension: 0.4,
            pointRadius: 0
          },
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: false
          },
          y: {
            display: false
          }
        }
      }
    });
  }

  createAnimalChart() {
    const ctx = this.createAnimalChartRef.nativeElement.getContext('2d')!;
    const height = this.createAnimalChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(141, 169, 241, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.graphStats?.total_animals_sacrificed?.graph?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.graphStats?.total_animals_sacrificed?.graph?.data,
            borderColor: '#5470DE',
            tension: 0.4,
            pointRadius: 0
          },

        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: false
          },
          y: {
            display: false
          }
        }
      }
    });
  }

  createSuccessRateChart() {
    const ctx = this.successRateChartRef.nativeElement.getContext('2d')!;
    const height = this.successRateChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(141, 169, 241, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.graphStats?.slaughter_success_rate?.graph?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.graphStats?.slaughter_success_rate?.graph?.success,
            borderColor: '#5E81F4',
            tension: 0.4,
            pointRadius: 0
          },

        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: true
          },
          y: {
            display: false
          }
        }
      }
    });
  }

  createSlaughtererPerformanceChart() {
    if (this.graphStats?.total_slaughterer.length > 0) {
      const ctx = this.slaughtererPerformanceChartRef.nativeElement.getContext('2d')!;
      const height = this.slaughtererPerformanceChartRef.nativeElement.height;
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#58AA73');
      gradient.addColorStop(1, '#1F733B');
      const labels = this.graphStats?.total_slaughterer?.map((item: any) => item.value.name);
      const data = this.graphStats?.total_slaughterer?.map((item: any) => item.value.total_count);
      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: '',
              // fill: true,
              backgroundColor: gradient,
              data: data,
              borderColor: '#1F733B',
              // tension: 0.4,
              borderRadius: 50,
              barThickness: 20,     // Fixed width for the bars
              maxBarThickness: 30
            },

          ]
        },
        options: {
          responsive: true,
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
  }

  createDoughnutChart() {
    if (this.graphStats?.species_breakdown?.by_species.length > 0) {
      const ctx = this.createDoughnutChartRef.nativeElement.getContext('2d')!;
      const height = this.createDoughnutChartRef.nativeElement.height;
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#58AA73');
      gradient.addColorStop(1, '#1F733B');
      this.speciesArray = this.graphStats?.species_breakdown.by_species.map((item: any) => item.species);
      // this.speciesBreakdown = this.graphStats?.species_breakdown.by_species;
      const countArray = this.graphStats?.species_breakdown.by_species.map((item: any) => item.count);
      // this.totalAnimalCount = countArray.reduce((a: number, b: number) => a + b, 0);
      this.cdr.detectChanges();

      // Plugin to draw text in center of doughnut
      const totalCount = this.graphStats?.species_breakdown.total;
      const centerTextPlugin = {
        id: 'centerText',
        afterDatasetsDraw(chart: any) {
          const { ctx, chartArea: { left, top, width, height } } = chart;
          ctx.save();

          const centerX = left + width / 2;
          const centerY = top + height / 2;

          // Draw "Total animal count" text
          ctx.font = 'bold 14px Arial';
          ctx.fillStyle = '#333';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Total', centerX, centerY - 15);
          ctx.fillText('animal count', centerX, centerY + 5);

          // Draw the number
          ctx.font = 'bold 32px Arial';
          ctx.fillStyle = '#000';
          ctx.fillText(totalCount, centerX, centerY + 35);

          ctx.restore();
        }
      };

      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: this.speciesArray,
          datasets: [
            {
              label: '',
              // fill: true,
              backgroundColor: ['#59BAB0', '#215B55', '#FFCC91', '#5E81F4', '#5470DE'],
              data: countArray,
              // borderColor: '#5470DE',
              // tension: 0.4,
              hoverOffset: 4,
              weight: 5
              // borderRadius: 50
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
              display: false
            },
            y: {
              display: false
            }
          }
        },
        plugins: [centerTextPlugin] as any
      });
    }
  }

  createDeviceChart() {
    const ctx = this.createDeviceChartRef.nativeElement.getContext('2d')!;
    const height = this.createDeviceChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(71, 223, 207, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.graphStats?.total_devices_installed?.graph?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.graphStats?.total_devices_installed?.graph?.data,
            borderColor: '#07BEAA',
            tension: 0.4,
            pointRadius: 0
          },

        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: false
          },
          y: {
            display: false
          }
        }
      }
    });
  }

  createCarbonDioxideChart() {
    const ctx = this.createCarbonDioxideChartRef.nativeElement.getContext('2d')!;
    const height = this.createCarbonDioxideChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#9698D6');
    gradient.addColorStop(1, '#fff');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.carbonDioxideStats?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.carbonDioxideStats?.data,
            borderColor: '#9698D6',
            tension: 0.4,
            pointRadius: 0
          },

        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: true
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'ppm',
            },
          }
        }
      }
    });
  }

  createTemperatureChart() {
    const ctx = this.createTemperatureChartRef.nativeElement.getContext('2d')!;
    const height = this.createTemperatureChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#9698D6');
    gradient.addColorStop(1, '#FFFFFF');

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.temperatureStats?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.temperatureStats?.data,
            borderColor: '#9698D6',
            tension: 0.4,
            pointRadius: 0
          },

        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: true
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'Degree °C',
            },
          }
        }
      }
    });
  }

  createHumidityChart() {
    const ctx = this.createHumidityChartRef.nativeElement.getContext('2d')!;
    const height = this.createHumidityChartRef.nativeElement.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#9698D6');
    gradient.addColorStop(1, '#fff');

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.humidityStats?.labels,
        datasets: [
          {
            label: '',
            fill: true,
            backgroundColor: gradient,
            data: this.humidityStats?.data,
            borderColor: '#9698D6',
            tension: 0.4,
            pointRadius: 0
          },

        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: true,
          },
          y: {
            display: true,
            title: {
              display: true,
              text: 'Percentage %',
            },
          }
        }
      }
    });
  }
}
export interface PeriodicElement {
  id: string;
  position: number;
  slaughter_man: number;
  animal: string;
  parameter: string[];
}
