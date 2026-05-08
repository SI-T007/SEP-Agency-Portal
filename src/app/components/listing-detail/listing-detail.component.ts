import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ListingService } from '../../services/listing.service';
import { MortgageCalculatorComponent } from '../mortgage-calculator/mortgage-calculator.component';
import { SettingsService } from '../../services/settings.service';
import { FormsModule } from '@angular/forms';
import { ImageSliderComponent } from '../shared/image-slider/image-slider.component';
import { ReviewService } from '../../services/review.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-listing-detail',
  standalone: true,
  imports: [CommonModule, MortgageCalculatorComponent, FormsModule, ImageSliderComponent, RouterLink],
  template: `
    <div class="property-detail-page bg-light min-vh-100" *ngIf="listing; else loading">
        <!-- Hero Gallery -->
        <div class="gallery-wrapper position-relative">
            <div class="main-image shadow-lg">
                <app-image-slider [images]="listing.images || []" style="height: 60vh; display: block;"></app-image-slider>
            </div>
            <div class="container gallery-overlay">
                <div class="badge-group mb-3">
                    <span class="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold me-2" *ngIf="listing.isFeatured">FEATURED</span>
                    <span class="badge px-3 py-2 rounded-pill fw-bold" 
                          [ngClass]="{'bg-success': listing.type === 0, 'bg-warning': listing.type === 1, 'bg-info': listing.type === 2}">
                        {{ (listing.type === 0 || listing.type === 'Buy') ? 'FOR BUY' : ((listing.type === 1 || listing.type === 'Sell') ? 'FOR SELL' : 'FOR RENT') }}
                    </span>
                </div>
            </div>
        </div>

        <div class="container py-5 mt-n5 position-relative z-2">
            <div class="row g-4">
                <!-- Left Column: Details -->
                <div class="col-lg-8">
                    <div class="bg-white p-5 rounded-4 shadow-sm mb-4">
                        <div class="d-flex justify-content-between align-items-start mb-4">
                            <div>
                                <h1 class="display-5 fw-bold mb-2">{{ listing.title }}</h1>
                                <p class="text-muted fs-5"><i class="bi bi-geo-alt me-2 text-primary"></i>{{ listing.city?.name }}, {{ listing.country?.name }}</p>
                            </div>
                            <div class="text-end">
                                <div class="h2 fw-bold text-primary mb-0">{{ listing.price | currency:currencySymbol:'symbol':'1.0-0' }}</div>
                                <span class="text-muted small">Estimated Price</span>
                            </div>
                        </div>

                        <hr class="my-5 opacity-10">

                        <h3 class="fw-bold mb-4">Property Description</h3>
                        <p class="lead text-muted lh-lg">{{ listing.description || 'No description available for this premium property.' }}</p>
                        
                        <div class="row mt-5 g-4 text-center">
                            <div class="col-md-3">
                                <div class="p-4 bg-light rounded-4">
                                    <i class="bi bi-house-door text-primary fs-3 d-block mb-2"></i>
                                    <span class="text-muted small fw-bold">CATEGORY</span>
                                    <div class="fw-bold">{{ listing.category?.name }}</div>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="p-4 bg-light rounded-4">
                                    <i class="bi bi-calendar3 text-primary fs-3 d-block mb-2"></i>
                                    <span class="text-muted small fw-bold">POSTED</span>
                                    <div class="fw-bold">{{ listing.createdAt | date:'MMM d, y' }}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Mortgage Calculator -->
                    <div class="mb-4">
                         <app-mortgage-calculator [initialPrice]="listing.price"></app-mortgage-calculator>
                    </div>

                    <!-- Similar Properties Section -->
                    <div class="mt-5 pt-4 border-top" *ngIf="similarListings && similarListings.length > 0">
                        <h3 class="fw-bold mb-4">Similar Properties You May Like</h3>
                        <div class="row g-4">
                            <div class="col-md-6" *ngFor="let item of similarListings">
                                <div class="card border-0 shadow-sm h-100 property-card overflow-hidden">
                                    <div class="position-relative" style="height: 200px;">
                                        <span class="badge position-absolute top-0 end-0 m-3 z-1" 
                                              [ngClass]="{'bg-success': item.type === 0 || item.type === 'Buy', 'bg-warning': item.type === 1 || item.type === 'Sell', 'bg-info': item.type === 2 || item.type === 'Rent'}">
                                            {{ (item.type === 0 || item.type === 'Buy') ? 'FOR BUY' : ((item.type === 1 || item.type === 'Sell') ? 'FOR SELL' : 'FOR RENT') }}
                                        </span>
                                        <app-image-slider [images]="item.images || []"></app-image-slider>
                                    </div>
                                    <div class="card-body p-4">
                                        <h5 class="fw-bold text-truncate cursor-pointer text-primary" [routerLink]="['/listing', item.id]">{{ item.title }}</h5>
                                        <div class="h4 fw-bold text-success mb-3">{{ item.price | currency:currencySymbol:'symbol':'1.0-0' }}</div>
                                         <p class="text-muted small mb-0"><i class="bi bi-geo-alt me-1"></i>{{ item.city?.name }}, {{ item.country?.name }}</p>
                                     </div>
                                 </div>
                             </div>
                         </div>
                     </div>

                    <!-- ⭐ Reviews & Ratings Section -->
                    <div class="mt-4 bg-white p-5 rounded-4 shadow-sm">
                        <h3 class="fw-bold mb-1">Reviews & Ratings</h3>
                        <div class="d-flex align-items-center gap-2 mb-4">
                            <ng-container *ngIf="reviews.length > 0">
                                <span class="text-warning">
                                    <i *ngFor="let s of getStars(getAverageRating())" class="bi" [class.bi-star-fill]="s === 'full'" [class.bi-star-half]="s === 'half'" [class.bi-star]="s === 'empty'"></i>
                                </span>
                                <span class="fw-bold text-warning">{{ getAverageRating() }}</span>
                                <span class="text-muted small">({{ reviews.length }} review{{ reviews.length !== 1 ? 's' : '' }})</span>
                            </ng-container>
                            <span class="text-muted small" *ngIf="reviews.length === 0">No reviews yet. Be the first!</span>
                        </div>

                        <!-- Review Cards -->
                        <div class="mb-4" *ngIf="reviews.length > 0">
                            <div class="border rounded-4 p-3 mb-3 bg-light" *ngFor="let review of reviews">
                                <div class="d-flex justify-content-between align-items-start mb-1">
                                    <div>
                                        <span class="fw-bold me-2">{{ review.reviewerName }}</span>
                                        <span class="text-warning">
                                            <i class="bi bi-star-fill" *ngFor="let s of [].constructor(review.rating)"></i>
                                            <i class="bi bi-star text-muted" *ngFor="let s of [].constructor(5 - review.rating)"></i>
                                        </span>
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <small class="text-muted">{{ review.createdAt | date:'MMM d, y' }}</small>
                                        <button class="btn btn-sm btn-outline-danger rounded-circle p-0" style="width:28px;height:28px;" *ngIf="canDeleteReview(review)" (click)="deleteReview(review.id)"><i class="bi bi-trash" style="font-size:0.75rem;"></i></button>
                                    </div>
                                </div>
                                <p class="text-secondary mb-0 small" *ngIf="review.comment">{{ review.comment }}</p>
                            </div>
                        </div>

                        <!-- Review Form (Logged In, Not Reviewed Yet) -->
                        <div class="bg-light p-4 rounded-4" *ngIf="isLoggedIn && !hasUserReviewed">
                            <h5 class="fw-bold mb-3">Leave a Review</h5>
                            <div class="mb-3">
                                <label class="text-muted small fw-bold d-block mb-1">YOUR RATING</label>
                                <span *ngFor="let n of [1,2,3,4,5]" style="cursor:pointer; font-size:1.8rem;"
                                    (mouseenter)="hoverRating = n" (mouseleave)="hoverRating = 0" (click)="selectedRating = n">
                                    <i class="bi text-warning" [class.bi-star-fill]="n <= (hoverRating || selectedRating)" [class.bi-star]="n > (hoverRating || selectedRating)"></i>
                                </span>
                                <span class="ms-2 text-muted small" *ngIf="selectedRating > 0">{{ selectedRating }}/5 stars</span>
                            </div>
                            <textarea class="form-control rounded-4 mb-3" rows="3" placeholder="Share your experience..." [(ngModel)]="reviewComment" name="reviewComment"></textarea>
                            <button class="btn btn-primary rounded-pill px-4 fw-bold" (click)="submitReview()" [disabled]="selectedRating === 0 || isSubmittingReview">
                                {{ isSubmittingReview ? 'Submitting...' : '⭐ Submit Review' }}
                            </button>
                            <div class="alert alert-danger mt-3 mb-0 py-2" *ngIf="reviewError">{{ reviewError }}</div>
                        </div>

                        <div class="alert alert-success mb-0 py-2" *ngIf="isLoggedIn && hasUserReviewed">
                            <i class="bi bi-check-circle me-2"></i>You have already reviewed this property.
                        </div>

                        <div class="text-center py-3" *ngIf="!isLoggedIn">
                            <i class="bi bi-star text-warning fs-2 d-block mb-2"></i>
                            <p class="text-muted mb-3">Login to leave a review</p>
                            <a routerLink="/login" class="btn btn-outline-primary rounded-pill px-4">Login to Review</a>
                        </div>
                    </div>

                </div>

                <!-- Right Column: Contact & Agent -->
                <div class="col-lg-4">
                    <div class="bg-white p-4 rounded-4 shadow-sm mb-4 sticky-top" style="top: 100px;">
                        <div class="text-center mb-4">
                            <div class="agent-avatar mb-3 mx-auto">
                                <i class="bi bi-person-circle display-1 text-primary"></i>
                            </div>
                            <h4 class="fw-bold mb-1">{{ listing.user?.fullName }}</h4>
                            <p class="text-muted small">Professional Agent</p>
                        </div>
                        
                        <form #inquiryForm="ngForm" (ngSubmit)="inquiryForm.valid && contactAgent()" class="contact-form mt-4">
                            <h5 class="fw-bold mb-3">Interested? Contact Agent</h5>
                            <div class="mb-3">
                                <input type="text" class="form-control rounded-pill px-4" placeholder="Your Name" 
                                       [(ngModel)]="inquiryModel.name" name="inquiryName" required #nameRef="ngModel"
                                       [class.is-invalid]="nameRef.invalid && nameRef.touched">
                                <div *ngIf="nameRef.invalid && nameRef.touched" class="text-danger small ms-3 mt-1">Name is required</div>
                            </div>
                            <div class="mb-3">
                                <input type="email" class="form-control rounded-pill px-4" placeholder="Your Email"
                                       [(ngModel)]="inquiryModel.email" name="inquiryEmail" required email #emailRef="ngModel"
                                       [class.is-invalid]="emailRef.invalid && emailRef.touched">
                                <div *ngIf="emailRef.invalid && emailRef.touched" class="text-danger small ms-3 mt-1">
                                    <span *ngIf="emailRef.errors?.['required']">Email is required</span>
                                    <span *ngIf="emailRef.errors?.['email']">Enter a valid email</span>
                                </div>
                            </div>
                            <div class="mb-3">
                                <textarea class="form-control rounded-4 px-4 py-3" rows="3" placeholder="I'm interested in this property..."
                                          [(ngModel)]="inquiryModel.message" name="inquiryMessage" required #msgRef="ngModel"
                                          [class.is-invalid]="msgRef.invalid && msgRef.touched"></textarea>
                                <div *ngIf="msgRef.invalid && msgRef.touched" class="text-danger small ms-3 mt-1">Message is required</div>
                            </div>
                            <button class="btn btn-primary btn-lg w-100 rounded-pill fw-bold shadow-sm" 
                                    type="submit" [disabled]="inquiryForm.invalid || isSubmittingInquiry">
                                {{ isSubmittingInquiry ? 'SENDING...' : 'SEND MESSAGE' }}
                            </button>
                        </form>

                        <div class="mt-4 pt-4 border-top d-flex justify-content-center gap-3">
                            <button class="btn btn-outline-secondary rounded-circle" style="width: 45px; height: 45px;">
                                <i class="bi bi-telephone"></i>
                            </button>
                            <button class="btn btn-outline-secondary rounded-circle" style="width: 45px; height: 45px;">
                                <i class="bi bi-whatsapp"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <ng-template #loading>
        <div class="text-center py-10">
            <div class="spinner-border text-primary" role="status"></div>
        </div>
    </ng-template>
  `
})
export class ListingDetailComponent implements OnInit {
  listing: any = null;
  similarListings: any[] = [];
  reviews: any[] = [];
  selectedRating = 0;
  hoverRating = 0;
  reviewComment = '';
  isSubmittingReview = false;
  reviewError = '';
  isLoggedIn = false;
  currentUserId = '';
  isAdmin = false;

  inquiryModel: any = { name: '', email: '', message: '' };
  isSubmittingInquiry = false;
  currencySymbol = '$';

  constructor(
    private route: ActivatedRoute,
    private listingService: ListingService,
    private settingsService: SettingsService,
    private reviewService: ReviewService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.settingsService.settings$.subscribe(s => this.currencySymbol = s.currencySymbol);
    this.isLoggedIn = this.authService.isAuthenticated();
    this.currentUserId = this.authService.getUserId() || '';
    this.isAdmin = this.authService.getRole() === 'Admin';

    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.listing = null;
        this.similarListings = [];
        this.reviews = [];

        this.listingService.getListing(id).subscribe({
          next: (data) => {
            this.listing = data;
            this.listingService.getSimilarListings(id).subscribe({
              next: (similarData) => { this.similarListings = similarData; },
              error: (err) => console.error('Failed to load similar listings', err)
            });
            this.loadReviews(id);
          },
          error: (err) => console.error('Failed to load primary listing', err)
        });
      }
    });
  }

  getTypeName(type: number): string {
    switch (type) {
      case 0: return 'Sale';
      case 2: return 'Rent';
      case 1: return 'Lease';
      default: return 'Unknown';
    }
  }

  loadReviews(listingId: number) {
    this.reviewService.getReviewsForListing(listingId).subscribe({
      next: (data) => { this.reviews = data; },
      error: (err) => console.error('Failed to load reviews', err)
    });
  }

  get hasUserReviewed(): boolean {
    return this.reviews.some(r => r.userId === this.currentUserId);
  }

  canDeleteReview(review: any): boolean {
    return this.isAdmin || review.userId === this.currentUserId;
  }

  getAverageRating(): string {
    if (!this.reviews.length) return '0.0';
    const avg = this.reviews.reduce((sum, r) => sum + r.rating, 0) / this.reviews.length;
    return avg.toFixed(1);
  }

  getStars(avgStr: string): string[] {
    const avg = parseFloat(avgStr);
    const stars: string[] = [];
    for (let i = 1; i <= 5; i++) {
      if (avg >= i) stars.push('full');
      else if (avg >= i - 0.5) stars.push('half');
      else stars.push('empty');
    }
    return stars;
  }

  submitReview() {
    if (this.selectedRating === 0) return;
    this.isSubmittingReview = true;
    this.reviewError = '';
    this.reviewService.submitReview({
      listingId: this.listing.id,
      rating: this.selectedRating,
      comment: this.reviewComment
    }).subscribe({
      next: (newReview) => {
        this.reviews.unshift(newReview);
        this.selectedRating = 0;
        this.reviewComment = '';
        this.isSubmittingReview = false;
      },
      error: (err) => {
        this.isSubmittingReview = false;
        this.reviewError = err?.error || 'Failed to submit review. Please try again.';
      }
    });
  }

  deleteReview(id: number) {
    if (!confirm('Delete this review?')) return;
    this.reviewService.deleteReview(id).subscribe({
      next: () => { this.reviews = this.reviews.filter(r => r.id !== id); },
      error: (err) => console.error('Delete failed', err)
    });
  }

  contactAgent() {
    if (!this.inquiryModel.name || !this.inquiryModel.email || !this.inquiryModel.message) {
      alert('Please fill in all fields');
      return;
    }
    this.isSubmittingInquiry = true;
    const inquiryData = { ...this.inquiryModel, listingId: this.listing.id };
    this.listingService.createInquiry(inquiryData).subscribe({
      next: () => {
        this.isSubmittingInquiry = false;
        alert('Your inquiry has been sent to the agent. They will contact you shortly.');
        this.inquiryModel = { name: '', email: '', message: '' };
      },
      error: (err: any) => {
        this.isSubmittingInquiry = false;
        console.error('Failed to send inquiry', err);
        alert('Failed to send inquiry. Please try again later.');
      }
    });
  }
}
