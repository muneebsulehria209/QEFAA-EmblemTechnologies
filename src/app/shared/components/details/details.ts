import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InitialsPipe } from '../../../core/pipes/initials.pipe';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-details',
    imports: [FormsModule, CommonModule, ReactiveFormsModule, InitialsPipe],
    templateUrl: './details.html',
    styleUrl: './details.scss',
})
export class Details {
    @Input() detailItem: any;
    @Input() detailType: any;
    @Output() apply = new EventEmitter<any>();
    @Output() close = new EventEmitter<void>();

    parameterText: Record<string, string> = {
        'knife_sharpness': 'Knife Sharpness',
        'qibla': 'Qibla',
        'takbeer': 'Takbeer',
        'animal_health': 'Animal Health',
        'muslim_slaughterman': 'Muslim Slaughterman',
        'orientation': 'Orientation'
    };

    ngOnChanges(changes: SimpleChanges) {
        if (changes['detailItem']) {
            this.detailItem = changes['detailItem'].currentValue || null;
        }
        if (changes['detailType']) {
            this.detailType = changes['detailType'].currentValue || null;
        }
    }
}