import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-admin-messages',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="messages-container">
        <div class="page-header d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1>Communication Inbox</h1>
            <p>Manage all inquiries and contact form submissions</p>
          </div>
        </div>

        <!-- Tab Navigation -->
        <ul class="nav nav-pills mb-4 bg-white p-2 rounded-4 shadow-sm border">
          <li class="nav-item">
            <button class="nav-link px-4 py-2 rounded-pill" 
                    [class.active]="activeTab === 'inquiries'"
                    (click)="activeTab = 'inquiries'">
              <i class="bi bi-house-door me-2"></i> Property Inquiries
              <span class="badge bg-primary ms-2" *ngIf="inquiries.length > 0">{{ inquiries.length }}</span>
            </button>
          </li>
          <li class="nav-item ms-2">
            <button class="nav-link px-4 py-2 rounded-pill" 
                    [class.active]="activeTab === 'contact'"
                    (click)="activeTab = 'contact'">
              <i class="bi bi-chat-dots me-2"></i> General Messages
              <span class="badge bg-primary ms-2" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
            </button>
          </li>
          <li class="nav-item ms-2">
            <button class="nav-link px-4 py-2 rounded-pill" 
                    [class.active]="activeTab === 'reviews'"
                    (click)="activeTab = 'reviews'">
              <i class="bi bi-star me-2"></i> Property Reviews
              <span class="badge bg-primary ms-2" *ngIf="reviews.length > 0">{{ reviews.length }}</span>
            </button>
          </li>
        </ul>

        <!-- Property Inquiries Tab -->
        <div *ngIf="activeTab === 'inquiries'" class="tab-content animate-in">
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status"></div>
          </div>

          <div *ngIf="!loading && inquiries.length === 0" class="text-center py-5 text-muted card border-0 rounded-4 shadow-sm">
            <i class="bi bi-inbox display-4 mb-3 d-block"></i>
            No property inquiries found.
          </div>

          <div class="messages-list" *ngIf="!loading && inquiries.length > 0">
            <div class="message-card shadow-sm border-0 rounded-4 p-4 mb-3 bg-white" *ngFor="let inquiry of inquiries">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h3 class="h5 fw-bold mb-1">{{ inquiry.name }}</h3>
                  <div class="text-primary small fw-semibold">
                    <i class="bi bi-envelope me-1"></i> {{ inquiry.email }}
                    <span class="mx-2 text-muted">•</span>
                    <i class="bi bi-clock me-1"></i> {{ inquiry.createdAt | date:'medium' }}
                  </div>
                </div>
                <button class="btn btn-link text-danger p-0" (click)="deleteInquiry(inquiry.id)">
                  <i class="bi bi-trash fs-5"></i>
                </button>
              </div>
              <div class="property-tag p-2 px-3 bg-light rounded-pill d-inline-flex align-items-center mb-3">
                <i class="bi bi-building me-2 text-primary"></i>
                <span class="fw-bold small">{{ inquiry.listingTitle }}</span>
                <span class="text-muted small ms-2">by {{ inquiry.ownerName }}</span>
              </div>
              <div class="message-body p-3 bg-light rounded-3">
                {{ inquiry.message }}
              </div>
            </div>
          </div>
        </div>

        <!-- General Messages Tab -->
        <div *ngIf="activeTab === 'contact'" class="tab-content animate-in">
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status"></div>
          </div>

          <div *ngIf="!loading && submissions.length === 0" class="text-center py-5 text-muted card border-0 rounded-4 shadow-sm">
            <i class="bi bi-envelope display-4 mb-3 d-block"></i>
            No contact submissions found.
          </div>

          <div class="messages-list" *ngIf="!loading && submissions.length > 0">
            <div class="message-card shadow-sm border-0 rounded-4 p-4 mb-3 bg-white" 
                 [class.unread]="!item.isRead"
                 *ngFor="let item of submissions">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h3 class="h5 fw-bold mb-1 d-flex align-items-center">
                    {{ item.name }}
                    <span class="badge bg-warning text-dark ms-2" style="font-size: 0.6rem" *ngIf="!item.isRead">NEW</span>
                  </h3>
                  <div class="text-primary small fw-semibold">
                    <i class="bi bi-envelope me-1"></i> {{ item.email }}
                    <span class="mx-2 text-muted">•</span>
                    <i class="bi bi-clock me-1"></i> {{ item.createdAt | date:'medium' }}
                  </div>
                </div>
                <div class="d-flex gap-2">
                  <button *ngIf="!item.isRead" class="btn btn-sm btn-outline-success rounded-pill px-3" (click)="markAsRead(item.id)">
                    <i class="bi bi-check2 me-1"></i> Mark Read
                  </button>
                  <button class="btn btn-link text-danger p-0" (click)="deleteSubmission(item.id)">
                    <i class="bi bi-trash fs-5"></i>
                  </button>
                </div>
              </div>
              <div class="message-body p-3 bg-light rounded-3">
                {{ item.message }}
              </div>
            </div>
          </div>
        </div>

        <!-- Property Reviews Tab -->
        <div *ngIf="activeTab === 'reviews'" class="tab-content animate-in">
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status"></div>
          </div>

          <div *ngIf="!loading && reviews.length === 0" class="text-center py-5 text-muted card border-0 rounded-4 shadow-sm">
            <i class="bi bi-star display-4 mb-3 d-block"></i>
            No reviews found.
          </div>

          <div class="messages-list" *ngIf="!loading && reviews.length > 0">
            <div class="message-card shadow-sm border-0 rounded-4 p-4 mb-3 bg-white" *ngFor="let review of reviews">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h3 class="h5 fw-bold mb-1">{{ review.reviewerName }}</h3>
                  <div class="text-warning mb-2">
                    <i class="bi bi-star-fill" *ngFor="let s of [].constructor(review.rating)"></i>
                    <i class="bi bi-star text-muted" *ngFor="let s of [].constructor(5 - review.rating)"></i>
                  </div>
                  <div class="text-primary small fw-semibold">
                    <i class="bi bi-clock me-1"></i> {{ review.createdAt | date:'medium' }}
                  </div>
                </div>
                <button class="btn btn-link text-danger p-0" (click)="deleteReview(review.id)">
                  <i class="bi bi-trash fs-5"></i>
                </button>
              </div>
              <div class="property-tag p-2 px-3 bg-light rounded-pill d-inline-flex align-items-center mb-3">
                <i class="bi bi-building me-2 text-primary"></i>
                <span class="fw-bold small">{{ review.listingTitle }}</span>
              </div>
              <div class="message-body p-3 bg-light rounded-3" *ngIf="review.comment">
                {{ review.comment }}
              </div>
            </div>
          </div>
        </div>

      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .messages-container { max-width: 1100px; padding: 1rem; }
    .nav-pills .nav-link { color: #4a5568; font-weight: 600; transition: all 0.3s; }
    .nav-pills .nav-link.active { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
    .message-card { border-left: 4px solid transparent; transition: all 0.2s; }
    .message-card:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important; }
    .message-card.unread { border-left-color: #667eea; background: #ebf8ff !important; }
    .message-body { white-space: pre-wrap; color: #4a5568; line-height: 1.6; }
    .animate-in { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class MessagesComponent implements OnInit {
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

  activeTab: 'inquiries' | 'contact' | 'reviews' = 'inquiries';
  inquiries: any[] = [];
  submissions: any[] = [];
  reviews: any[] = [];
  loading = false;

  get unreadCount() {
    return this.submissions.filter(s => !s.isRead).length;
  }

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.loading = true;
    this.loadInquiries();
    this.loadSubmissions();
    this.loadReviews();
  }

  loadInquiries() {
    this.api.get<any[]>('inquiries').subscribe({
      next: (data) => {
        this.inquiries = data;
        if (this.activeTab === 'inquiries') this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  loadSubmissions() {
    this.api.get<any[]>('contact').subscribe({
      next: (data) => {
        this.submissions = data;
        if (this.activeTab === 'contact') this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  deleteInquiry(id: number) {
    if (confirm('Delete this inquiry?')) {
      this.api.delete(`inquiries/${id}`).subscribe({
        next: () => this.inquiries = this.inquiries.filter(i => i.id !== id),
        error: (err) => alert('Failed to delete')
      });
    }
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
        next: () => this.submissions = this.submissions.filter(s => s.id !== id)
      });
    }
  }

  loadReviews() {
    this.api.get<any[]>('reviews').subscribe({
      next: (data) => {
        this.reviews = data;
        if (this.activeTab === 'reviews') this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  deleteReview(id: number) {
    if (confirm('Delete this review?')) {
      this.api.delete(`reviews/${id}`).subscribe({
        next: () => this.reviews = this.reviews.filter(r => r.id !== id),
        error: (err) => alert('Failed to delete review')
      });
    }
  }
}
