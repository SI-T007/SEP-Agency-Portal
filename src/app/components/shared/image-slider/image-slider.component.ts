import { Component, Input, OnInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-image-slider',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="slider-container" (mouseenter)="stopAutoPlay()" (mouseleave)="startAutoPlay()">
      <div class="slides" [style.transform]="'translateX(' + (-currentIndex * 100) + '%)'">
        <ng-container *ngIf="images && images.length > 0; else noImages">
          <div class="slide" *ngFor="let img of images">
            <img [src]="img.imageUrl || img.ImageUrl || 'https://placehold.co/600x400?text=Image+Load+Error'" 
                 alt="Property Image" 
                 loading="lazy"
                 (error)="onImgError($event)">
          </div>
        </ng-container>
        <ng-template #noImages>
          <div class="slide">
            <img src="https://placehold.co/600x400?text=Premium+Listing" alt="No Image">
          </div>
        </ng-template>
      </div>

      <!-- Controls only show if more than 1 image -->
      <ng-container *ngIf="images && images.length > 1">
        <button class="control-btn prev" (click)="prev($event)" aria-label="Previous">
          <i class="bi bi-chevron-left"></i>
        </button>
        <button class="control-btn next" (click)="next($event)" aria-label="Next">
          <i class="bi bi-chevron-right"></i>
        </button>
        <div class="indicators">
          <span *ngFor="let img of images; let i = index" 
                [class.active]="i === currentIndex"
                (click)="goTo(i, $event)"></span>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      min-height: inherit;
    }
    .slider-container {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #f8fafc;
      border-radius: inherit;
    }
    .slides {
      display: flex;
      height: 100%;
      width: 100%;
      transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .slide {
      min-width: 100%;
      width: 100%;
      height: 100%;
      flex-shrink: 0;
    }
    .slide img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .control-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      background: rgba(255, 255, 255, 0.95);
      border: none;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #667eea;
      font-size: 1.2rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 10;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      opacity: 0;
    }
    .slider-container:hover .control-btn { opacity: 1; }
    .control-btn:hover { background: #667eea; color: white; transform: translateY(-50%) scale(1.1); }
    .prev { left: 15px; }
    .next { right: 15px; }
    
    .indicators {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 6px;
      z-index: 10;
      opacity: 0;
      transition: opacity 0.3s;
      padding: 6px 10px;
      background: rgba(0,0,0,0.2);
      border-radius: 20px;
      backdrop-filter: blur(4px);
    }
    .slider-container:hover .indicators { opacity: 1; }
    .indicators span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      transition: all 0.3s;
    }
    .indicators span.active {
      background: white;
      width: 16px;
      border-radius: 3px;
    }
  `]
})
export class ImageSliderComponent implements OnInit, OnDestroy, OnChanges {
  @Input() images: any[] = [];
  currentIndex = 0;
  private intervalId: any;

  ngOnInit() {
    this.startAutoPlay();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['images']) {
      this.currentIndex = 0;
      this.startAutoPlay();
    }
  }

  ngOnDestroy() {
    this.stopAutoPlay();
  }

  startAutoPlay() {
    this.stopAutoPlay();
    if (this.images && this.images.length > 1) {
      this.intervalId = setInterval(() => {
        this.nextAuto();
      }, 5000);
    }
  }

  stopAutoPlay() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  next(event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.nextAuto();
  }

  private nextAuto() {
    if (!this.images || this.images.length <= 1) return;
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
  }

  prev(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    if (!this.images || this.images.length <= 1) return;
    this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
  }

  goTo(index: number, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.currentIndex = index;
  }

  onImgError(event: any) {
    event.target.src = 'https://placehold.co/600x400?text=Premium+Listing';
  }
}
