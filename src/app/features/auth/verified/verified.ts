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
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-verified',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, RouterModule,
    MatButtonModule, MatDatepickerModule, MatNativeDateModule, MatProgressSpinnerModule, MatIconModule],
  templateUrl: './verified.html',
  styleUrl: './verified.scss',
})
export class Verified implements OnInit {
  showLoader: boolean = false;
  hidePassword = true;

  constructor() { }

  ngOnInit() {
  }
}