import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>My Profile</h1>
          <p>Manage your account information</p>
        </div>

        <div class="profile-content">
          <div class="profile-card">
            <h2>Personal Information</h2>
            <form (ngSubmit)="saveProfile()">
              <div class="form-group">
                <label>Full Name</label>
                <input [(ngModel)]="profile.fullName" name="fullName" type="text" class="form-input" required>
              </div>

              <div class="form-group">
                <label>Email</label>
                <input [(ngModel)]="profile.email" name="email" type="email" class="form-input" disabled>
                <small>Email cannot be changed</small>
              </div>

              <div class="form-group">
                <label>Phone Number</label>
                <input [(ngModel)]="profile.phone" name="phone" type="tel" class="form-input" required>
              </div>

              <div class="form-group" *ngIf="userRole === 'Agent'">
                <label>Company Name</label>
                <input [(ngModel)]="profile.companyName" name="companyName" type="text" class="form-input">
              </div>

              <div class="form-group" *ngIf="userRole === 'Agent'">
                <label>License Number</label>
                <input [(ngModel)]="profile.licenseNo" name="licenseNo" type="text" class="form-input">
              </div>

              <div class="form-group">
                <label>Address</label>
                <textarea [(ngModel)]="profile.address" name="address" rows="3" class="form-input"></textarea>
              </div>

              <div class="form-actions">
                <button type="submit" class="btn-save">
                  <i class="bi bi-check-circle"></i>
                  Save Changes
                </button>
              </div>
            </form>
          </div>

          <div class="profile-card">
            <h2>Change Password</h2>
            <form (ngSubmit)="changePassword()">
              <div class="form-group">
                <label>Current Password</label>
                <input [(ngModel)]="passwordForm.currentPassword" name="currentPassword" type="password" class="form-input" required>
              </div>

              <div class="form-group">
                <label>New Password</label>
                <input [(ngModel)]="passwordForm.newPassword" name="newPassword" type="password" class="form-input" required>
              </div>

              <div class="form-group">
                <label>Confirm New Password</label>
                <input [(ngModel)]="passwordForm.confirmPassword" name="confirmPassword" type="password" class="form-input" required>
              </div>

              <div class="form-actions">
                <button type="submit" class="btn-save">
                  <i class="bi bi-shield-check"></i>
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container {
      max-width: 900px;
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

    .profile-content {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .profile-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .profile-card h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a202c;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e2e8f0;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      font-weight: 600;
      color: #2d3748;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    .form-input {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      font-size: 1rem;
      transition: all 0.3s ease;
    }

    .form-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .form-input:disabled {
      background: #f7fafc;
      cursor: not-allowed;
    }

    .form-group small {
      display: block;
      margin-top: 0.25rem;
      color: #718096;
      font-size: 0.875rem;
    }

    .form-actions {
      margin-top: 2rem;
    }

    .btn-save {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: transform 0.3s ease;
    }

    .btn-save:hover {
      transform: translateY(-2px);
    }

    @media (max-width: 768px) {
      .page-container {
        padding: 1rem;
      }

      .profile-card {
        padding: 1.5rem;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  menuItems: MenuItem[] = [];
  userRole: string | null = null;
  profile: any = {
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    licenseNo: '',
    address: ''
  };
  passwordForm: any = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(
    private api: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.userRole = this.authService.getRole();
    this.setMenuItems();
    this.loadProfile();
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

  loadProfile() {
    this.api.get('users/me').subscribe({
      next: (data: any) => {
        this.profile = {
          fullName: data.fullName,
          email: data.email,
          phone: data.phoneNumber,
          companyName: data.agentProfile?.companyName || '',
          licenseNo: data.agentProfile?.licenseNo || '',
          address: this.userRole === 'Agent' ? data.agentProfile?.address : data.sellerProfile?.address
        };
      },
      error: (err) => {
        console.error('Failed to load profile', err);
      }
    });
  }

  saveProfile() {
    // Map frontend fields to the unified backend ProfileUpdateModel
    const updateData = {
      fullName: this.profile.fullName,
      phone: this.profile.phone,
      companyName: this.profile.companyName,
      licenseNo: this.profile.licenseNo,
      address: this.profile.address
    };

    this.api.put('users/profile', updateData).subscribe({
      next: () => {
        Swal.fire({ icon: 'success', title: 'Success!', text: 'Profile updated successfully!', timer: 1500, showConfirmButton: false });
        this.loadProfile(); // Refresh data
      },
      error: (err) => {
        console.error(err);
        let errMsg = 'Failed to update profile';
        if (err.error?.message) errMsg = err.error.message;
        Swal.fire('Error', errMsg, 'error');
      }
    });
  }

  changePassword() {
    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      Swal.fire('Mismatch', 'New passwords do not match!', 'error');
      return;
    }

    if (this.passwordForm.newPassword.length < 6) {
      Swal.fire('Too short', 'New password must be at least 6 characters long.', 'warning');
      return;
    }

    const payload = {
      currentPassword: this.passwordForm.currentPassword,
      newPassword: this.passwordForm.newPassword
    };

    this.api.post('auth/change-password', payload).subscribe({
      next: () => {
        Swal.fire({ icon: 'success', title: 'Password Updated', text: 'Your password was changed successfully.', timer: 1500, showConfirmButton: false });
        this.passwordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Error', 'Failed to change password. Make sure your current password is correct.', 'error');
      }
    });
  }
}
