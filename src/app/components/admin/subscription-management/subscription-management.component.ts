import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-subscription-management',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Subscription Management</h1>
          <button class="btn-primary" (click)="showAddModal = true">
            <i class="bi bi-plus-circle"></i>
            Add Package
          </button>
        </div>

        <div class="packages-grid">
          <div class="package-card" *ngFor="let pkg of packages">
            <h3>{{ pkg.name }}</h3>
            <p class="price">\${{ pkg.price }}<span>/{{ pkg.durationDays }} days</span></p>
            <ul class="features">
              <li><i class="bi bi-check-circle"></i> {{ pkg.maxAds }} Listings</li>
              <li><i class="bi bi-check-circle"></i> {{ pkg.durationDays }} days validity</li>
              <li *ngIf="pkg.status"><i class="bi bi-star"></i> Active Status</li>
            </ul>
            <div class="card-actions">
              <button class="btn-edit" (click)="editPackage(pkg)"><i class="bi bi-pencil"></i> Edit</button>
              <button class="btn-delete" (click)="deletePackage(pkg.id)"><i class="bi bi-trash"></i> Delete</button>
            </div>
          </div>
        </div>

        <div class="modal" *ngIf="showAddModal || showEditModal" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>{{ showEditModal ? 'Edit' : 'Add' }} Package</h2>
            <form (ngSubmit)="savePackage()">
              <div class="form-group">
                <label>Package Name</label>
                <input [(ngModel)]="currentPackage.name" name="name" class="form-input" required>
              </div>
              <div class="form-group">
                <label>Price ($)</label>
                <input [(ngModel)]="currentPackage.price" name="price" type="number" class="form-input" required>
              </div>
              <div class="form-group">
                <label>Duration (days)</label>
                <input [(ngModel)]="currentPackage.durationDays" name="durationDays" type="number" class="form-input" required>
              </div>
              <div class="form-group">
                <label>Listing Limit</label>
                <input [(ngModel)]="currentPackage.maxAds" name="maxAds" type="number" class="form-input" required>
              </div>
              <div class="form-group">
                <label>
                  <input [(ngModel)]="currentPackage.status" name="status" type="checkbox">
                  Active Package
                </label>
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    /* ... (unchanged) ... */
    .page-container { max-width: 1200px; padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; }
    .btn-primary { padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }
    .packages-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
    .package-card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
    .package-card h3 { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; }
    .price { font-size: 2rem; font-weight: 700; color: #667eea; margin-bottom: 1.5rem; display: block; }
    .price span { font-size: 1rem; color: #718096; font-weight: 400; }
    .features { list-style: none; padding: 0; margin-bottom: 1.5rem; }
    .features li { padding: 0.5rem 0; color: #4a5568; display: flex; align-items: center; gap: 0.5rem; }
    .features i { color: #10b981; font-size: 1.125rem; }
    .card-actions { display: flex; gap: 0.5rem; }
    .btn-edit, .btn-delete { flex: 1; padding: 0.5rem; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; }
    .btn-edit { background: #e0e7ff; color: #667eea; }
    .btn-delete { background: #fee2e2; color: #ef4444; }
    .modal { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; border-radius: 12px; padding: 2rem; width: 90%; max-width: 500px; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 0.5rem; }
    .form-input { width: 100%; padding: 0.75rem; border: 2px solid #e2e8f0; border-radius: 8px; }
    .modal-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1.5rem; }
    .btn-secondary { padding: 0.75rem 1.5rem; background: #e2e8f0; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
  `]
})
export class SubscriptionManagementComponent implements OnInit {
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

  packages: any[] = [];
  showAddModal = false;
  showEditModal = false;
  currentPackage: any = { status: true };

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadPackages();
  }

  loadPackages() {
    this.api.get<any[]>('subscriptions/packages').subscribe({
      next: (data) => this.packages = data,
      error: (err) => {
        console.error('Failed to load packages', err);
        this.packages = [
          { id: 1, name: 'Basic', price: 29, durationDays: 30, maxAds: 5, status: true }
        ];
      }
    });
  }

  editPackage(pkg: any) {
    this.currentPackage = { ...pkg };
    this.showEditModal = true;
  }

  deletePackage(id: number) {
    Swal.fire({
      title: 'Delete Package?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.api.delete(`subscriptions/packages/${id}`).subscribe({
          next: () => {
            this.packages = this.packages.filter(p => p.id !== id);
            Swal.fire('Deleted!', 'Package has been deleted.', 'success');
          },
          error: (err) => Swal.fire('Error', 'Failed to delete package', 'error')
        });
      }
    });
  }

  savePackage() {
    if (this.showEditModal) {
      this.api.put(`subscriptions/packages/${this.currentPackage.id}`, this.currentPackage).subscribe({
        next: () => {
          const index = this.packages.findIndex(p => p.id === this.currentPackage.id);
          this.packages[index] = { ...this.currentPackage };
          Swal.fire({ icon: 'success', title: 'Updated', text: 'Package updated successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => Swal.fire('Error', 'Failed to update package', 'error')
      });
    } else {
      const payload = {
        name: this.currentPackage.name,
        price: this.currentPackage.price,
        durationDays: this.currentPackage.durationDays,
        maxAds: this.currentPackage.maxAds,
        maxImages: 10, // Default for now
        status: this.currentPackage.status ?? true
      };

      this.api.post('subscriptions/packages', payload).subscribe({
        next: (res: any) => {
          this.packages.push(res);
          Swal.fire({ icon: 'success', title: 'Added', text: 'Package added successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
          this.loadPackages(); // Reload to get IDs correctly
        },
        error: (err) => {
          console.error(err);
          Swal.fire('Error', err.error?.message || 'Failed to add package', 'error');
        }
      });
    }
  }

  closeModal() {
    this.showAddModal = false;
    this.showEditModal = false;
    this.currentPackage = { status: true };
  }
}
