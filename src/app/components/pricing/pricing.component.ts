import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="pricing-page py-5" [ngClass]="{'bg-light min-vh-100 py-10': !isSection}">
      <div class="container">
        <div class="text-center mb-5" *ngIf="!isSection">
          <h1 class="display-4 fw-bold mb-3">Choose Your Plan</h1>
          <p class="lead text-muted mx-auto" style="max-width: 600px;">
            Select the best plan for your needs and start posting your premium property listings today.
          </p>
        </div>

        <div class="row g-4 justify-content-center mt-4">
          <div class="col-lg-4" *ngFor="let plan of plans">
            <div class="pricing-card h-100 p-4 border-0 shadow-sm rounded-4 text-center"
                 [ngClass]="{'featured border border-primary border-3': plan.price > 0}">
              <div class="plan-badge mb-3" *ngIf="plan.price > 0">RECOMMENDED</div>
              <h2 class="h3 fw-bold mb-4">{{ plan.name }}</h2>
              <div class="price mb-4">
                <span class="h1 fw-bold text-primary">{{ plan.price | currency:currencySymbol:'symbol':'1.0-0' }}</span>
                <span class="text-muted">/{{ plan.durationDays }} days</span>
              </div>
              
              <ul class="list-unstyled mb-5 text-start px-3">
                <li class="mb-3">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  {{ plan.maxAds }} Property Listings
                </li>
                <li class="mb-3">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  {{ plan.maxImages }} Images per Listing
                </li>
                <li class="mb-3">
                  <i class="bi bi-check-circle-fill text-success me-2"></i>
                  {{ plan.durationDays }} Days Validity
                </li>
                <li class="mb-3" [ngClass]="{'text-muted opacity-50': plan.price === 0}">
                  <i class="bi bi-star-fill text-warning me-2" *ngIf="plan.price > 0"></i>
                  <i class="bi bi-x-circle text-danger me-2" *ngIf="plan.price === 0"></i>
                  Featured Property Ads
                </li>
                <li class="mb-3" [ngClass]="{'text-muted opacity-50': plan.price === 0}">
                  <i class="bi bi-headset text-primary me-2" *ngIf="plan.price > 0"></i>
                  <i class="bi bi-x-circle text-danger me-2" *ngIf="plan.price === 0"></i>
                  Priority Support
                </li>
              </ul>

              <button [routerLink]="['/register']" class="btn btn-lg w-100 rounded-pill fw-bold shadow-sm mt-auto"
                      [ngClass]="plan.price > 0 ? 'btn-primary' : 'btn-outline-primary'">
                {{ plan.price > 0 ? 'GO PREMIUM' : 'GET STARTED' }}
              </button>
            </div>
          </div>
        </div>

        <div class="text-center mt-10">
            <p class="text-muted mb-0">Need a custom plan for your agency? <a href="#" class="text-primary fw-bold">Contact Us</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pricing-card {
      transition: all 0.3s ease;
      background: white;
      position: relative;
    }
    .pricing-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 20px 40px rgba(0,0,0,0.1) !important;
    }
    .pricing-card.featured {
      background: #f8faff;
    }
    .plan-badge {
      display: inline-block;
      padding: 0.5rem 1.25rem;
      background: #667eea;
      color: white;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 1px;
    }
    .price .h1 {
      font-size: 3.5rem;
    }
    .bi-check-circle-fill {
      font-size: 1.25rem;
    }
  `]
})
export class PricingComponent implements OnInit {
  @Input() isSection: boolean = false;
  plans: any[] = [];
  currencySymbol = '$';

  constructor(
    private api: ApiService,
    private settingsService: SettingsService
  ) { }

  ngOnInit() {
    this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
    this.api.get<any[]>('subscriptions/packages').subscribe({
      next: (data) => this.plans = data,
      error: (err) => console.error(err)
    });
  }
}
