import { Component } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { CommonModule, Location } from '@angular/common';

@Component({
  selector: 'app-cameraView',
  standalone: true,
  imports: [CommonModule],
  providers: [provideNativeDateAdapter()],

  templateUrl: './cameraView.html',
  styleUrl: './cameraView.scss',
})
export class CameraView {
  constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }
}