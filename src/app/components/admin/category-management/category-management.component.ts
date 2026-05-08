import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Category Management</h1>
          <button class="btn-primary" (click)="showAddModal = true">
            <i class="bi bi-plus-circle"></i>
            Add Category
          </button>
        </div>

        <div class="categories-grid">
          <div class="category-card" *ngFor="let category of categories">
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
            <div class="card-actions">
              <button class="btn-edit" (click)="editCategory(category)">
                <i class="bi bi-pencil"></i> Edit
              </button>
              <button class="btn-delete" (click)="deleteCategory(category.id)">
                <i class="bi bi-trash"></i> Delete
              </button>
            </div>
          </div>
        </div>

        <div class="modal" *ngIf="showAddModal || showEditModal" (click)="closeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <h2>{{ showEditModal ? 'Edit Category' : 'Add Category' }}</h2>
            <form #catForm="ngForm" (ngSubmit)="catForm.valid && saveCategory()">
               <div class="form-group">
                <label>Category Name</label>
                <input [(ngModel)]="currentCategory.name" name="name" class="form-input" required #nameRef="ngModel"
                       [class.is-invalid]="nameRef.invalid && nameRef.touched">
                <div *ngIf="nameRef.invalid && nameRef.touched" class="text-danger small mt-1">Category Name is required</div>
              </div>
              <div class="form-group">
                <label>Description</label>
                <textarea [(ngModel)]="currentCategory.description" name="description" class="form-input" rows="3"
                          required #descRef="ngModel" [class.is-invalid]="descRef.invalid && descRef.touched"></textarea>
                <div *ngIf="descRef.invalid && descRef.touched" class="text-danger small mt-1">Description is required</div>
              </div>
              <div class="form-group">
                <label>
                  <input type="checkbox" [(ngModel)]="currentCategory.isActive" name="isActive">
                  Active
                </label>
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn-primary" [disabled]="catForm.invalid">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { max-width: 1200px; padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; margin-bottom: 2rem; }
    .page-header h1 { font-size: 2rem; font-weight: 700; }
    .btn-primary { padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }
    .categories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
    .category-card { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); }
    .category-card h3 { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.5rem; }
    .category-card p { color: #718096; margin-bottom: 1rem; }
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
export class CategoryManagementComponent implements OnInit {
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

  categories: any[] = [];
  showAddModal = false;
  showEditModal = false;
  currentCategory: any = {};

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.api.get<any[]>('categories').subscribe({
      next: (data) => this.categories = data,
      error: (err) => {
        console.error('Failed to load categories', err);
        this.categories = [
          { id: 1, name: 'Residential', description: 'Houses, apartments, condos' },
          { id: 2, name: 'Commercial', description: 'Offices, retail spaces' }
        ];
      }
    });
  }

  editCategory(category: any) {
    this.currentCategory = { ...category };
    this.showEditModal = true;
  }

  deleteCategory(id: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this category deletion!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.api.delete(`categories/${id}`).subscribe({
          next: () => {
            this.categories = this.categories.filter(c => c.id !== id);
            Swal.fire('Deleted!', 'Category has been deleted.', 'success');
          },
          error: (err) => Swal.fire('Error', 'Failed to delete category', 'error')
        });
      }
    });
  }

  saveCategory() {
    if (this.showEditModal) {
      this.api.put(`categories/${this.currentCategory.id}`, this.currentCategory).subscribe({
        next: () => {
          const index = this.categories.findIndex(c => c.id === this.currentCategory.id);
          this.categories[index] = { ...this.currentCategory };
          Swal.fire({ icon: 'success', title: 'Updated', text: 'Category updated successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => Swal.fire('Error', 'Failed to update category', 'error')
      });
    } else {
      this.api.post('categories', this.currentCategory).subscribe({
        next: (res: any) => {
          this.categories.push(res);
          Swal.fire({ icon: 'success', title: 'Added', text: 'Category added successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => {
          console.error(err);
          Swal.fire('Error', err.error?.title || err.error?.message || 'Failed to add category', 'error');
        }
      });
    }
  }

  closeModal() {
    this.showAddModal = false;
    this.showEditModal = false;
    this.currentCategory = { isActive: true }; // Default to active
  }
}
