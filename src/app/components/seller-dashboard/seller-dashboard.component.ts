import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardLayoutComponent, MenuItem } from '../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, RouterLink],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="dashboard-content">
        <div class="page-header">
          <h1>Seller Dashboard</h1>
          <p>Manage your property listings</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-house-door"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.myListings }}</h3>
              <p>My Listings</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-eye"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalViews }}</h3>
              <p>Total Views</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <i class="bi bi-envelope"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.inquiries }}</h3>
              <p>Inquiries</p>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <button routerLink="/seller/create-listing" class="action-btn primary">
            <i class="bi bi-plus-circle"></i>
            Post New Listing
          </button>
          <button routerLink="/seller/subscription" class="action-btn">
            <i class="bi bi-star"></i>
            Upgrade Plan
          </button>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .dashboard-content {
      max-width: 1200px;
    }

    .page-header {
      margin-bottom: 2rem;
    }

    .page-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #1a202c;
      margin-bottom: 0.5rem;
    }

    .page-header p {
      color: #718096;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
    }

    .stat-info h3 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #1a202c;
      margin: 0;
    }

    .stat-info p {
      color: #718096;
      margin: 0;
      font-size: 0.875rem;
    }

    .quick-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .action-btn {
      padding: 1rem 1.5rem;
      border-radius: 12px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      background: white;
      color: #4a5568;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .action-btn.primary {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      color: white;
    }

    .action-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
  `]
})
export class SellerDashboardComponent implements OnInit {
  menuItems: MenuItem[] = [
    { icon: 'bi-speedometer2', label: 'Dashboard', route: '/seller/dashboard' },
    { icon: 'bi-house-door', label: 'My Listings', route: '/seller/listings' },
    { icon: 'bi-envelope', label: 'Inquiries', route: '/seller/inquiries' },
    { icon: 'bi-credit-card', label: 'Subscription', route: '/seller/subscription' },
    { icon: 'bi-search', label: 'Browse', route: '/' },
    { icon: 'bi-person', label: 'Profile', route: '/seller/profile' }
  ];

  stats = {
    myListings: 0,
    totalViews: 0,
    inquiries: 0
  };

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.api.get<any>('users/stats').subscribe({
      next: (data) => {
        this.stats = {
          myListings: data.myListingsCount,
          totalViews: data.totalViews || 0,
          inquiries: data.inquiriesCount
        };
      },
      error: (err) => {
        console.error('Failed to load seller dashboard stats', err);
      }
    });
  }
}
