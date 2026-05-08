import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-inquiries',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Inquiries</h1>
          <p>Messages from potential buyers/renters</p>
        </div>

        <div class="inquiries-list" *ngIf="inquiries.length > 0; else noInquiries">
          <div class="inquiry-card" *ngFor="let inquiry of inquiries" [class.unread]="!inquiry.isRead">
            <div class="inquiry-header">
              <div class="inquiry-info">
                <h3>{{ inquiry.name }}</h3>
                <span class="inquiry-email">{{ inquiry.email }}</span>
              </div>
              <span class="inquiry-date">{{ inquiry.createdAt | date:'short' }}</span>
            </div>
            <div class="inquiry-property">
              <i class="bi bi-house-door"></i>
              <span>{{ inquiry.listingTitle }}</span>
            </div>
            <div class="inquiry-message">
              <p>{{ inquiry.message }}</p>
            </div>
            <div class="inquiry-actions">
              <a [href]="'mailto:' + inquiry.email" class="btn-reply">
                <i class="bi bi-reply"></i>
                Reply via Email
              </a>
              <button class="btn-mark-read" (click)="markAsRead(inquiry.id)" *ngIf="!inquiry.isRead">
                <i class="bi bi-check"></i>
                Mark as Read
              </button>
            </div>
          </div>
        </div>

        <ng-template #noInquiries>
          <div class="empty-state">
            <i class="bi bi-envelope"></i>
            <h3>No inquiries yet</h3>
            <p>You'll see messages from interested buyers here</p>
          </div>
        </ng-template>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container {
      max-width: 1000px;
      padding: 2rem;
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

    .inquiries-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .inquiry-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      border-left: 4px solid transparent;
      transition: all 0.3s ease;
    }

    .inquiry-card.unread {
      border-left-color: #667eea;
      background: #f7fafc;
    }

    .inquiry-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .inquiry-info h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1a202c;
      margin-bottom: 0.25rem;
    }

    .inquiry-email {
      color: #667eea;
      font-size: 0.875rem;
    }

    .inquiry-date {
      color: #718096;
      font-size: 0.875rem;
    }

    .inquiry-property {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem;
      background: #f7fafc;
      border-radius: 8px;
      margin-bottom: 1rem;
      color: #4a5568;
      font-weight: 500;
    }

    .inquiry-message {
      padding: 1rem 0;
      border-top: 1px solid #e2e8f0;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 1rem;
    }

    .inquiry-message p {
      color: #2d3748;
      line-height: 1.6;
    }

    .inquiry-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-reply, .btn-mark-read {
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      text-decoration: none;
      border: none;
    }

    .btn-reply {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-reply:hover {
      transform: translateY(-2px);
    }

    .btn-mark-read {
      background: #e0e7ff;
      color: #667eea;
    }

    .btn-mark-read:hover {
      background: #c7d2fe;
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
    }
  `]
})
export class InquiriesComponent implements OnInit {
  menuItems: MenuItem[] = [];
  inquiries: any[] = [];
  userRole: string | null = null;

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.userRole = this.authService.getRole();
    this.setMenuItems();
    this.loadInquiries();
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

  loadInquiries() {
    this.api.get<any[]>('inquiries/my').subscribe({
      next: (data) => this.inquiries = data,
      error: (err) => console.error('Failed to load inquiries', err)
    });
  }

  markAsRead(id: number) {
    this.api.put(`inquiries/${id}/read`, {}).subscribe({
      next: () => {
        const inquiry = this.inquiries.find(i => i.id === id);
        if (inquiry) {
          inquiry.isRead = true;
        }
      },
      error: (err) => console.error('Failed to mark as read', err)
    });
  }
}
