import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ListingService } from '../../../services/listing.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-listing-management',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="header-section">
          <div class="header-info">
            <h1>Listing Management</h1>
            <p>Review, approve, and manage all property listings on the portal.</p>
          </div>
          <div class="stats-mini">
            <div class="stat-box">
              <span class="label">Total Listings</span>
              <span class="value">{{ listings.length }}</span>
            </div>
            <div class="stat-box ms-3">
              <span class="label">Pending Review</span>
              <span class="value" [class.highlight]="getPendingCount() > 0">{{ getPendingCount() }}</span>
            </div>
          </div>
        </div>

        <div class="content-card">
          <div class="toolbar">
            <div class="tabs-premium">
              <button [class.active]="activeTab === 'pending'" (click)="activeTab = 'pending'">
                <i class="bi bi-clock-history"></i> Pending
              </button>
              <button [class.active]="activeTab === 'approved'" (click)="activeTab = 'approved'">
                <i class="bi bi-check-all"></i> Approved
              </button>
              <button [class.active]="activeTab === 'disabled'" (click)="activeTab = 'disabled'">
                <i class="bi bi-eye-slash"></i> Disabled
              </button>
              <button [class.active]="activeTab === 'rejected'" (click)="activeTab = 'rejected'">
                <i class="bi bi-x-circle"></i> Rejected
              </button>
              <button [class.active]="activeTab === 'all'" (click)="activeTab = 'all'">
                <i class="bi bi-grid-3x3-gap"></i> All
              </button>
            </div>
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input type="text" placeholder="Search by title or user..." [(ngModel)]="searchTerm">
            </div>
          </div>

          <div class="listings-table-container">
            <table class="premium-table">
              <thead>
                <tr>
                  <th>Property Details</th>
                  <th>Price & Type</th>
                  <th>Submitted By</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let listing of getFilteredListings()" class="listing-row">
                  <td>
                    <div class="property-cell">
                      <div class="image-wrapper">
                        <img [src]="listing.images?.[0]?.imageUrl || 'https://placehold.co/150x100?text=No+Image'" alt="Property">
                        <span class="type-tag" [class]="getListingTypeClass(listing.type)">{{ getListingTypeLabel(listing.type) }}</span>
                      </div>
                      <div class="meta">
                        <span class="title">{{ listing.title }}</span>
                        <span class="location"><i class="bi bi-geo-alt"></i> {{ listing.city?.name }}, {{ listing.country?.name }}</span>
                        <span class="id">ID: #{{ listing.id }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="price-cell">
                      <span class="price">\${{ listing.price | number }}</span>
                      <span class="category">{{ listing.category?.name }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="user-cell">
                      <span class="user-name">{{ listing.user?.fullName }}</span>
                      <span class="user-email">{{ listing.user?.email }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="status-badge" [class]="'status-' + getStatusClass(listing.status)">
                      {{ getStatusLabel(listing.status) }}
                    </span>
                  </td>
                  <td class="text-right">
                    <div class="action-buttons">
                      <!-- Pending Status Actions -->
                      <ng-container *ngIf="isStatus(listing.status, 0, 'Pending')">
                        <button class="btn-icon approve" (click)="updateStatus(listing.id, 1)" title="Approve Listing">
                          <i class="bi bi-check-lg"></i>
                        </button>
                        <button class="btn-icon reject" (click)="updateStatus(listing.id, 3)" title="Reject Listing">
                          <i class="bi bi-x-lg"></i>
                        </button>
                      </ng-container>

                      <!-- Approved Status Actions -->
                      <ng-container *ngIf="isStatus(listing.status, 1, 'Approved')">
                        <button class="btn-icon disable" (click)="updateStatus(listing.id, 4)" title="Disable Listing">
                          <i class="bi bi-eye-slash-fill"></i>
                        </button>
                      </ng-container>

                      <!-- Disabled Status Actions -->
                      <ng-container *ngIf="isStatus(listing.status, 4, 'Disabled')">
                        <button class="btn-icon approve" (click)="updateStatus(listing.id, 1)" title="Approve/Enable">
                          <i class="bi bi-check-lg"></i>
                        </button>
                        <button class="btn-icon reject" (click)="updateStatus(listing.id, 3)" title="Reject Listing">
                          <i class="bi bi-x-lg"></i>
                        </button>
                      </ng-container>

                      <!-- Rejected Status Actions -->
                      <ng-container *ngIf="isStatus(listing.status, 3, 'Rejected')">
                        <button class="btn-icon approve" (click)="updateStatus(listing.id, 1)" title="Approve Listing">
                          <i class="bi bi-check-lg"></i>
                        </button>
                      </ng-container>

                      <button class="btn-icon delete" (click)="deleteListing(listing.id)" title="Delete Permanently">
                        <i class="bi bi-trash3"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="getFilteredListings().length === 0">
                  <td colspan="5" class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <p>No listings found matching your criteria.</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { padding: 2.5rem; background: #f8fafc; min-height: 100vh; }
    
    .header-section { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2.5rem; }
    .header-info h1 { font-size: 2.25rem; font-weight: 800; color: #1e293b; margin-bottom: 0.5rem; letter-spacing: -0.025em; }
    .header-info p { color: #64748b; font-size: 1.1rem; }

    .stats-mini .stat-box { background: white; padding: 1rem 2rem; border-radius: 16px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; align-items: center; }
    .stat-box .label { font-size: 0.75rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
    .stat-box .value { font-size: 1.5rem; font-weight: 800; color: #1e293b; }
    .stat-box .value.highlight { color: #ef4444; }

    .content-card { background: white; border-radius: 20px; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05); overflow: hidden; border: 1px solid #f1f5f9; }
    
    .toolbar { padding: 1.5rem; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; background: #fff; gap: 2rem; }
    
    .tabs-premium { display: flex; gap: 0.5rem; background: #f1f5f9; padding: 0.4rem; border-radius: 12px; }
    .tabs-premium button { padding: 0.6rem 1.25rem; border: none; background: transparent; color: #64748b; font-weight: 600; font-size: 0.9rem; cursor: pointer; border-radius: 10px; transition: all 0.2s; display: flex; align-items: center; gap: 0.5rem; }
    .tabs-premium button i { font-size: 1.1rem; }
    .tabs-premium button.active { background: white; color: #6366f1; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
    
    .search-box { position: relative; flex: 1; max-width: 350px; }
    .search-box i { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #94a3b8; }
    .search-box input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.5rem; border: 1px solid #e2e8f0; border-radius: 12px; font-size: 0.95rem; outline: none; transition: border-color 0.2s; }
    .search-box input:focus { border-color: #6366f1; }

    .premium-table { width: 100%; border-collapse: collapse; }
    .premium-table th { background: #f8fafc; padding: 1.25rem 1.5rem; text-align: left; font-size: 0.8rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #f1f5f9; }
    .premium-table td { padding: 1.25rem 1.5rem; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    
    .property-cell { display: flex; gap: 1.25rem; align-items: center; }
    .image-wrapper { position: relative; width: 100px; height: 70px; flex-shrink: 0; }
    .image-wrapper img { width: 100%; height: 100%; object-fit: cover; border-radius: 10px; border: 1px solid #e2e8f0; }
    .type-tag { position: absolute; bottom: -5px; right: -5px; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .type-tag.sell { background: #fee2e2; color: #991b1b; }
    .type-tag.buy { background: #e0e7ff; color: #3730a3; }
    .type-tag.rent { background: #dcfce7; color: #15803d; }
    
    .meta { display: flex; flex-direction: column; }
    .meta .title { font-weight: 700; color: #1e293b; line-height: 1.2; margin-bottom: 0.25rem; }
    .meta .location { font-size: 0.85rem; color: #64748b; display: flex; align-items: center; gap: 0.25rem; }
    .meta .id { font-size: 0.75rem; color: #94a3b8; font-family: monospace; margin-top: 0.25rem; }
    
    .price-cell { display: flex; flex-direction: column; }
    .price-cell .price { font-size: 1.1rem; font-weight: 800; color: #6366f1; }
    .price-cell .category { font-size: 0.8rem; color: #94a3b8; font-weight: 500; }

    .user-cell { display: flex; flex-direction: column; }
    .user-name { font-weight: 600; color: #334155; font-size: 0.9rem; }
    .user-email { font-size: 0.8rem; color: #64748b; }
    
    .status-badge { padding: 0.4rem 0.875rem; border-radius: 8px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.025em; display: inline-block; }
    .status-pending { background: #fef3c7; color: #92400e; }
    .status-approved { background: #dcfce7; color: #15803d; }
    .status-expired { background: #f1f5f9; color: #475569; }
    .status-rejected { background: #fee2e2; color: #991b1b; }
    .status-disabled { background: #f1f5f9; color: #94a3b8; border: 1px dashed #cbd5e1; }

    .action-buttons { display: flex; justify-content: flex-end; gap: 0.5rem; }
    .btn-icon { width: 34px; height: 34px; border-radius: 10px; border: none; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; cursor: pointer; transition: all 0.2s; background: #f1f5f9; color: #64748b; }
    .btn-icon.approve { color: #10b981; }
    .btn-icon.approve:hover { background: #10b981; color: white; }
    .btn-icon.reject { color: #f59e0b; }
    .btn-icon.reject:hover { background: #f59e0b; color: white; }
    .btn-icon.disable { color: #94a3b8; }
    .btn-icon.disable:hover { background: #64748b; color: white; }
    .btn-icon.enable { color: #6366f1; }
    .btn-icon.enable:hover { background: #6366f1; color: white; }
    .btn-icon.delete { color: #ef4444; }
    .btn-icon.delete:hover { background: #ef4444; color: white; }
    
    .empty-state { text-align: center; padding: 5rem 2rem; color: #94a3b8; }
    .empty-state i { font-size: 3.5rem; margin-bottom: 1rem; display: block; }
    .empty-state p { font-size: 1.1rem; font-weight: 500; }

    .text-right { text-align: right; }

    @media (max-width: 992px) {
      .toolbar { flex-direction: column; align-items: stretch; gap: 1rem; }
      .search-box { max-width: none; }
    }
  `]
})
export class ListingManagementComponent implements OnInit {
  menuItems: MenuItem[] = [
    { icon: 'bi-speedometer2', label: 'Dashboard', route: '/admin/dashboard' },
    { icon: 'bi-people', label: 'Users', route: '/admin/users' },
    { icon: 'bi-house-door', label: 'Listings', route: '/admin/listings' },
    { icon: 'bi-tags', label: 'Categories', route: '/admin/categories' },
    { icon: 'bi-geo-alt', label: 'Locations', route: '/admin/locations' },
    { icon: 'bi-credit-card', label: 'Subscriptions', route: '/admin/subscriptions' },
    { icon: 'bi-chat-left-text', label: 'Inbox', route: '/admin/messages' },
    { icon: 'bi-file-earmark-bar-graph', label: 'Reports', route: '/admin/reports' },
    { icon: 'bi-gear', label: 'Settings', route: '/admin/settings' }
  ];

  listings: any[] = [];
  activeTab = 'pending';
  searchTerm = '';

  constructor(private listingService: ListingService) { }

  ngOnInit() {
    this.loadListings();
  }

  loadListings() {
    this.listingService.getAdminListings().subscribe({
      next: (data) => this.listings = data,
      error: (err) => console.error('Failed to load listings', err)
    });
  }

  normalizeStatus(status: any): string {
    if (status === null || status === undefined) return 'Unknown';
    const s = status.toString().toLowerCase();
    if (s === '0' || s === 'pending') return 'Pending';
    if (s === '1' || s === 'approved') return 'Approved';
    if (s === '2' || s === 'expired') return 'Expired';
    if (s === '3' || s === 'rejected') return 'Rejected';
    if (s === '4' || s === 'disabled') return 'Disabled';
    return status.toString();
  }

  getFilteredListings() {
    let filtered = this.listings;

    // Tab Filter
    if (this.activeTab !== 'all') {
      const target = this.activeTab.toLowerCase();
      filtered = filtered.filter(l => this.normalizeStatus(l.status).toLowerCase() === target);
    }

    // Search Filter
    if (this.searchTerm) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(l =>
        l.title?.toLowerCase().includes(search) ||
        l.user?.fullName?.toLowerCase().includes(search) ||
        l.id?.toString().includes(search)
      );
    }

    return filtered;
  }

  getPendingCount() {
    return this.listings.filter(l => this.normalizeStatus(l.status) === 'Pending').length;
  }

  getStatusLabel(status: any): string {
    return this.normalizeStatus(status);
  }

  getStatusClass(status: any): string {
    return this.getStatusLabel(status).toLowerCase();
  }

  isStatus(status: any, num: number, label: string): boolean {
    const normalized = this.normalizeStatus(status).toLowerCase();
    return normalized === label.toLowerCase() || normalized === this.normalizeStatus(num).toLowerCase();
  }

  getListingTypeLabel(type: any): string {
    if (typeof type === 'string') return type;
    return ['Buy', 'Sell', 'Rent'][type] || 'Unknown';
  }

  getListingTypeClass(type: any): string {
    return this.getListingTypeLabel(type).toLowerCase();
  }

  updateStatus(id: number, status: number) {
    const actionLabel = status === 1 ? 'Approve/Enable' :
      status === 3 ? 'Reject' :
        status === 4 ? 'Disable' : 'Update';

    const confirmRequired = status === 3 || status === 4;
    const confirmMessage = status === 3 ? 'Are you sure you want to REJECT this listing?' : 'Are you sure you want to DISABLE this listing? It will not show on Home page.';
    
    if (confirmRequired) {
      Swal.fire({
        title: 'Confirm Action',
        text: confirmMessage,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: status === 3 ? '#ef4444' : '#64748b'
      }).then((result) => {
        if (result.isConfirmed) this.executeStatusUpdate(id, status, actionLabel);
      });
    } else {
      this.executeStatusUpdate(id, status, actionLabel);
    }
  }

  private executeStatusUpdate(id: number, status: number, actionLabel: string) {
    this.listingService.updateListingStatus(id, status).subscribe({
      next: () => {
        const listing = this.listings.find(l => l.id === id);
        if (listing) {
          listing.status = status;
          this.listings = [...this.listings];
        }
        Swal.fire({ icon: 'success', title: 'Success', text: `Listing ${actionLabel}d successfully.`, timer: 1500, showConfirmButton: false });
      },
      error: (err) => Swal.fire('Error', `Failed to ${actionLabel.toLowerCase()} listing`, 'error')
    });
  }

  deleteListing(id: number) {
    Swal.fire({
      title: 'Delete Listing?',
      text: "Permanently delete this listing? This cannot be undone.",
      icon: 'error',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.listingService.deleteListing(id).subscribe({
          next: () => {
            this.listings = this.listings.filter(l => l.id !== id);
            Swal.fire('Deleted!', 'Listing has been deleted.', 'success');
          },
          error: (err) => Swal.fire('Error', 'Failed to delete listing', 'error')
        });
      }
    });
  }
}

