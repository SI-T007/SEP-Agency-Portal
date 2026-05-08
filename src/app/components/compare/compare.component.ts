import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ComparisonService } from '../../services/comparison.service';
import { SettingsService } from '../../services/settings.service';
import { ImageSliderComponent } from '../shared/image-slider/image-slider.component';

@Component({
    selector: 'app-compare',
    standalone: true,
    imports: [CommonModule, RouterLink, ImageSliderComponent],
    template: `
    <div class="compare-page">
      <div class="compare-hero">
        <div class="container">
          <h1><i class="bi bi-arrow-left-right me-3"></i>Property Comparison</h1>
          <p class="subtitle">Compare up to 3 properties side by side</p>
        </div>
      </div>

      <div class="container py-5">

        <!-- Empty State -->
        <div class="empty-state" *ngIf="list.length === 0">
          <div class="empty-icon"><i class="bi bi-houses"></i></div>
          <h3>No Properties Selected</h3>
          <p>Browse listings and click the <strong><i class="bi bi-arrow-left-right"></i> Compare</strong> button on any property to add it here.</p>
          <a routerLink="/search" class="btn-browse">Browse Properties</a>
        </div>

        <!-- Comparison Table -->
        <div *ngIf="list.length > 0">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <p class="text-muted mb-0">{{ list.length }} of 3 properties selected</p>
            <div class="d-flex gap-2">
              <a routerLink="/search" class="btn btn-outline-primary rounded-pill px-4">
                <i class="bi bi-plus-circle me-2"></i>Add More
              </a>
              <button class="btn btn-outline-danger rounded-pill px-4" (click)="clearAll()">
                <i class="bi bi-trash me-2"></i>Clear All
              </button>
            </div>
          </div>

          <div class="compare-wrapper">
            <!-- Property Image Cards -->
            <div class="compare-grid">
              <!-- Label Column -->
              <div class="label-col">
                <div class="label-header">Property</div>
                <div class="label-row"><i class="bi bi-tag me-2"></i>Price</div>
                <div class="label-row"><i class="bi bi-house-door me-2"></i>Type</div>
                <div class="label-row"><i class="bi bi-grid me-2"></i>Category</div>
                <div class="label-row"><i class="bi bi-geo-alt me-2"></i>City</div>
                <div class="label-row"><i class="bi bi-map me-2"></i>Region</div>
                <div class="label-row"><i class="bi bi-calendar3 me-2"></i>Posted</div>
                <div class="label-row actions-row">Actions</div>
              </div>

              <!-- Property Columns -->
              <div class="property-col" *ngFor="let item of list">
                <!-- Image + Title -->
                <div class="prop-header">
                  <div class="prop-image">
                    <app-image-slider [images]="item.images || []"></app-image-slider>
                    <span class="type-badge-overlay"
                          [ngClass]="{'badge-buy': item.type === 0 || item.type === 'Buy', 'badge-sell': item.type === 1 || item.type === 'Sell', 'badge-rent': item.type === 2 || item.type === 'Rent'}">
                      {{ (item.type === 0 || item.type === 'Buy') ? 'FOR BUY' : ((item.type === 1 || item.type === 'Sell') ? 'FOR SELL' : 'FOR RENT') }}
                    </span>
                  </div>
                  <h5 class="prop-title">{{ item.title }}</h5>
                </div>

                <!-- Price -->
                <div class="data-row highlight">
                  <span class="price-text">{{ item.price | currency:currencySymbol:'symbol':'1.0-0' }}</span>
                </div>
                <!-- Type -->
                <div class="data-row">
                  {{ (item.type === 0 || item.type === 'Buy') ? 'For Buy' : ((item.type === 1 || item.type === 'Sell') ? 'For Sell' : 'For Rent') }}
                </div>
                <!-- Category -->
                <div class="data-row">{{ item.category?.name || 'N/A' }}</div>
                <!-- City -->
                <div class="data-row">{{ item.city?.name || 'N/A' }}</div>
                <!-- Region -->
                <div class="data-row">{{ item.region?.name || 'N/A' }}</div>
                <!-- Posted -->
                <div class="data-row">{{ item.createdAt | date:'MMM d, yyyy' }}</div>
                <!-- Actions -->
                <div class="data-row actions-row">
                  <a [routerLink]="['/listing', item.id]" class="btn btn-sm btn-outline-primary rounded-pill me-2">
                    <i class="bi bi-eye me-1"></i>View
                  </a>
                  <button class="btn btn-sm btn-outline-danger rounded-pill" (click)="remove(item.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
    styles: [`
    .compare-page {
      min-height: 100vh;
      background: #f8fafc;
    }

    .compare-hero {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 4rem 0 3rem;
    }

    .compare-hero h1 {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
    }

    .compare-hero .subtitle {
      opacity: 0.85;
      font-size: 1.1rem;
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      background: white;
      padding: 5rem 2rem;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
    }

    .empty-icon {
      font-size: 5rem;
      color: #c4b5fd;
      margin-bottom: 1.5rem;
    }

    .empty-state h3 {
      font-size: 1.8rem;
      font-weight: 700;
      color: #1a202c;
      margin-bottom: 1rem;
    }

    .empty-state p {
      color: #718096;
      font-size: 1.1rem;
      margin-bottom: 2rem;
    }

    .btn-browse {
      display: inline-block;
      padding: 0.75rem 2.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 50px;
      font-weight: 700;
      text-decoration: none;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .btn-browse:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102,126,234,0.4);
      color: white;
    }

    /* Comparison Grid */
    .compare-wrapper {
      background: white;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      overflow: auto;
    }

    .compare-grid {
      display: grid;
      grid-template-columns: 160px repeat(3, 1fr);
      min-width: 600px;
    }

    /* Label Column */
    .label-col {
      background: #f8fafc;
      border-right: 2px solid #e2e8f0;
    }

    .label-header {
      height: 280px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: #667eea;
      font-size: 1.1rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .label-row {
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #e2e8f0;
      font-weight: 600;
      color: #4a5568;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      min-height: 56px;
    }

    .label-row.actions-row {
      min-height: 72px;
    }

    /* Property Column */
    .property-col {
      border-right: 1px solid #e2e8f0;
    }

    .property-col:last-child {
      border-right: none;
    }

    .prop-header {
      border-bottom: 1px solid #e2e8f0;
    }

    .prop-image {
      position: relative;
      height: 200px;
    }

    .prop-title {
      padding: 0.75rem 1rem;
      font-weight: 700;
      font-size: 0.95rem;
      color: #1a202c;
      margin: 0;
      height: 80px;
      display: flex;
      align-items: center;
      overflow: hidden;
    }

    .type-badge-overlay {
      position: absolute;
      top: 10px;
      left: 10px;
      z-index: 2;
      padding: 4px 10px;
      border-radius: 50px;
      font-size: 0.7rem;
      font-weight: 700;
      color: white;
    }

    .badge-buy { background: #22c55e; }
    .badge-sell { background: #f59e0b; }
    .badge-rent { background: #06b6d4; }

    .data-row {
      padding: 1rem;
      border-bottom: 1px solid #e2e8f0;
      color: #4a5568;
      font-size: 0.9rem;
      min-height: 56px;
      display: flex;
      align-items: center;
    }

    .data-row.highlight {
      background: #faf5ff;
    }

    .data-row.actions-row {
      min-height: 72px;
    }

    .price-text {
      font-weight: 800;
      font-size: 1.1rem;
      color: #667eea;
    }

    @media (max-width: 768px) {
      .compare-grid {
        grid-template-columns: 120px repeat(3, 1fr);
      }

      .label-row, .data-row {
        padding: 0.75rem;
        font-size: 0.8rem;
      }
    }
  `]
})
export class CompareComponent implements OnInit {
    list: any[] = [];
    currencySymbol = '$';

    constructor(
        private comparisonService: ComparisonService,
        private settingsService: SettingsService,
        private router: Router
    ) { }

    ngOnInit() {
        this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
        this.comparisonService.list$.subscribe(list => this.list = list);
    }

    remove(id: number) {
        this.comparisonService.remove(id);
    }

    clearAll() {
        this.comparisonService.clear();
    }
}
