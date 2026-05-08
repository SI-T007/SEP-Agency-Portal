import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ListingService } from '../../../services/listing.service';
import { AuthService } from '../../../services/auth.service';
import { ImageSliderComponent } from '../image-slider/image-slider.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-my-listings',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, RouterLink, ImageSliderComponent],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>My Listings</h1>
          <button [routerLink]="getCreateListingRoute()" class="btn-primary">
            <i class="bi bi-plus-circle"></i>
            Post New Listing
          </button>
        </div>

        <div class="listings-grid" *ngIf="listings.length > 0; else noListings">
          <div class="listing-card" *ngFor="let listing of listings">
            <div class="listing-image">
              <app-image-slider [images]="listing.images || []"></app-image-slider>
              <span class="status-badge" [class]="'status-' + listing.status">{{ getStatusLabel(listing.status) }}</span>
            </div>
            <div class="listing-content">
              <h3>{{ listing.title }}</h3>
              <p class="price">\${{ listing.price | number }}</p>
              <p class="location">
                <i class="bi bi-geo-alt"></i>
                {{ listing.city?.name }}, {{ listing.country?.name }}
              </p>
              <div class="listing-stats">
                <span><i class="bi bi-eye"></i> {{ listing.views || 0 }} views</span>
                <span><i class="bi bi-envelope"></i> {{ listing.inquiries || 0 }} inquiries</span>
              </div>
              <div class="listing-actions">
                <button class="btn-edit" (click)="editListing(listing.id)">
                  <i class="bi bi-pencil"></i> Edit
                </button>
                <button class="btn-delete" (click)="deleteListing(listing.id)">
                  <i class="bi bi-trash"></i> Delete
                </button>
              </div>
            </div>
          </div>
        </div>

        <ng-template #noListings>
          <div class="empty-state">
            <i class="bi bi-house-door"></i>
            <h3>No listings yet</h3>
            <p>Start by posting your first property</p>
            <button routerLink="/create-listing" class="btn-primary">Post New Listing</button>
          </div>
        </ng-template>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container {
      max-width: 1400px;
      padding: 2rem;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .page-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #1a202c;
    }

    .btn-primary {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: transform 0.3s ease;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
    }

    .listings-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .listing-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .listing-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .listing-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .listing-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .status-badge {
      position: absolute;
      top: 1rem;
      right: 1rem;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
      color: white;
    }

    .status-0 {
      background: #f59e0b;
    }

    .status-1 {
      background: #10b981;
    }

    .status-2 {
      background: #6b7280;
    }

    .listing-content {
      padding: 1.5rem;
    }

    .listing-content h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a202c;
      margin-bottom: 0.5rem;
    }

    .price {
      font-size: 1.5rem;
      font-weight: 700;
      color: #667eea;
      margin-bottom: 0.5rem;
    }

    .location {
      color: #718096;
      margin-bottom: 1rem;
    }

    .listing-stats {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #e2e8f0;
      font-size: 0.875rem;
      color: #718096;
    }

    .listing-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-edit, .btn-delete {
      flex: 1;
      padding: 0.5rem;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
    }

    .btn-edit {
      background: #e0e7ff;
      color: #667eea;
    }

    .btn-edit:hover {
      background: #c7d2fe;
    }

    .btn-delete {
      background: #fee2e2;
      color: #ef4444;
    }

    .btn-delete:hover {
      background: #fecaca;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: white;
      border-radius: 12px;
    }

    .empty-state i {
      font-size: 4rem;
      color: #cbd5e0;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      font-size: 1.5rem;
      color: #1a202c;
      margin-bottom: 0.5rem;
    }

    .empty-state p {
      color: #718096;
      margin-bottom: 1.5rem;
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .listings-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MyListingsComponent implements OnInit {
  menuItems: MenuItem[] = [];
  listings: any[] = [];
  userRole: string | null = null;

  constructor(
    private listingService: ListingService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.userRole = this.authService.getRole();
    this.setMenuItems();
    this.loadListings();
  }

  setMenuItems() {
    const baseRoute = this.userRole === 'Agent' ? '/agent' : '/seller';
    this.menuItems = [
      { icon: 'bi-speedometer2', label: 'Dashboard', route: `${baseRoute}/dashboard` },
      { icon: 'bi-house-door', label: 'My Listings', route: `${baseRoute}/listings` },
      { icon: 'bi-envelope', label: 'Inquiries', route: `${baseRoute}/inquiries` },
      { icon: 'bi-credit-card', label: 'Subscription', route: `${baseRoute}/subscription` },
      { icon: 'bi-search', label: 'Browse', route: '/' },
      { icon: 'bi-person', label: 'Profile', route: `${baseRoute}/profile` }
    ];
  }

  getCreateListingRoute() {
    return this.userRole === 'Agent' ? '/agent/create-listing' : '/seller/create-listing';
  }

  loadListings() {
    this.listingService.getMyListings().subscribe({
      next: (data) => {
        this.listings = data;
      },
      error: (err) => console.error(err)
    });
  }

  getStatusLabel(status: any): string {
    if (status === 0 || status === 'Pending') return 'Pending';
    if (status === 1 || status === 'Approved') return 'Approved';
    if (status === 2 || status === 'Expired') return 'Expired';
    return 'Unknown';
  }

  editListing(id: number) {
    const baseRoute = this.userRole === 'Agent' ? '/agent' : '/seller';
    this.router.navigate([`${baseRoute}/edit-listing`, id]);
  }

  deleteListing(id: number) {
    Swal.fire({
      title: 'Delete Listing?',
      text: "Are you sure you want to permanently delete this listing?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listingService.deleteListing(id).subscribe({
          next: () => {
            this.listings = this.listings.filter(l => l.id !== id);
            Swal.fire('Deleted!', 'Listing deleted successfully', 'success');
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Error', 'Failed to delete listing', 'error');
          }
        });
      }
    });
  }
}
