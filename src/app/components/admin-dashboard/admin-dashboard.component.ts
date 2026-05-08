import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardLayoutComponent, MenuItem } from '../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../services/api.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, RouterLink],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="dashboard-content">
        <div class="page-header d-flex justify-content-between align-items-center">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage your realtors portal</p>
          </div>
          <button class="btn btn-warning rounded-pill shadow-sm" (click)="checkExpirations()">
             <i class="bi bi-calendar-x me-2"></i> Run Expiration Check
          </button>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon users">
              <i class="bi bi-people"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalUsers }}</h3>
              <p>Users ({{ stats.totalAgents }} Agt / {{ stats.totalSellers }} Sel)</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon listings">
              <i class="bi bi-house"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalListings }}</h3>
              <p>{{ stats.approvedListings }} Approved / {{ stats.pendingApprovals }} Pending</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon revenue">
              <i class="bi bi-cash-coin"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalRevenue | currency:currencySymbol:'symbol':'1.0-0' }}</h3>
              <p>Total Revenue (Today: {{ stats.todayRevenue | currency:currencySymbol:'symbol':'1.0-0' }})</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon pending">
              <i class="bi bi-envelope-paper"></i>
            </div>
            <div class="stat-info">
              <h3>{{ stats.totalInquiries }}</h3>
              <p>Total Inquiries Received</p>
            </div>
          </div>
        </div>

        <div class="content-grid mt-4">
          <div class="card shadow-sm border-0">
            <div class="d-flex justify-content-between align-items-center mb-4">
               <div>
                  <h3 class="mb-0">Recent Users</h3>
                  <p class="text-muted small mb-0">Latest registered members</p>
               </div>
               <button class="btn btn-sm btn-outline-primary" routerLink="/admin/users">View All</button>
            </div>
            <div class="table-responsive">
               <table class="table table-hover align-middle">
                  <thead class="table-light">
                     <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Joined</th>
                     </tr>
                  </thead>
                   <tbody>
                      <tr *ngFor="let user of recentUsers">
                         <td>
                            <div class="fw-bold">{{ user.fullName }}</div>
                            <div class="small text-muted">{{ user.email }}</div>
                         </td>
                         <td>
                            <span class="badge" [ngClass]="getUserRoleClass(user.role)">
                               {{ getUserRoleLabel(user.role) }}
                            </span>
                         </td>
                         <td class="small">{{ user.createdAt | date:'shortDate' }}</td>
                      </tr>
                   </tbody>
               </table>
            </div>
          </div>

          <div class="card shadow-sm border-0">
            <div class="d-flex justify-content-between align-items-center mb-4">
               <div>
                  <h3 class="mb-0">Pending Listings</h3>
                  <p class="text-muted small mb-0">Awaiting moderator review</p>
               </div>
               <button class="btn btn-sm btn-outline-primary" routerLink="/admin/listings">Manage</button>
            </div>
             <div class="table-responsive">
               <table class="table table-hover align-middle">
                  <thead class="table-light">
                     <tr>
                        <th>Property</th>
                        <th>Price</th>
                        <th>Action</th>
                     </tr>
                  </thead>
                  <tbody>
                     <tr *ngFor="let list of pendingListings">
                        <td>
                           <div class="fw-bold text-truncate" style="max-width: 150px;">{{ list.title }}</div>
                           <div class="small text-muted">{{ list.cityName }}</div>
                        </td>
                        <td class="fw-bold">{{ list.price | currency:currencySymbol:'symbol':'1.0-0' }}</td>
                        <td>
                           <button class="btn btn-sm btn-primary rounded-pill px-3" routerLink="/admin/listings">Review</button>
                        </td>
                     </tr>
                     <tr *ngIf="!pendingListings.length">
                        <td colspan="3" class="text-center py-4 text-muted">No pending approvals</td>
                     </tr>
                  </tbody>
               </table>
            </div>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .dashboard-content {
      max-width: 1400px;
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
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      color: white;
    }

    .stat-icon.users {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .stat-icon.listings {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    .stat-icon.pending {
      background: linear-gradient(135deg, #ffa751 0%, #ffe259 100%);
    }

    .stat-icon.revenue {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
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

    .content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }

    .card h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a202c;
      margin-bottom: 0.5rem;
    }

    .text-muted {
      color: #718096;
      font-size: 0.875rem;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .content-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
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

  stats: any = {
    totalUsers: 0,
    totalAgents: 0,
    totalSellers: 0,
    totalListings: 0,
    pendingApprovals: 0,
    approvedListings: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    totalInquiries: 0
  };

  recentUsers: any[] = [];
  pendingListings: any[] = [];
  currencySymbol = '$';

  constructor(
    private api: ApiService,
    private settingsService: SettingsService
  ) { }

  ngOnInit() {
    this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.api.get<any>('users/stats').subscribe({
      next: (data) => {
        this.stats = {
          totalUsers: data.totalUsers,
          totalAgents: data.totalAgents,
          totalSellers: data.totalSellers,
          totalListings: data.totalListings,
          pendingApprovals: data.pendingListingsCount,
          approvedListings: data.approvedListings,
          totalRevenue: data.totalRevenue || 0,
          todayRevenue: data.todayRevenue || 0,
          totalInquiries: data.totalInquiriesCount
        };
        this.recentUsers = data.recentUsers || [];
        this.pendingListings = data.pendingListings || [];
      },
      error: (err) => {
        console.error('Failed to load admin dashboard stats', err);
      }
    });
  }

  checkExpirations() {
    if (confirm('Verify and expire outdated listings?')) {
      this.api.post<any>('listings/check-expirations', {}).subscribe({
        next: (res) => {
          alert(`Successfully processed. ${res.count} listings marked as Expired.`);
          this.loadDashboardData();
        },
        error: (err) => alert('Failed to check expirations')
      });
    }
  }

  getUserRoleLabel(role: any): string {
    if (role === 0 || role === 'Admin') return 'Admin';
    if (role === 1 || role === 'Agent') return 'Agent';
    return 'Seller';
  }

  getUserRoleClass(role: any): string {
    if (role === 0 || role === 'Admin') return 'bg-danger';
    if (role === 1 || role === 'Agent') return 'bg-info';
    return 'bg-success';
  }
}
