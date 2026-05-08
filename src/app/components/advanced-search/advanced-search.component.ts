import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ListingService } from '../../services/listing.service';
import { ApiService } from '../../services/api.service';
import { SettingsService } from '../../services/settings.service';
import { ImageSliderComponent } from '../shared/image-slider/image-slider.component';

@Component({
  selector: 'app-advanced-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ImageSliderComponent],
  template: `
    <div class="search-page">
      <div class="search-header">
        <div class="container">
          <h1>Advanced Property Search</h1>
          <p>Find exactly what you're looking for with our detailed filters.</p>
        </div>
      </div>

      <div class="container py-5">
        <div class="row g-4">
          <!-- Filters Sidebar -->
          <div class="col-lg-3">
            <div class="filter-card p-4 rounded-4 shadow-sm bg-white">
              <h3 class="mb-4 fw-bold">Filters</h3>
              
              <div class="mb-3">
                <label class="form-label">Search Keywords</label>
                <input type="text" class="form-control" [(ngModel)]="filters.search" (keyup.enter)="applyFilters()" placeholder="e.g. Modern Villa">
              </div>

              <div class="mb-3">
                <label class="form-label">Property Type</label>
                <select class="form-select" [(ngModel)]="filters.type">
                  <option [ngValue]="null">All Types</option>
                  <option [ngValue]="0">For Buy</option>
                  <option [ngValue]="1">For Sell</option>
                  <option [ngValue]="2">For Rent</option>
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label">Category</label>
                <select class="form-select" [(ngModel)]="filters.categoryId">
                  <option [ngValue]="null">All Categories</option>
                  <option *ngFor="let cat of categories" [ngValue]="cat.id">{{ cat.name }}</option>
                </select>
              </div>

              <div class="mb-4">
                <label class="form-label">Price Range</label>
                <div class="d-flex gap-2">
                  <input type="number" class="form-control" [(ngModel)]="filters.minPrice" placeholder="Min">
                  <input type="number" class="form-control" [(ngModel)]="filters.maxPrice" placeholder="Max">
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label">City</label>
                <input type="text" class="form-control" [(ngModel)]="filters.cityName" placeholder="Enter city name">
              </div>

              <button class="btn btn-primary w-100 py-2 fw-bold" (click)="applyFilters()">
                APPLY FILTERS
              </button>
              <button class="btn btn-link w-100 mt-2 text-muted text-decoration-none" (click)="resetFilters()">
                Reset All
              </button>
            </div>
          </div>

          <!-- Results Grid -->
          <div class="col-lg-9">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h2 class="h4 mb-0 fw-bold">{{ listings.length }} Properties Found</h2>
              <div class="d-flex gap-2">
                <span class="text-muted">Sorted by:</span>
                <span class="fw-bold">Newest First</span>
              </div>
            </div>

            <div class="row g-4" *ngIf="!isLoading; else loading">
              <div class="col-md-6" *ngFor="let item of listings">
                <div class="property-card h-100 border rounded-4 overflow-hidden shadow-sm bg-white">
                  <div class="position-relative" style="height: 200px;">
                    <span class="badge position-absolute top-0 end-0 m-3 z-1" 
                          [ngClass]="{'bg-success': item.type === 0, 'bg-warning': item.type === 1, 'bg-info': item.type === 2}">
                      {{ (item.type === 0 || item.type === 'Buy') ? 'FOR BUY' : ((item.type === 1 || item.type === 'Sell') ? 'FOR SELL' : 'FOR RENT') }}
                    </span>
                    <app-image-slider [images]="item.images || []"></app-image-slider>
                  </div>
                  <div class="p-4">
                    <div class="h3 text-primary fw-bold mb-1">{{ item.price | currency:currencySymbol:'symbol':'1.0-0' }}</div>
                    <h3 class="h5 fw-bold mb-2">{{ item.title }}</h3>
                    <p class="text-muted small mb-3"><i class="bi bi-geo-alt"></i> {{ item.city?.name }}, {{ item.country?.name }}</p>
                    <div class="d-flex justify-content-between align-items-center border-top pt-3 mt-3">
                       <span class="small text-muted"><i class="bi bi-tag"></i> {{ item.category?.name }}</span>
                       <a [routerLink]="['/listing', item.id]" class="btn btn-sm btn-link fw-bold text-primary text-decoration-none">DETAILS</a>
                    </div>
                  </div>
                </div>
              </div>

              <div *ngIf="listings.length === 0" class="col-12 text-center py-5">
                <div class="p-5">
                  <i class="bi bi-search fs-1 text-muted"></i>
                  <p class="mt-3 text-muted">No properties match your specific criteria. Try broader search terms.</p>
                </div>
              </div>
            </div>

            <ng-template #loading>
              <div class="text-center py-5">
                <div class="spinner-border text-primary" role="status"></div>
                <p class="mt-2 text-muted">Finding properties...</p>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 4rem 0;
      color: white;
    }
    .search-header h1 { font-weight: 800; font-size: 2.5rem; }
    .filter-card { border: 1px solid #edf2f7; position: sticky; top: 100px; }
    .form-label { font-weight: 600; color: #4a5568; font-size: 0.9rem; }
    .form-control, .form-select {
        border: 2px solid #edf2f7;
        padding: 0.6rem 1rem;
        border-radius: 10px;
    }
    .form-control:focus, .form-select:focus {
        border-color: #667eea;
        box-shadow: none;
    }
    .property-card { transition: transform 0.3s ease; }
    .property-card:hover { transform: translateY(-5px); }
  `]
})
export class AdvancedSearchComponent implements OnInit {
  listings: any[] = [];
  categories: any[] = [];
  isLoading = false;
  filters: any = {
    search: '',
    type: null,
    categoryId: null,
    minPrice: null,
    maxPrice: null,
    cityName: ''
  };

  currencySymbol = '$';

  constructor(
    private listingService: ListingService,
    private api: ApiService,
    private route: ActivatedRoute,
    private settingsService: SettingsService
  ) { }

  ngOnInit() {
    this.loadCategories();
    this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
    this.route.queryParams.subscribe(params => {
      if (params['search']) this.filters.search = params['search'];
      if (params['type']) this.filters.type = +params['type'];
      if (params['categoryId']) this.filters.categoryId = +params['categoryId'];
      this.applyFilters();
    });
  }

  loadCategories() {
    this.api.get<any[]>('categories').subscribe(data => this.categories = data);
  }

  applyFilters() {
    this.isLoading = true;
    this.listingService.getListings(this.filters).subscribe({
      next: (data) => {
        // Only show Approved listings (1 or 'Approved')
        this.listings = (data || []).filter(l => l.status === 1 || l.status === 'Approved');
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  resetFilters() {
    this.filters = {
      search: '',
      type: null,
      categoryId: null,
      minPrice: null,
      maxPrice: null,
      cityName: ''
    };
    this.applyFilters();
  }
}
