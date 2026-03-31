import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
    selector: 'app-video-player',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './video-player.html',
    styleUrl: './video-player.scss',
})
export class VideoPlayer {
    videoUrl: SafeResourceUrl | null = null;

    constructor(
        private sanitizer: DomSanitizer,
        private location: Location
    ) {}

    ngOnInit(): void {
        const storedUrl = localStorage.getItem('videoUrl');
        if (storedUrl) {
            this.videoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(storedUrl);
        }
    }

    goBack() {
        this.location.back();
    }
}