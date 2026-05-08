import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="header-section">
          <div class="header-info">
            <h1>User Management</h1>
            <p>Monitor and manage all system users, their roles, and access levels.</p>
          </div>
          <button class="btn-create" (click)="showAddModal = true">
            <i class="bi bi-person-plus-fill"></i>
            Add New User
          </button>
        </div>
-
        <div class="content-card">
          <div class="toolbar">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input [(ngModel)]="searchTerm" (input)="filterUsers()" placeholder="Search by name or email...">
            </div>
            <div class="filter-group">
              <div class="filter-item">
                <label>Role</label>
                <select [(ngModel)]="roleFilter" (change)="filterUsers()">
                  <option value="">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Agent">Agent</option>
                  <option value="Seller">Seller</option>
                </select>
              </div>
            </div>
          </div>
-
          <div class="table-responsive">
            <table class="premium-table">
              <thead>
                <tr>
                  <th>User Info</th>
                  <th>Role</th>
                  <th>Contact Details</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let user of filteredUsers" class="user-row">
                  <td>
                    <div class="user-info-cell">
                      <div class="avatar" [style.background-color]="getAvatarColor(user.fullName)">
                        {{ user.fullName?.charAt(0) || user.userName?.charAt(0) }}
                      </div>
                      <div class="user-meta">
                        <span class="user-name">{{ user.fullName }}</span>
                        <span class="user-id">ID: {{ user.id }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="role-chip" [class]="'role-' + getRoleString(user.role).toLowerCase()">
                      <i class="bi" [ngClass]="getRoleIcon(user.role)"></i>
                      {{ getRoleString(user.role) }}
                    </span>
                  </td>
                  <td>
                    <div class="contact-cell">
                      <span class="email"><i class="bi bi-envelope"></i> {{ user.email }}</span>
                      <span class="phone" *ngIf="user.phoneNumber"><i class="bi bi-telephone"></i> {{ user.phoneNumber }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="status-indicator">
                      <span class="dot" [class.active]="user.isActive"></span>
                      <span class="status-text">{{ user.isActive ? 'Active' : 'Deactivated' }}</span>
                    </div>
                  </td>
                  <td class="text-right">
                    <div class="action-buttons">
                      <button class="btn-action edit" (click)="editUser(user)" title="Edit User">
                        <i class="bi bi-pencil-square"></i>
                      </button>
                      <button class="btn-action delete" (click)="deleteUser(user.id)" title="Delete User">
                        <i class="bi bi-trash3"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="filteredUsers.length === 0">
                  <td colspan="5" class="empty-state">
                    <i class="bi bi-people"></i>
                    <p>No users found matching your filters.</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
-
        <!-- Modern Modal -->
        <div class="modal-overlay" *ngIf="showAddModal || showEditModal" (click)="closeModal()">
          <div class="modal-box" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div class="modal-title">
                <i class="bi" [class.bi-person-plus]="!showEditModal" [class.bi-pencil-square]="showEditModal"></i>
                <h2>{{ showEditModal ? 'Edit User Profile' : 'Register New User' }}</h2>
              </div>
              <button class="btn-close" (click)="closeModal()"><i class="bi bi-x-lg"></i></button>
            </div>
            <form (ngSubmit)="saveUser()" #userForm="ngForm">
              <div class="form-grid">
                <div class="form-group full-width">
                  <label>Full Name</label>
                  <div class="input-wrapper">
                    <i class="bi bi-person"></i>
                    <input [(ngModel)]="currentUser.fullName" name="fullName" type="text" placeholder="John Doe" required #nameRef="ngModel"
                           [class.is-invalid]="nameRef.invalid && nameRef.touched">
                  </div>
                  <div *ngIf="nameRef.invalid && nameRef.touched" class="text-danger small ms-2 mt-1">Full Name is required</div>
                </div>
                <div class="form-group">
                  <label>Email Address</label>
                  <div class="input-wrapper">
                    <i class="bi bi-envelope"></i>
                    <input [(ngModel)]="currentUser.email" name="email" type="email" placeholder="john@example.com" required email #emailRef="ngModel"
                           [class.is-invalid]="emailRef.invalid && emailRef.touched">
                  </div>
                  <div *ngIf="emailRef.invalid && emailRef.touched" class="text-danger small ms-2 mt-1">
                    <span *ngIf="emailRef.errors?.['required']">Email is required</span>
                    <span *ngIf="emailRef.errors?.['email']">Enter a valid email</span>
                  </div>
                </div>
                <div class="form-group">
                  <label>Phone Number</label>
                  <div class="input-wrapper">
                    <i class="bi bi-telephone"></i>
                    <input [(ngModel)]="currentUser.phoneNumber" name="phone" type="tel" placeholder="+1234567890">
                  </div>
                </div>
                <div class="form-group" [class.full-width]="showEditModal">
                  <label>System Role</label>
                  <div class="input-wrapper">
                    <i class="bi bi-shield-lock"></i>
                    <select [(ngModel)]="currentUser.role" name="role" required #roleRef="ngModel" [class.is-invalid]="roleRef.invalid && roleRef.touched">
                      <option value="Admin">Administrator</option>
                      <option value="Agent">Real Estate Agent</option>
                      <option value="Seller">Private Seller</option>
                    </select>
                  </div>
                </div>
                <div class="form-group" *ngIf="!showEditModal">
                  <label>Security Password</label>
                  <div class="input-wrapper">
                    <i class="bi bi-key"></i>
                    <input [(ngModel)]="currentUser.password" name="password" type="password" placeholder="••••••••" required minlength="6" #passRef="ngModel"
                           [class.is-invalid]="passRef.invalid && passRef.touched">
                  </div>
                  <div *ngIf="passRef.invalid && passRef.touched" class="text-danger small ms-2 mt-1">Min 6 characters required</div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn-cancel" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn-save" [disabled]="!userForm.valid">
                  {{ showEditModal ? 'Update User' : 'Create Account' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container { padding: 2.5rem; background: #f8fafc; min-height: 100vh; }
    
    /* Header Section */
    .header-section { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2.5rem; }
    .header-info h1 { font-size: 2.25rem; font-weight: 800; color: #1e293b; margin-bottom: 0.5rem; letter-spacing: -0.025em; }
    .header-info p { color: #64748b; font-size: 1.1rem; }
    
    .btn-create { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 1.75rem; background: #6366f1; color: white; border: none; border-radius: 12px; font-weight: 600; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25); }
    .btn-create:hover { background: #4f46e5; transform: translateY(-2px); box-shadow: 0 6px 15px rgba(99, 102, 241, 0.35); }
    .btn-create i { font-size: 1.25rem; }

    /* Content Card */
    .content-card { background: white; border-radius: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1), 0 10px 15px -3px rgba(0,0,0,0.05); overflow: hidden; }
    
    /* Toolbar */
    .toolbar { padding: 1.5rem; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; gap: 2rem; background: #fff; }
    .search-box { flex: 1; position: relative; max-width: 500px; }
    .search-box i { position: absolute; left: 1.25rem; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 1.1rem; }
    .search-box input { width: 100%; padding: 0.875rem 1.25rem 0.875rem 3.25rem; border: 1px solid #e2e8f0; border-radius: 12px; font-size: 1rem; transition: all 0.2s; background: #fdfdfd; }
    .search-box input:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1); background: white; }
    
    .filter-group { display: flex; gap: 1.5rem; }
    .filter-item { display: flex; flex-direction: column; gap: 0.25rem; }
    .filter-item label { font-size: 0.8rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-left: 0.25rem; }
    .filter-item select { padding: 0.625rem 1rem; border: 1px solid #e2e8f0; border-radius: 10px; font-weight: 600; color: #334155; cursor: pointer; transition: all 0.2s; background: #fff; min-width: 140px; }
    .filter-item select:focus { border-color: #6366f1; outline: none; }

    /* Premium Table */
    .table-responsive { width: 100%; overflow-x: auto; }
    .premium-table { width: 100%; border-collapse: collapse; min-width: 900px; }
    .premium-table th { padding: 1.25rem 1.5rem; text-align: left; font-size: 0.875rem; font-weight: 700; color: #64748b; background: #f8fafc; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #f1f5f9; }
    .premium-table tr { transition: background 0.2s; }
    .premium-table tbody tr:hover { background: #fcfdfe; }
    .premium-table td { padding: 1.25rem 1.5rem; vertical-align: middle; border-bottom: 1px solid #f1f5f9; color: #334155; }
    
    /* User Info Cell */
    .user-info-cell { display: flex; align-items: center; gap: 1rem; }
    .avatar { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.1rem; text-transform: uppercase; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
    .user-meta { display: flex; flex-direction: column; }
    .user-name { font-weight: 700; color: #1e293b; font-size: 1rem; line-height: 1.2; }
    .user-id { font-size: 0.75rem; color: #94a3b8; margin-top: 0.25rem; font-family: monospace; }
    
    /* Role Chip */
    .role-chip { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.875rem; border-radius: 8px; font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.02em; }
    .role-admin { background: #fee2e2; color: #b91c1c; }
    .role-agent { background: #e0e7ff; color: #3730a3; }
    .role-seller { background: #dcfce7; color: #15803d; }
    .role-chip i { font-size: 1rem; }
    
    /* Contact Cell */
    .contact-cell { display: flex; flex-direction: column; gap: 0.35rem; }
    .contact-cell .email { font-size: 0.9375rem; color: #334155; font-weight: 500; }
    .contact-cell .phone { font-size: 0.875rem; color: #64748b; }
    .contact-cell i { color: #94a3b8; font-size: 0.8rem; margin-right: 0.25rem; }
    
    /* Status Indicator */
    .status-indicator { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; font-size: 0.875rem; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #94a3b8; position: relative; }
    .dot.active { background: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2); }
    .status-text { color: #475569; }

    /* Action Buttons */
    .text-right { text-align: right; }
    .action-buttons { display: flex; justify-content: flex-end; gap: 0.5rem; }
    .btn-action { width: 36px; height: 36px; border-radius: 10px; border: none; background: #f1f5f9; cursor: pointer; transition: all 0.2s; font-size: 1.1rem; display: flex; align-items: center; justify-content: center; }
    .btn-action.edit { color: #6366f1; }
    .btn-action.edit:hover { background: #6366f1; color: white; }
    .btn-action.delete { color: #ef4444; }
    .btn-action.delete:hover { background: #ef4444; color: white; }
    
    .empty-state { text-align: center; padding: 4rem 2rem; color: #94a3b8; }
    .empty-state i { font-size: 3rem; margin-bottom: 1rem; display: block; }
    .empty-state p { font-size: 1.1rem; font-weight: 500; }

    /* Modern Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1.5rem; }
    .modal-box { background: white; border-radius: 24px; width: 100%; max-width: 600px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); animation: slideUp 0.3s ease-out; }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    
    .modal-header { padding: 1.5rem 2rem; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
    .modal-title { display: flex; align-items: center; gap: 1rem; color: #1e293b; }
    .modal-title i { font-size: 1.5rem; color: #6366f1; }
    .modal-title h2 { font-size: 1.35rem; font-weight: 800; }
    .btn-close { width: 32px; height: 32px; border-radius: 50%; border: none; background: #f1f5f9; color: #64748b; cursor: pointer; transition: all 0.2s; }
    .btn-close:hover { background: #e2e8f0; color: #1e293b; }
    
    /* Form Grid */
    .form-grid { padding: 2rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .full-width { grid-column: span 2; }
    .form-group label { display: block; font-size: 0.875rem; font-weight: 700; color: #475569; margin-bottom: 0.625rem; margin-left: 0.25rem; }
    .input-wrapper { position: relative; }
    .input-wrapper i { position: absolute; left: 1.15rem; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 1.1rem; }
    .input-wrapper input, .input-wrapper select { width: 100%; padding: 0.8125rem 1rem 0.8125rem 3.15rem; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 1rem; transition: all 0.2s; background: #fcfdfe; color: #1e293b; }
    .input-wrapper input:focus, .input-wrapper select:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1); background: white; }
    
    .modal-footer { padding: 1.5rem 2rem; background: #f8fafc; border-bottom-left-radius: 24px; border-bottom-right-radius: 24px; display: flex; justify-content: flex-end; gap: 1rem; }
    .btn-cancel { padding: 0.75rem 1.5rem; border-radius: 12px; border: 1px solid #e2e8f0; background: white; color: #64748b; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .btn-cancel:hover { background: #f1f5f9; color: #334155; }
    .btn-save { padding: 0.75rem 2rem; border-radius: 12px; border: none; background: #6366f1; color: white; font-weight: 700; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2); }
    .btn-save:hover:not(:disabled) { background: #4f46e5; box-shadow: 0 6px 15px rgba(99, 102, 241, 0.3); }
    .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }

    @media (max-width: 768px) {
      .header-section { flex-direction: column; align-items: flex-start; gap: 1.5rem; }
      .toolbar { flex-direction: column; align-items: stretch; }
      .form-grid { grid-template-columns: 1fr; }
      .full-width { grid-column: span 1; }
    }
  `]

})
export class UserManagementComponent implements OnInit {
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

  users: any[] = [];
  filteredUsers: any[] = [];
  searchTerm = '';
  roleFilter = '';
  showAddModal = false;
  showEditModal = false;
  currentUser: any = { role: 'Agent' };

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.api.get<any[]>('users').subscribe({
      next: (data) => {
        this.users = data;
        this.filterUsers();
      },
      error: (err) => {
        console.error('Failed to load users', err);
        // Fallback for visual testing
        this.users = [
          { id: '1', fullName: 'Admin User', email: 'admin@realtors.com', role: 'Admin', phoneNumber: '1234567890', isActive: true },
          { id: '2', fullName: 'John Agent', email: 'agent@realtors.com', role: 'Agent', phoneNumber: '9876543210', isActive: true }
        ];
        this.filterUsers();
      }
    });
  }

  filterUsers() {
    const search = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !search ||
        (user.fullName?.toLowerCase().includes(search)) ||
        (user.email?.toLowerCase().includes(search)) ||
        (user.id?.toLowerCase().includes(search));

      const roleStr = this.getRoleString(user.role);
      const matchesRole = !this.roleFilter || roleStr === this.roleFilter;

      return matchesSearch && matchesRole;
    });
  }

  getRoleString(role: any): string {
    if (role === undefined || role === null) return '';
    if (typeof role === 'number') {
      const roles = ['Admin', 'Agent', 'Seller'];
      return roles[role] || 'Unknown';
    }
    return role.toString();
  }

  getAvatarColor(name: string): string {
    const colors = ['#6366f1', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6'];
    if (!name) return colors[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  getRoleIcon(role: any): string {
    const r = this.getRoleString(role);
    switch (r) {
      case 'Admin': return 'bi-shield-check';
      case 'Agent': return 'bi-person-badge';
      case 'Seller': return 'bi-shop';
      default: return 'bi-person';
    }
  }

  editUser(user: any) {
    this.currentUser = { ...user };
    this.showEditModal = true;
  }

  deleteUser(id: string) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You want to permanently delete this user? Action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, delete!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.api.delete(`users/${id}`).subscribe({
          next: () => {
            this.users = this.users.filter(u => u.id !== id);
            this.filterUsers();
            Swal.fire('Deleted!', 'User has been deleted.', 'success');
          },
          error: (err) => Swal.fire('Error', 'Failed to delete user. They might have active listings or dependencies.', 'error')
        });
      }
    });
  }

  saveUser() {
    if (this.showEditModal) {
      // For updates, the backend ApplicationUser model expects specific fields
      const payload = { ...this.currentUser };
      this.api.put(`users/${this.currentUser.id}`, payload).subscribe({
        next: () => {
          const index = this.users.findIndex(u => u.id === this.currentUser.id);
          this.users[index] = { ...this.currentUser };
          this.filterUsers();
          Swal.fire({ icon: 'success', title: 'Updated', text: 'User profile updated successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => Swal.fire('Error', 'Failed to update user profile', 'error')
      });
    } else {
      const payload = {
        fullName: this.currentUser.fullName,
        email: this.currentUser.email,
        phone: this.currentUser.phoneNumber,
        role: this.currentUser.role,
        password: this.currentUser.password
      };

      this.api.post('users', payload).subscribe({
        next: (res: any) => {
          this.users.unshift(res);
          this.filterUsers();
          Swal.fire({ icon: 'success', title: 'Added', text: 'User created successfully.', timer: 1500, showConfirmButton: false });
          this.closeModal();
        },
        error: (err) => {
          const msg = err.error?.message || (Array.isArray(err.error) ? err.error[0].description : 'Failed to register user');
          Swal.fire('Error', msg, 'error');
        }
      });
    }
  }

  closeModal() {
    this.showAddModal = false;
    this.showEditModal = false;
    this.currentUser = { role: 'Agent' };
  }
}
