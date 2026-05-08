import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-contact-submissions',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Contact Us Submissions</h1>
          <p>Messages from the contact form</p>
        </div>

        <div class="submissions-list">
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>

          <div *ngIf="!loading && submissions.length === 0" class="text-center py-5 text-muted">
            <i class="bi bi-inbox fs-1 d-block mb-3"></i>
            No submissions found.
          </div>

          <div *ngFor="let item of submissions" class="submission-card" [class.unread]="!item.isRead">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h3 class="mb-1">{{ item.name }}</h3>
                <div class="text-muted small">
                  <i class="bi bi-envelope me-1"></i> {{ item.email }}
                  <span class="mx-2">•</span>
                  <i class="bi bi-clock me-1"></i> {{ item.createdAt | date:'medium' }}
                </div>
              </div>
              <div class="actions">
                <button *ngIf="!item.isRead" class="btn btn-sm btn-outline-primary me-2" (click)="markAsRead(item.id)">
                  <i class="bi bi-check2"></i> Mark Read
                </button>
                <button class="btn btn-sm btn-outline-danger" (click)="deleteSubmission(item.id)">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
            <div class="message-content p-3 bg-light rounded-3">
              {{ item.message }}
            </div>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { max-width: 1000px; padding: 2rem; }
    .page-header { margin-bottom: 2rem; }
    .page-header h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; }
    .submission-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1rem;
      transition: all 0.2s;
    }
    .submission-card.unread {
      border-left: 4px solid #667eea;
      background: #f8fafc;
    }
    .message-content {
      white-space: pre-wrap;
      color: #4a5568;
    }
    .btn-sm { font-size: 0.8rem; }
  `]
})
export class ContactSubmissionsComponent implements OnInit {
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

  submissions: any[] = [];
  loading = true;

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadSubmissions();
  }

  loadSubmissions() {
    this.loading = true;
    this.api.get<any[]>('contact').subscribe({
      next: (data) => {
        this.submissions = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  markAsRead(id: number) {
    this.api.put(`contact/${id}/mark-read`, {}).subscribe({
      next: () => {
        const item = this.submissions.find(s => s.id === id);
        if (item) item.isRead = true;
      }
    });
  }

  deleteSubmission(id: number) {
    if (confirm('Delete this message?')) {
      this.api.delete(`contact/${id}`).subscribe({
        next: () => {
          this.submissions = this.submissions.filter(s => s.id !== id);
        }
      });
    }
  }
}
