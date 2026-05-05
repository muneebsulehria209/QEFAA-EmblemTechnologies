import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PdfViewerModule } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [MatButtonModule, PdfViewerModule, MatIconModule],
  templateUrl: './pdf-viewer.html',
  styleUrl: './pdf-viewer.scss',
})

export class PdfViewer implements OnChanges {
  @Input() pdfUrl: string = '';
  @Output() onClose = new EventEmitter<void>();
  constructor() { }
  ngOnChanges(changes: SimpleChanges): void {

  }

  goBack(): void {
    this.pdfUrl = '';
    this.onClose.emit();
  }
}
