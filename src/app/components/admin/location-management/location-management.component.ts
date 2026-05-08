import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-location-management',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Location Management</h1>
          <div class="tabs">
            <button [class.active]="activeTab === 'countries'" (click)="onTabChange('countries')">Countries</button>
            <button [class.active]="activeTab === 'regions'" (click)="onTabChange('regions')">Regions</button>
            <button [class.active]="activeTab === 'cities'" (click)="onTabChange('cities')">Cities</button>
            <button [class.active]="activeTab === 'areas'" (click)="onTabChange('areas')">Areas</button>
          </div>
        </div>

        <button class="btn-primary mb-3" (click)="showAddModal = true">
          <i class="bi bi-plus-circle"></i>
          Add {{ getSingularName() }}
        </button>

        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th *ngIf="activeTab !== 'countries'">Parent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of getCurrentData()">
                <td>{{ item.id }}</td>
                <td>{{ item.name }}</td>
                <td *ngIf="activeTab !== 'countries'">{{ item.parentName }}</td>
                <td>
                  <span class="badge" [class.success]="item.status" [class.danger]="!item.status">
                    {{ item.status ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <button class="btn-icon" (click)="editItem(item)"><i class="bi bi-pencil"></i></button>
                  <button class="btn-icon danger" (click)="deleteItem(item.id)"><i class="bi bi-trash"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="modal" *ngIf="showAddModal || showEditModal" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>{{ showEditModal ? 'Edit' : 'Add' }} {{ getSingularName() }}</h2>
            <form #locForm="ngForm" (ngSubmit)="locForm.valid && saveItem()">
               <div class="form-group">
                <label>Name</label>
                <input [(ngModel)]="currentItem.name" name="name" class="form-input" required #nameRef="ngModel"
                       [class.is-invalid]="nameRef.invalid && nameRef.touched">
                <div *ngIf="nameRef.invalid && nameRef.touched" class="text-danger small mt-1">Name is required</div>
              </div>
              <div class="form-group" *ngIf="activeTab !== 'countries'">
                <label>Parent {{ getParentLabel() }}</label>
                <select [(ngModel)]="currentItem.parentId" name="parentId" class="form-input" required #parentRef="ngModel"
                        [class.is-invalid]="parentRef.invalid && parentRef.touched">
                  <option [ngValue]="null" disabled>Select {{ getParentLabel() }}</option>
                  <option *ngFor="let parent of getParentOptions()" [ngValue]="parent.id">{{ parent.name }}</option>
                </select>
                <div *ngIf="parentRef.invalid && parentRef.touched" class="text-danger small mt-1">Parent is required</div>
              </div>
              <div class="form-group">
                <label>
                  <input type="checkbox" [(ngModel)]="currentItem.status" name="status">
                  Active
                </label>
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary" [disabled]="locForm.invalid">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { max-width: 1200px; padding: 2rem; }
    .page-header { margin-bottom: 2rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; margin-bottom: 1rem; }
    .tabs { display: flex; gap: 0.5rem; }
    .tabs button { padding: 0.75rem 1.5rem; background: white; border: 2px solid #e2e8f0; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .tabs button.active { background: #667eea; color: white; border-color: #667eea; }
    .mb-3 { margin-bottom: 1rem; }
    .btn-primary { padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 0.5rem; }
    .table-container { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table thead { background: #f7fafc; }
    .data-table th { padding: 1rem; text-align: left; font-weight: 600; color: #4a5568; border-bottom: 2px solid #e2e8f0; }
    .data-table td { padding: 1rem; border-bottom: 1px solid #e2e8f0; }
    .btn-icon { padding: 0.5rem; background: none; border: none; cursor: pointer; color: #667eea; font-size: 1.125rem; }
    .btn-icon.danger { color: #ef4444; }
    .modal { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; border-radius: 12px; padding: 2rem; width: 90%; max-width: 500px; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 0.5rem; }
    .form-input { width: 100%; padding: 0.75rem; border: 2px solid #e2e8f0; border-radius: 8px; }
    .modal-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1.5rem; }
    .btn-secondary { padding: 0.75rem 1.5rem; background: #e2e8f0; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    
    .badge { padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }
    .badge.success { background: #c6f6d5; color: #22543d; }
    .badge.danger { background: #fed7d7; color: #822727; }
  `]
})
export class LocationManagementComponent implements OnInit {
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

  activeTab = 'countries';
  countries: any[] = [];
  regions: any[] = [];
  cities: any[] = [];
  areas: any[] = [];
  showAddModal = false;
  showEditModal = false;
  currentItem: any = {};

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.api.get<any[]>('locations/countries').subscribe(data => this.countries = data);
    this.api.get<any[]>('locations/all-regions').subscribe(data => this.regions = data);
    this.api.get<any[]>('locations/all-cities').subscribe(data => this.cities = data);
    this.api.get<any[]>('locations/all-areas').subscribe(data => this.areas = data);
  }

  // Override to fetch data for active tab
  onTabChange(tab: string) {
    this.activeTab = tab;
    this.loadCurrentTabData();
  }

  loadCurrentTabData() {
    const endpoints: any = {
      countries: 'locations/countries',
      regions: 'locations/all-regions',
      cities: 'locations/all-cities',
      areas: 'locations/all-areas'
    };

    this.api.get<any[]>(endpoints[this.activeTab]).subscribe(data => {
      (this as any)[this.activeTab] = data;
    });
  }

  getCurrentData() {
    return this[this.activeTab as keyof LocationManagementComponent] as any[];
  }

  getParentLabel() {
    const labels: any = { regions: 'Country', cities: 'Region', areas: 'City' };
    return labels[this.activeTab];
  }

  getParentOptions() {
    const parents: any = { regions: this.countries, cities: this.regions, areas: this.cities };
    return parents[this.activeTab] || [];
  }

  editItem(item: any) {
    this.currentItem = { ...item };
    // Map backend FK to parentId for the dropdown
    if (this.activeTab === 'regions') this.currentItem.parentId = item.countryId;
    if (this.activeTab === 'cities') this.currentItem.parentId = item.regionId;
    if (this.activeTab === 'areas') this.currentItem.parentId = item.cityId;

    this.showEditModal = true;
  }

  deleteItem(id: number) {
    Swal.fire({
      title: 'Delete Location?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        const endpoint = `locations/${this.activeTab}/${id}`;
        this.api.delete(endpoint).subscribe({
          next: () => {
            const data = this.getCurrentData();
            const index = data.findIndex((i: any) => i.id === id);
            data.splice(index, 1);
            Swal.fire('Deleted!', 'Location has been deleted.', 'success');
          },
          error: (err) => Swal.fire('Error', 'Failed to delete location', 'error')
        });
      }
    });
  }

  saveItem() {
    const endpoint = `locations/${this.activeTab}`;
    const data = this.getCurrentData();

    // Deep copy to avoid modifying currentItem in UI before save
    const payload = { ...this.currentItem };

    // Map parentId back to backend property
    if (this.activeTab === 'regions') payload.countryId = this.currentItem.parentId;
    if (this.activeTab === 'cities') payload.regionId = this.currentItem.parentId;
    if (this.activeTab === 'areas') payload.cityId = this.currentItem.parentId;

    if (this.showEditModal) {
      this.api.put(`${endpoint}/${payload.id}`, payload).subscribe({
        next: () => {
          this.loadCurrentTabData(); // Reload to get updated names/parents
          Swal.fire({ icon: 'success', title: 'Updated', text: 'Location updated successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => Swal.fire('Error', 'Failed to update location', 'error')
      });
    } else {
      this.api.post(endpoint, payload).subscribe({
        next: (res: any) => {
          this.loadCurrentTabData(); // Reload to get updated names/parents
          Swal.fire({ icon: 'success', title: 'Added', text: 'Location added successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => {
          console.error(err);
          Swal.fire('Error', err.error?.title || err.error?.message || 'Failed to add location', 'error');
        }
      });
    }
  }

  closeModal() {
    this.showAddModal = false;
    this.showEditModal = false;
    this.currentItem = { status: true }; // Default to active
  }

  getSingularName(): string {
    const map: any = {
      countries: 'Country',
      regions: 'Region',
      cities: 'City',
      areas: 'Area'
    };
    return map[this.activeTab] || 'Item';
  }
}
