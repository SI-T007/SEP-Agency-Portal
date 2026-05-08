import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent, FormsModule],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="page-container">
        <div class="page-header">
          <h1>Subscription</h1>
          <p>Manage your subscription plan</p>
        </div>

        <div class="current-plan" *ngIf="currentSubscription">
          <h2>Current Plan</h2>
          <div class="plan-card active">
            <div class="plan-badge">Active</div>
            <h3>{{ currentSubscription.package?.name }}</h3>
            <p class="plan-price">\${{ currentSubscription.package?.price }}<span>/{{ currentSubscription.package?.durationDays }} days</span></p>
            <ul class="plan-features">
              <li><i class="bi bi-check-circle"></i> {{ currentSubscription.package?.maxAds }} Listings</li>
              <li><i class="bi bi-calendar-check-fill text-primary"></i> Subscribed on {{ currentSubscription.startDate | date }}</li>
              <li><i class="bi bi-check-circle"></i> Valid until {{ currentSubscription.endDate | date }}</li>
            </ul>
          </div>
        </div>

        <div class="available-plans">
          <h2>Available Plans</h2>
          
          <div class="payment-selection mb-4 p-4 rounded-4 bg-white shadow-sm border">
            <h3 class="h5 fw-bold mb-3"><i class="bi bi-credit-card me-2"></i>Select Payment Method</h3>
            <div class="d-flex gap-3">
              <div class="form-check payment-option p-3 rounded-3 border" [class.active]="selectedPaymentMethod === 'Card'">
                <input class="form-check-input ms-0 me-2" type="radio" name="paymentMethod" id="card" value="Card" [(ngModel)]="selectedPaymentMethod">
                <label class="form-check-label fw-bold" for="card">
                  <i class="bi bi-credit-card-2-front me-1"></i> Credit/Debit Card
                </label>
              </div>
              <div class="form-check payment-option p-3 rounded-3 border" [class.active]="selectedPaymentMethod === 'PayPal'">
                <input class="form-check-input ms-0 me-2" type="radio" name="paymentMethod" id="paypal" value="PayPal" [(ngModel)]="selectedPaymentMethod">
                <label class="form-check-label fw-bold" for="paypal">
                  <i class="bi bi-paypal me-1"></i> PayPal
                </label>
              </div>
              <div class="form-check payment-option p-3 rounded-3 border" [class.active]="selectedPaymentMethod === 'Bank'">
                <input class="form-check-input ms-0 me-2" type="radio" name="paymentMethod" id="bank" value="Bank" [(ngModel)]="selectedPaymentMethod">
                <label class="form-check-label fw-bold" for="bank">
                  <i class="bi bi-bank me-1"></i> Bank Transfer
                </label>
              </div>
            </div>
          </div>

          <div class="plans-grid">
            <div class="plan-card" *ngFor="let plan of availablePlans">
              <div class="plan-header">
                <h3>{{ plan.name }}</h3>
                <p class="plan-price">\${{ plan.price }}<span>/{{ plan.durationDays }} days</span></p>
              </div>
              <ul class="plan-features">
                <li><i class="bi bi-check-circle"></i> {{ plan.maxAds }} Listings</li>
                <li><i class="bi bi-check-circle"></i> {{ plan.durationDays }} days validity</li>
                <li *ngIf="plan.maxImages > 5"><i class="bi bi-star"></i> {{ plan.maxImages }} Images</li>
              </ul>
              <button class="btn-subscribe" 
                      *ngIf="currentSubscription?.packageId !== plan.id"
                      (click)="subscribe(plan.id)" 
                      [disabled]="currentSubscription?.packageId">
                {{ 'Subscribe' }}
              </button>
              
              <div *ngIf="currentSubscription?.packageId === plan.id" class="text-center">
                <div class="mb-3 text-success fw-bold">
                   <i class="bi bi-check-circle-fill me-1"></i> Subscribed
                </div>
                <div class="small text-muted mb-3">
                   Expires: {{ currentSubscription.endDate | date:'mediumDate' }}
                </div>
                <button class="btn btn-outline-danger w-100 rounded-pill" (click)="unsubscribe()">
                   Unsubscribe
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .page-container {
      max-width: 1200px;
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

    .current-plan {
      margin-bottom: 3rem;
    }

    .current-plan h2, .available-plans h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1a202c;
      margin-bottom: 1.5rem;
    }

    .plans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .plan-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      position: relative;
      transition: transform 0.3s ease;
    }

    .plan-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .plan-card.active {
      border: 2px solid #667eea;
    }

    .plan-badge {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .plan-header h3 {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1a202c;
      margin-bottom: 1rem;
    }

    .plan-price {
      font-size: 2rem;
      font-weight: 700;
      color: #667eea;
      margin-bottom: 1.5rem;
    }

    .plan-price span {
      font-size: 1rem;
      color: #718096;
      font-weight: 400;
    }

    .plan-features {
      list-style: none;
      padding: 0;
      margin-bottom: 1.5rem;
    }

    .plan-features li {
      padding: 0.5rem 0;
      color: #4a5568;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .plan-features i {
      color: #10b981;
      font-size: 1.125rem;
    }

    .btn-subscribe {
      width: 100%;
      padding: 0.75rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.3s ease;
    }

    .btn-subscribe:hover:not(:disabled) {
      transform: translateY(-2px);
    }

    .btn-subscribe:disabled {
      background: #cbd5e0;
      cursor: not-allowed;
    }
    .payment-option {
      cursor: pointer;
      transition: all 0.2s ease;
      flex: 1;
    }
    .payment-option:hover {
      border-color: #667eea !important;
    }
    .payment-option.active {
      border-color: #667eea !important;
      background: rgba(102, 126, 234, 0.05) !important;
    }
    .form-check-input {
      margin-top: 0.2rem;
    }
    @media (max-width: 768px) {
      .plans-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class SubscriptionComponent implements OnInit {
  menuItems: MenuItem[] = [];
  currentSubscription: any = null;
  availablePlans: any[] = [];
  userRole: string | null = null;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.userRole = this.authService.getRole();
    this.setMenuItems();
    this.loadSubscription();
    this.loadPlans();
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

  loadSubscription() {
    this.api.get<any>('subscriptions/my-subscription').subscribe({
      next: (data) => this.currentSubscription = data,
      error: (err) => console.error('Failed to load current subscription', err)
    });
  }

  loadPlans() {
    this.api.get<any[]>('subscriptions/packages').subscribe({
      next: (data) => this.availablePlans = data,
      error: (err) => {
        console.error('Failed to load plans', err);
      }
    });
  }

  selectedPaymentMethod: string = 'Card';

  subscribe(planId: number) {
    if (!this.selectedPaymentMethod) {
      alert('Please select a payment method');
      return;
    }

    const selectedPlan = this.availablePlans.find(p => p.id === planId);
    const baseRoute = this.userRole === 'Agent' ? '/agent' : '/seller';

    this.router.navigate([`${baseRoute}/payment`], {
      queryParams: {
        planId: planId,
        name: selectedPlan?.name,
        price: selectedPlan?.price,
        method: this.selectedPaymentMethod
      }
    });
  }

  unsubscribe() {
    if (confirm('Are you sure you want to unsubscribe? Your plan will be deactivated immediately.')) {
      this.api.post('subscriptions/unsubscribe', {}).subscribe({
        next: () => {
          alert('Unsubscribed successfully');
          this.currentSubscription = null;
          this.loadSubscription();
        },
        error: (err) => alert('Failed to unsubscribe')
      });
    }
  }
}
