import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { DashboardLayoutComponent, MenuItem } from '../../dashboard-layout/dashboard-layout.component';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, DashboardLayoutComponent],
  template: `
    <app-dashboard-layout [menuItems]="menuItems">
      <div class="payment-container py-5">
        <div class="row justify-content-center">
          <div class="col-lg-7">
            <div class="card border-0 shadow-lg rounded-4 overflow-hidden">
              <div class="bg-primary p-4 text-white text-center" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                <h2 class="fw-bold mb-0">Secure Checkout</h2>
                <p class="mb-0 opacity-75">Complete your subscription for {{ packageName }}</p>
              </div>
              <div class="card-body p-5">
                <form #paymentForm="ngForm" (ngSubmit)="paymentForm.valid && processPayment()">
                <div class="order-summary mb-5 p-4 rounded-4 bg-light d-flex justify-content-between align-items-center border">
                  <div>
                    <h5 class="fw-bold mb-0 text-dark">{{ packageName }}</h5>
                    <small class="text-muted text-uppercase tracking-wider">Subscription Plan</small>
                  </div>
                  <div class="text-end">
                    <h3 class="fw-bold mb-0 text-primary">\${{ price }}</h3>
                    <small class="text-muted">One-time payment</small>
                  </div>
                </div>

                <div class="method-selector mb-5">
                  <label class="form-label fw-bold small text-muted mb-3 text-uppercase tracking-wider">Select Payment Method</label>
                  <div class="d-flex gap-2">
                    <div class="method-card flex-fill p-3 border rounded-4 text-center cursor-pointer" 
                         [class.active]="method === 'Card'" (click)="method = 'Card'">
                      <i class="bi bi-credit-card-2-front fs-3 mb-1 d-block"></i>
                      <span class="small fw-bold">Card</span>
                    </div>
                    <div class="method-card flex-fill p-3 border rounded-4 text-center cursor-pointer" 
                         [class.active]="method === 'PayPal'" (click)="method = 'PayPal'">
                      <i class="bi bi-paypal fs-3 mb-1 d-block"></i>
                      <span class="small fw-bold">PayPal</span>
                    </div>
                    <div class="method-card flex-fill p-3 border rounded-4 text-center cursor-pointer" 
                         [class.active]="method === 'Bank'" (click)="method = 'Bank'">
                      <i class="bi bi-bank fs-3 mb-1 d-block"></i>
                      <span class="small fw-bold">Bank</span>
                    </div>
                  </div>
                </div>

                <!-- Simulation Fields -->
                <div class="payment-fields animate-in mb-5" [ngSwitch]="method">
                  
                  <!-- Card Fields -->
                  <div *ngSwitchCase="'Card'">
                    <div class="mb-3">
                      <label class="form-label small fw-bold text-muted">CARDHOLDER NAME</label>
                      <input type="text" class="form-control rounded-3" placeholder="John Doe" 
                             name="cardName" [(ngModel)]="paymentData.cardName" required #cardNameRef="ngModel"
                             [class.is-invalid]="cardNameRef.invalid && cardNameRef.touched">
                      <div *ngIf="cardNameRef.invalid && cardNameRef.touched" class="text-danger small mt-1">Required</div>
                    </div>
                    <div class="row g-3">
                      <div class="col-12">
                        <label class="form-label small fw-bold text-muted">CARD NUMBER</label>
                        <input type="text" class="form-control rounded-3" placeholder="0000 0000 0000 0000" 
                               name="cardNumber" [(ngModel)]="paymentData.cardNumber" required minlength="16" #cardNumberRef="ngModel"
                               [class.is-invalid]="cardNumberRef.invalid && cardNumberRef.touched">
                        <div *ngIf="cardNumberRef.invalid && cardNumberRef.touched" class="text-danger small mt-1">16 digits required</div>
                      </div>
                      <div class="col-6">
                        <label class="form-label small fw-bold text-muted">EXPIRY</label>
                        <input type="text" class="form-control rounded-3" placeholder="MM/YY" 
                               name="expiry" [(ngModel)]="paymentData.expiry" required #expiryRef="ngModel"
                               [class.is-invalid]="expiryRef.invalid && expiryRef.touched">
                      </div>
                      <div class="col-6">
                        <label class="form-label small fw-bold text-muted">CVV</label>
                        <input type="password" class="form-control rounded-3" placeholder="***" 
                               name="cvv" [(ngModel)]="paymentData.cvv" required minlength="3" #cvvRef="ngModel"
                               [class.is-invalid]="cvvRef.invalid && cvvRef.touched">
                      </div>
                    </div>
                  </div>

                  <!-- PayPal Fields -->
                  <div *ngSwitchCase="'PayPal'">
                    <div class="mb-3">
                      <label class="form-label small fw-bold text-muted">PAYPAL EMAIL ADDRESS</label>
                      <div class="input-group">
                        <span class="input-group-text bg-white"><i class="bi bi-envelope text-primary"></i></span>
                        <input type="email" class="form-control border-start-0 rounded-end-3" placeholder="your-paypal-email@example.com" 
                               name="paypalEmail" [(ngModel)]="paymentData.paypalEmail" required email #pEmailRef="ngModel"
                               [class.is-invalid]="pEmailRef.invalid && pEmailRef.touched">
                      </div>
                      <div *ngIf="pEmailRef.invalid && pEmailRef.touched" class="text-danger small mt-1">Enter valid PayPal email</div>
                    </div>
                    <p class="small text-muted mt-2"><i class="bi bi-info-circle me-1"></i> You will be redirected to PayPal to authorize this payment after confirmation.</p>
                  </div>

                  <!-- Bank Fields -->
                  <div *ngSwitchCase="'Bank'">
                    <div class="mb-3">
                      <label class="form-label small fw-bold text-muted">ACCOUNT HOLDER NAME</label>
                      <input type="text" class="form-control rounded-3" placeholder="Full Legal Name" 
                             name="bankName" [(ngModel)]="paymentData.bankHolderName" required #bhRef="ngModel"
                             [class.is-invalid]="bhRef.invalid && bhRef.touched">
                    </div>
                    <div class="mb-3">
                      <label class="form-label small fw-bold text-muted">IBAN / ACCOUNT NUMBER</label>
                      <div class="input-group">
                        <span class="input-group-text bg-white"><i class="bi bi-hash text-primary"></i></span>
                        <input type="text" class="form-control border-start-0 rounded-end-3" placeholder="PK00 XXXX 0000 0000 0000 0000" 
                               name="iban" [(ngModel)]="paymentData.iban" required #ibanRef="ngModel"
                               [class.is-invalid]="ibanRef.invalid && ibanRef.touched">
                      </div>
                    </div>
                    <div class="mb-3">
                      <label class="form-label small fw-bold text-muted">BANK NAME</label>
                      <input type="text" class="form-control rounded-3" placeholder="e.g. HBL, Alfalah, Standard Chartered" 
                             name="bankInstance" [(ngModel)]="paymentData.bankInstance" required #biRef="ngModel"
                             [class.is-invalid]="biRef.invalid && biRef.touched">
                    </div>
                  </div>
                </div>

                <div class="simulation-note p-3 rounded-4 bg-primary-subtle border border-primary-subtle mb-4">
                  <div class="d-flex align-items-center">
                    <i class="bi bi-info-circle-fill text-primary fs-5 me-3"></i>
                    <p class="small text-primary-emphasis mb-0">Payment verification is skipped in this simulator. No real charges will be applied.</p>
                  </div>
                </div>

                <button type="submit" class="btn btn-primary btn-lg w-100 rounded-pill fw-bold shadow-sm py-3 mb-3" [disabled]="paymentForm.invalid || processing">
                  <span *ngIf="!processing">CONFIRM PAYMENT</span>
                  <span *ngIf="processing"><i class="bi bi-arrow-repeat spin me-2"></i>SIMULATING...</span>
                </button>
                <button type="button" class="btn btn-link w-100 text-decoration-none text-muted" (click)="cancel()">Back to Plans</button>
                </form>
              </div>
            </div>
            <div class="text-center mt-4">
              <p class="text-muted small"><i class="bi bi-shield-lock me-1"></i> Sandbox / Simulator Environment</p>
            </div>
          </div>
        </div>
      </div>
    </app-dashboard-layout>
  `,
  styles: [`
    .payment-container { max-width: 1000px; margin: 0 auto; }
    .order-summary { background: #f8faff !important; }
    .method-card { cursor: pointer; transition: 0.3s; background: white; border: 1px solid #edf2f7 !important; }
    .method-card:hover { border-color: #667eea !important; }
    .method-card.active { border-color: #667eea !important; background: #f0f4ff; color: #667eea; border-width: 2px !important; }
    .simulation-note { background-color: rgba(102, 126, 234, 0.1) !important; border-color: rgba(102, 126, 234, 0.2) !important; }
    .form-control:focus { border-color: #667eea; box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.15); }
    .spin { display: inline-block; animation: rotate 1s linear infinite; }
    @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .animate-in { animation: fadeIn 0.3s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class PaymentComponent implements OnInit {
  menuItems: MenuItem[] = [];
  planId: number = 0;
  packageName: string = '';
  price: number = 0;
  method: string = 'Card';
  processing: boolean = false;
  paymentData: any = {
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    paypalEmail: '',
    bankHolderName: '',
    iban: '',
    bankInstance: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.planId = +params['planId'];
      this.packageName = params['name'];
      this.price = +params['price'];
      this.method = params['method'] || 'Card';

      if (!this.planId) {
        this.router.navigate(['/']);
      }
    });

    this.setMenuItems();
  }

  setMenuItems() {
    const role = this.authService.getRole();
    const baseRoute = role === 'Agent' ? '/agent' : '/seller';
    this.menuItems = [
      { icon: 'bi-speedometer2', label: 'Dashboard', route: `${baseRoute}/dashboard` },
      { icon: 'bi-house-door', label: 'My Listings', route: `${baseRoute}/listings` },
      { icon: 'bi-envelope', label: 'Inquiries', route: `${baseRoute}/inquiries` },
      { icon: 'bi-credit-card', label: 'Subscription', route: `${baseRoute}/subscription` },
      { icon: 'bi-person', label: 'Profile', route: `${baseRoute}/profile` }
    ];
  }

  processPayment() {
    this.processing = true;

    // In a real app, we would integrate Stripe/PayPal here
    // For now, we proceed to subscribe API after 'processing'
    setTimeout(() => {
      this.api.post('subscriptions/subscribe', this.planId).subscribe({
        next: (res: any) => {
          this.processing = false;
          alert('Payment Successful! You are now subscribed.');
          const role = this.authService.getRole();
          this.router.navigate([role === 'Agent' ? '/agent/subscription' : '/seller/subscription']);
        },
        error: (err) => {
          this.processing = false;
          alert(err.error?.message || 'Payment processing failed. Please try again.');
        }
      });
    }, 2000);
  }

  cancel() {
    const role = this.authService.getRole();
    this.router.navigate([role === 'Agent' ? '/agent/subscription' : '/seller/subscription']);
  }
}
