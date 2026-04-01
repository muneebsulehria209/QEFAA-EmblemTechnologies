import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-verification',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, 
    MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule, MatIconModule],
  templateUrl: './verification.html',
  styleUrl: './verification.scss',
})
export class Verification implements OnInit {
  showLoader: boolean = false;
  hidePassword = true;

  constructor() { }

  ngOnInit() {
  }
}