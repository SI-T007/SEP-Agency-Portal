import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { SettingsService } from '../../../services/settings.service';

@Component({
   selector: 'app-admin-settings',
   standalone: true,
   imports: [CommonModule, FormsModule, DashboardLayoutComponent],
   template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="settings-container">
        <div class="page-header">
          <h1>System Configuration</h1>
          <p>Global settings for realtors portal</p>
        </div>

        <div class="settings-card card shadow-sm border-0 rounded-4 overflow-hidden">
           <div class="card-header bg-white border-bottom-0 pt-4 px-4">
              <ul class="nav nav-pills card-header-pills" id="settingsTab">
                 <li class="nav-item">
                    <button class="nav-link" [class.active]="activeTab === 'general'" (click)="activeTab = 'general'">General</button>
                 </li>
                 <li class="nav-item">
                    <button class="nav-link" [class.active]="activeTab === 'listings'" (click)="activeTab = 'listings'">Listings</button>
                 </li>
                 <li class="nav-item">
                    <button class="nav-link" [class.active]="activeTab === 'payment'" (click)="activeTab = 'payment'">Payments (PayPal)</button>
                 </li>
              </ul>
           </div>

           <div class="card-body p-4">
              <form #settingsForm="ngForm">
                 <!-- General Settings -->
                 <div *ngIf="activeTab === 'general'">
                    <div class="row g-4">
                       <div class="col-md-6 border-end">
                          <h5 class="mb-3 text-primary"><i class="bi bi-gear me-2"></i>Global Config</h5>
                          <div class="mb-3">
                             <label class="form-label fw-bold">Currency Symbol</label>
                             <input type="text" [(ngModel)]="settings.currencySymbol" name="currencySymbol" class="form-control" placeholder="$">
                             <div class="form-text">Used across the site for pricing displays.</div>
                          </div>
                          <button type="button" class="btn btn-primary px-4 rounded-pill shadow-sm mt-3" (click)="saveSettings()" [disabled]="loading">
                             <i class="bi bi-save me-2"></i> {{ loading ? 'Saving...' : 'Save Config' }}
                          </button>
                       </div>

                       <div class="col-md-6 ps-md-4">
                          <h5 class="mb-3 text-danger"><i class="bi bi-shield-lock me-2"></i>Security</h5>
                          <div class="mb-3">
                             <label class="form-label fw-bold">Current Password</label>
                             <input type="password" [(ngModel)]="passwordData.currentPassword" name="currPass" class="form-control" placeholder="Required for change">
                          </div>
                          <div class="mb-3">
                             <label class="form-label fw-bold">New Password</label>
                             <input type="password" [(ngModel)]="passwordData.newPassword" name="newPass" class="form-control" placeholder="Enter new password">
                          </div>
                          <div class="mb-4">
                             <label class="form-label fw-bold">Confirm New Password</label>
                             <input type="password" [(ngModel)]="passwordData.confirmPassword" name="confPass" class="form-control" placeholder="Repeat new password">
                             <div class="form-text mt-2 text-danger" *ngIf="passwordData.newPassword && passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword">
                                Passwords do not match
                             </div>
                          </div>
                          <button class="btn btn-outline-danger w-100 rounded-pill fw-bold" type="button" 
                                  (click)="updatePassword()" [disabled]="passLoading || !passwordData.currentPassword || !passwordData.newPassword">
                             {{ passLoading ? 'Updating...' : 'Update Admin Password' }}
                          </button>
                       </div>
                    </div>
                 </div>

                 <!-- Listings Settings -->
                 <div *ngIf="activeTab === 'listings'">
                    <div class="row g-4">
                       <div class="col-md-6">
                          <label class="form-label fw-bold">Ads Per Page</label>
                          <input type="number" [(ngModel)]="settings.adsPerPage" name="adsPerPage" class="form-control">
                          <div class="form-text">Number of listings shown on search/browse pages.</div>
                       </div>
                       <div class="col-md-6">
                          <label class="form-label fw-bold">Max Images Per Ad</label>
                          <input type="number" [(ngModel)]="settings.imagesPerAd" name="imagesPerAd" class="form-control">
                       </div>
                       <div class="col-md-6">
                          <label class="form-label fw-bold">Ad Expiration (Days)</label>
                          <input type="number" [(ngModel)]="settings.adExpirationDays" name="adExpirationDays" class="form-control">
                          <div class="form-text">Ads will automatically expire after these days.</div>
                       </div>
                       <div class="col-12 mt-4">
                          <div class="form-check form-switch mb-3">
                             <input class="form-check-input" type="checkbox" [(ngModel)]="settings.featuredAdsEnabled" name="featuredAdsEnabled" id="featSwitch">
                             <label class="form-check-label fw-bold" for="featSwitch">Enable Featured Ads</label>
                          </div>
                          <div class="form-check form-switch">
                             <input class="form-check-input" type="checkbox" [(ngModel)]="settings.extendedAdsEnabled" name="extendedAdsEnabled" id="extSwitch">
                             <label class="form-check-label fw-bold" for="extSwitch">Enable Extended Ads (Paid promotion)</label>
                          </div>
                       </div>
                       <div class="col-12 text-end border-top pt-4">
                          <button type="submit" class="btn btn-primary px-5 rounded-pill shadow-sm" (click)="saveSettings()" [disabled]="loading">
                             <i class="bi bi-save me-2"></i> {{ loading ? 'Saving...' : 'Save Configuration' }}
                          </button>
                       </div>
                    </div>
                 </div>

                 <!-- Payment Settings -->
                 <div *ngIf="activeTab === 'payment'">
                    <div class="row g-4">
                       <div class="col-12">
                          <label class="form-label fw-bold">PayPal Client ID</label>
                          <input type="text" [(ngModel)]="settings.paypalClientId" name="paypalClientId" class="form-control" placeholder="Paste Client ID...">
                       </div>
                       <div class="col-12">
                          <label class="form-label fw-bold">PayPal Secret</label>
                          <input type="password" [(ngModel)]="settings.paypalSecret" name="paypalSecret" class="form-control" placeholder="Paste Secret...">
                       </div>
                       <div class="col-12 text-end border-top pt-4">
                          <button type="submit" class="btn btn-primary px-5 rounded-pill shadow-sm" (click)="saveSettings()" [disabled]="loading">
                             <i class="bi bi-save me-2"></i> {{ loading ? 'Saving...' : 'Save Configuration' }}
                          </button>
                       </div>
                    </div>
                 </div>
              </form>
           </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
   styles: [`
    .settings-container { max-width: 1000px; padding: 1rem; }
    .page-header { margin-bottom: 2rem; }
    .nav-pills .nav-link { 
      color: #718096; 
      font-weight: 600; 
      padding: 0.75rem 1.5rem; 
      border-radius: 8px;
    }
    .nav-pills .nav-link.active {
      background: #667eea;
      color: white;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
    .form-control {
      padding: 0.75rem;
      border: 2px solid #e2e8f0;
      border-radius: 10px;
    }
    .form-control:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      font-weight: 700;
    }
  `]
})
export class SettingsComponent implements OnInit {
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

   activeTab: 'general' | 'listings' | 'payment' = 'general';
   settings: any = {
      currencySymbol: '$',
      adsPerPage: 10,
      imagesPerAd: 5,
      featuredAdsEnabled: true,
      extendedAdsEnabled: true,
      adExpirationDays: 30,
      paypalClientId: '',
      paypalSecret: ''
   };
   passwordData = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
   };

   loading = false;
   passLoading = false;

   constructor(
      private api: ApiService,
      private authService: AuthService,
      private settingsService: SettingsService
   ) { }

   ngOnInit() {
      this.loadSettings();
   }

   loadSettings() {
      this.settingsService.settings$.subscribe({
         next: (data) => {
            if (data) this.settings = { ...data };
         }
      });
   }

   saveSettings() {
      this.loading = true;
      this.settingsService.updateSettings(this.settings).subscribe({
         next: () => {
            this.loading = false;
            alert('Settings updated successfully!');
         },
         error: (err) => {
            this.loading = false;
            alert('Failed to update settings');
            console.error(err);
         }
      });
   }

   updatePassword() {
      if (!this.passwordData.currentPassword || !this.passwordData.newPassword) return;
      if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
         alert('Passwords do not match!');
         return;
      }

      this.passLoading = true;
      this.authService.changePassword({
         currentPassword: this.passwordData.currentPassword,
         newPassword: this.passwordData.newPassword
      }).subscribe({
         next: () => {
            this.passLoading = false;
            this.passwordData = { currentPassword: '', newPassword: '', confirmPassword: '' };
            alert('Admin password updated successfully!');
         },
         error: (err) => {
            this.passLoading = false;
            alert(err.error?.Message || 'Failed to update password. Please check your current password.');
            console.error(err);
         }
      });
   }
}
