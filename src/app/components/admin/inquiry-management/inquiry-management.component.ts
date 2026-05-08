import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-inquiry-management',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Inquiry Management</h1>
          <p>All inquiries from potential buyers/renters</p>
        </div>

        <div class="inquiries-list">
          <div class="inquiry-card" *ngFor="let inquiry of inquiries">
            <div class="inquiry-header">
              <div>
                <h3>{{ inquiry.name }}</h3>
                <span class="email">{{ inquiry.email }}</span>
              </div>
              <span class="date">{{ inquiry.createdAt | date:'short' }}</span>
            </div>
            <div class="inquiry-property">
              <i class="bi bi-house-door"></i>
              <span>{{ inquiry.listingTitle }}</span>
              <span class="owner">by {{ inquiry.ownerName }}</span>
            </div>
            <div class="inquiry-message">
              <p>{{ inquiry.message }}</p>
            </div>
            <div class="inquiry-actions">
              <button class="btn-delete" (click)="deleteInquiry(inquiry.id)">
                <i class="bi bi-trash"></i> Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { max-width: 1200px; padding: 2rem; }
    .page-header { margin-bottom: 2rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem; }
    .page-header p { color: #718096; }
    .inquiries-list { display: flex; flex-direction: column; gap: 1rem; }
    .inquiry-card { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
    .inquiry-header { display: flex; justify-content: space-between; margin-bottom: 1rem; }
    .inquiry-header h3 { font-size: 1.125rem; font-weight: 600; margin-bottom: 0.25rem; }
    .email { color: #667eea; font-size: 0.875rem; }
    .date { color: #718096; font-size: 0.875rem; }
    .inquiry-property { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem; background: #f7fafc; border-radius: 8px; margin-bottom: 1rem; }
    .owner { color: #718096; font-size: 0.875rem; margin-left: auto; }
    .inquiry-message { padding: 1rem 0; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; margin-bottom: 1rem; }
    .inquiry-message p { color: #2d3748; line-height: 1.6; }
    .btn-delete { padding: 0.5rem 1rem; background: #fee2e2; color: #ef4444; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; }
  `]
})
export class InquiryManagementComponent implements OnInit {
  menuItems: MenuItem[] = [
    { icon: 'bi-speedometer2', label: 'Dashboard', route: '/admin/dashboard' },
    { icon: 'bi-people', label: 'Users', route: '/admin/users' },
    { icon: 'bi-house-door', label: 'Listings', route: '/admin/listings' },
    { icon: 'bi-tags', label: 'Categories', route: '/admin/categories' },
    { icon: 'bi-geo-alt', label: 'Locations', route: '/admin/locations' },
    { icon: 'bi-credit-card', label: 'Subscriptions', route: '/admin/subscriptions' },
    { icon: 'bi-envelope', label: 'Inquiries', route: '/admin/inquiries' },
    { icon: 'bi-chat-dots', label: 'Contact Msgs', route: '/admin/contact-submissions' },
    { icon: 'bi-file-earmark-bar-graph', label: 'Reports', route: '/admin/reports' },
    { icon: 'bi-gear', label: 'Settings', route: '/admin/settings' }
  ];

  inquiries: any[] = [];

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadInquiries();
  }

  loadInquiries() {
    this.api.get<any[]>('inquiries').subscribe({
      next: (data) => this.inquiries = data,
      error: (err) => {
        console.error('Failed to load inquiries', err);
        this.inquiries = [
          { id: 1, name: 'John Smith', email: 'john@example.com', listingTitle: 'Modern Family Home', ownerName: 'John Agent', message: 'Hi, I\'m interested in viewing this property.', createdAt: new Date() }
        ];
      }
    });
  }

  deleteInquiry(id: number) {
    if (confirm('Delete this inquiry?')) {
      this.api.delete(`inquiries/${id}`).subscribe({
        next: () => {
          this.inquiries = this.inquiries.filter(i => i.id !== id);
          alert('Inquiry deleted');
        },
        error: (err) => alert('Failed to delete')
      });
    }
  }
}
