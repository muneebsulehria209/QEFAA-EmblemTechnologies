import { Component } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-live-feed',
  standalone: true,
  imports: [CommonModule, RouterModule],
  providers: [provideNativeDateAdapter()],

  templateUrl: './live-feed.html',
  styleUrl: './live-feed.scss',
})
export class LiveFeed {
  cameraArray : any = [
    {id: 1, img: '../../../../assets/images/dashboard/image1.png'},
    {id: 5, img: '../../../../assets/images/dashboard/image5.png'},
    {id: 6, img: '../../../../assets/images/dashboard/image6.png'},
    {id: 7, img: '../../../../assets/images/dashboard/image7.png'},
    {id: 8, img: '../../../../assets/images/dashboard/image8.png'},
    {id: 9, img: '../../../../assets/images/dashboard/image9.png'},
    {id: 2, img: '../../../../assets/images/dashboard/image2.png'},
    {id: 3, img: '../../../../assets/images/dashboard/image3.png'},
    {id: 4, img: '../../../../assets/images/dashboard/image4.png'},
  ]

}