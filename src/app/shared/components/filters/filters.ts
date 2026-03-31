import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-filters',
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './filters.html',
  styleUrl: './filters.scss',
})
export class Filters {
    @Input() screenArray: any = [];
    @Input() filters: any = {};
    @Input() tile_filter: any = '';
    @Output() apply = new EventEmitter<any>();
    @Output() close = new EventEmitter<void>();

    filterForm!: FormGroup;
    groups: any = [];
    constructor(private fb: FormBuilder) {
        this.filterForm = this.fb.group({
            screen_name: [null],
            group: [null],
            last_update: [null],
            screen_status: [''],
            campaign_status: [''],
            promo_running: [''],
            screen_type: [''],
            touch: [''],
            location: [''],
            build_type: [''],
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['screenArray']) {
            this.groups = this.screenArray
                .filter((s: { screen_group: any; }) => s.screen_group) // ✅ remove null/undefined
                .map((s: { screen_group: any; }) => s.screen_group)
                .filter((g: { id: any; }, i: any, arr: any[]) =>
                    arr.findIndex(x => x.id === g.id) === i
                );
        }
        if (changes['filters']) {
            const values = changes['filters'].currentValue || {};
            const lastUpdateRange: Date[] = Array.isArray(values.last_update)
                ? values.last_update
                    .filter((d: any) => d !== null)
                    .map((d: any) => new Date(d))
                : [];
            this.filterForm.patchValue(values);
            this.filterForm.get('last_update')?.setValue(lastUpdateRange);
        }
    }

    setToggle(control: string, value: string) {
        this.filterForm.get(control)?.setValue(value);
    }

    applyFilters() {
        const dateRange = this.filterForm.get('last_update')?.value;
        let formattedRange = null;
        if (Array.isArray(dateRange)) {
            const [start, end] = dateRange;
            formattedRange = [
                start instanceof Date ? start.toISOString() : null,
                end instanceof Date ? end.toISOString() : null
            ];
        }
        this.filterForm.get('last_update')?.setValue(formattedRange);
        this.apply.emit(this.filterForm.value);
    }


    resetFilters() {
        this.filterForm.reset({
            screen_status: '',
            campaign_status: '',
            promo_running: '',
            screen_type: '',
            touch: '',
            location: '',
            build_type: '',
        });
    }
}
