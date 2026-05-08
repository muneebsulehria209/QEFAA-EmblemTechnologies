import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { FilterField } from '../../../core/models/filter-config.model';
import { MatInputModule } from '@angular/material/input';
import { API_ENDPOINTS } from '../../../core/api/endpoints';
import { catchError, debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { ApiService } from '../../../core/api/api.service';

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatSelectModule, FormsModule, MatInputModule],
  templateUrl: './filters.html',
  styleUrl: './filters.scss',
})

export class Filters implements OnChanges {
  @Input() componentName!: string;
  @Input() config: FilterField[] = [];
  @Input() filters: any = {};
  @Input() filterArrays: any = {};
  @Output() filtersChange = new EventEmitter<any>();
  private searchSubject = new Subject<string>();

  constructor(
    private apiService: ApiService,
    private cdr: ChangeDetectorRef,
  ) {
    this.searchSubject.pipe(
      debounceTime(1000),
      distinctUntilChanged()
    ).subscribe((val) => {
      this.onValueChange('searchText', val);
    });
  }

  ngOnInit() {

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['filterArrays'] && this.filterArrays) {
      this.assignOptionsToConfig();
    }
    if (changes['componentName']) {
      this.componentName = changes['componentName'].currentValue;
      if (this.componentName === 'admin-student') {
        this.getBoards();
        this.getLevels();
      }
      if (this.componentName === 'admin-ai') {
        this.getBoards();
        this.getLevels();
        this.getSubjects();
      }
      if (this.componentName === 'mock-exam' || this.componentName === 'ai-practice') {
        this.getSubjects();
      }
      if (this.componentName === 'student-resources') {
        this.getBoards();
      }
    }
  }

  assignOptionsToConfig() {
    if (!this.config || !this.filterArrays) return;

    this.config.forEach(field => {
      if (field.key === 'board_id' && this.filterArrays.boards) {
        field.options = this.filterArrays.boards;
      }
      else if (field.key === 'level_id' && this.filterArrays.levels) {
        field.options = this.filterArrays.levels;
      }
      else if (field.key === 'subject_id' && this.filterArrays.subjects) {
        field.options = this.filterArrays.subjects;
      }
    });
    this.cdr.detectChanges();
  }

  getBoards() {
    let field: any = this.config.find(c => c.key === 'board_id');
    var url: any = null;
    if (this.componentName === 'admin-student' || this.componentName === 'admin-ai') {
      url = API_ENDPOINTS.boards.getAll;
    } else {
      url = API_ENDPOINTS.public.getBoards;
    }
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          if (field) {
            field.options = [];
          }
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          if (field) {
            field.options = res?.data?.boards;
          }
          this.cdr.detectChanges();
        }
      );
  }

  getLevels() {
    let field: any = this.config.find(c => c.key === 'level_id');
    var url: any = null;
    if (this.componentName === 'admin-student' || this.componentName === 'admin-ai') {
      url = API_ENDPOINTS.levels.getAll;
    } else {
      const link = API_ENDPOINTS.public.getLevels;
      url = `${link}?board_id=${this.filters.board_id}`;
    }
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          if (field) {
            field.options = [];
          }
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          if (field) {
            field.options = res?.data?.levels;
          }
          this.cdr.detectChanges();
        }
      );
  }

  getSubjects() {
    let field: any = this.config.find(c => c.key === 'subject_id');
    let subjects: any = [];
    var url: any = null;
    if (this.componentName === 'mock-exam' || this.componentName === 'admin-ai' || this.componentName === 'ai-practice') {
      url = API_ENDPOINTS.subjects.getAll;
    } else if (this.componentName === 'student-resources') {
      url = `${API_ENDPOINTS.public.getSubjects}?level_id=${this.filters.level_id}`;
    }
    this.apiService
      .get(url)
      .pipe(
        catchError((err) => {
          if (field) {
            field.options = [];
          }
          return [];
        })
      )
      .subscribe(
        (res: any) => {
          if (field) {
            field.options = res?.data?.subjects;
          }
          this.cdr.detectChanges();
        }
      );
  }


  trackByOption(index: number, opt: any): any {
    return opt?.id ?? opt?.value ?? opt?.text ?? opt;
  }

  onValueChange(key: string, value: any) {
    this.filters[key] = value;
    // if (this.componentName === 'admin-resources' && (key === 'board_id')) {
    //   this.filters['level_id'] = null;
    //   this.filters['subject_id'] = null;
    // }
    // if (this.componentName === 'admin-resources' && (key === 'level_id')) {
    //   this.filters['subject_id'] = null;
    // }
    if (this.componentName === 'student-resources' && (key === 'board_id')) {
      this.getLevels();
      this.filters['level_id'] = null;
      this.filters['subject_id'] = null;
    }
    if (this.componentName === 'student-resources' && (key === 'level_id')) {
      this.getSubjects();
      this.filters['subject_id'] = null;
    }
    this.filters = { ...this.filters };
    this.filtersChange.emit(this.filters);
  }

  onApply() {
    this.filtersChange.emit(this.filters);
  }

  onSearch(event: any) {
    const val = event.target.value;
    this.searchSubject.next(val);
  }

  isEmpty() {
    return !Object.values(this.filters).some(v => v !== null && v !== '');
  }

  get activeBadges() {
    return this.config
      .filter(f => {
        const val = this.filters[f.key];
        return val !== null && val !== undefined && val !== '';
      })
      .map(f => ({
        key: f.key,
        label: f.label.replace('All ', ''),
        displayValue: f.type === 'select'
          ? f.options?.find(o => o[f.bindValue || 'id'] === this.filters[f.key])?.[f.bindLabel || 'text']
          : this.filters[f.key]
      }));
  }

  clearOne(key: string) {
    this.filters[key] = null;
    // if (this.componentName === 'admin-resources' && (key === 'board_id')) {
    //   this.filters['level_id'] = null;
    //   this.filters['subject_id'] = null;
    // }
    // if (this.componentName === 'admin-resources' && (key === 'level_id')) {
    //   this.filters['subject_id'] = null;
    // }
    if (this.componentName === 'student-resources' && (key === 'board_id')) {
      this.filters['level_id'] = null;
      this.filters['subject_id'] = null;
    }
    if (this.componentName === 'student-resources' && (key === 'level_id')) {
      this.filters['subject_id'] = null;
    }
    this.onApply();
  }

  resetAll() {
    Object.keys(this.filters).forEach(k => this.filters[k] = null);
    this.onApply();
  }
}