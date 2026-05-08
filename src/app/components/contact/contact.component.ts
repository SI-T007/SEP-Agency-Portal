import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="contact-page">
      <div class="hero-sub bg-primary text-white py-5 text-center" *ngIf="!isSection">
        <div class="container py-4">
          <h1 class="display-4 fw-bold">Get In Touch</h1>
          <p class="lead">We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </div>
      </div>

      <div class="container py-5">
        <div class="row g-5">
          <div class="col-lg-7">
            <div class="bg-white p-5 rounded-4 shadow-sm border">
              <h2 class="fw-bold mb-4">Send us a message</h2>
              
              <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
                {{ successMessage }}
                <button type="button" class="btn-close" (click)="successMessage = ''"></button>
              </div>
              
              <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show" role="alert">
                {{ errorMessage }}
                <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
              </div>
              
              <form (ngSubmit)="submit()" #contactForm="ngForm">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-bold small text-muted">FULL NAME</label>
                    <input type="text" class="form-control rounded-pill px-4 py-2" [(ngModel)]="model.name" name="name" 
                           required #nameRef="ngModel" [class.is-invalid]="nameRef.invalid && nameRef.touched">
                    <div *ngIf="nameRef.invalid && nameRef.touched" class="text-danger small ms-2 mt-1">Name is required</div>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label fw-bold small text-muted">EMAIL ADDRESS</label>
                    <input type="email" class="form-control rounded-pill px-4 py-2" [(ngModel)]="model.email" name="email" 
                           required email #emailRef="ngModel" [class.is-invalid]="emailRef.invalid && emailRef.touched">
                    <div *ngIf="emailRef.invalid && emailRef.touched" class="text-danger small ms-2 mt-1">
                      <span *ngIf="emailRef.errors?.['required']">Email is required</span>
                      <span *ngIf="emailRef.errors?.['email']">Enter a valid email</span>
                    </div>
                  </div>
                  <div class="col-12">
                    <label class="form-label fw-bold small text-muted">MESSAGE</label>
                    <textarea class="form-control rounded-4 px-4 py-3" rows="5" [(ngModel)]="model.message" name="message" 
                              required #msgRef="ngModel" [class.is-invalid]="msgRef.invalid && msgRef.touched"></textarea>
                    <div *ngIf="msgRef.invalid && msgRef.touched" class="text-danger small ms-2 mt-1">Message cannot be empty</div>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary btn-lg mt-4 px-5 rounded-pill fw-bold" [disabled]="!contactForm.valid || submitting">
                  {{ submitting ? 'SENDING...' : 'SEND MESSAGE' }}
                </button>
              </form>
            </div>
          </div>

          <div class="col-lg-5">
              <div class="p-4 rounded-4 bg-light h-100">
                <h2 class="fw-bold mb-4">Contact Information</h2>
                <div class="mb-4 d-flex align-items-center">
                    <div class="icon-box me-3"><i class="bi bi-geo-alt text-primary fs-3"></i></div>
                    <div>
                        <h5 class="mb-0 fw-bold">Visit Us</h5>
                        <p class="text-muted mb-0">123 Real Estate St, New York, NY 10001</p>
                    </div>
                </div>
                <div class="mb-4 d-flex align-items-center">
                    <div class="icon-box me-3"><i class="bi bi-telephone text-primary fs-3"></i></div>
                    <div>
                        <h5 class="mb-0 fw-bold">Call Us</h5>
                        <p class="text-muted mb-0">+1 (555) 123-4567</p>
                    </div>
                </div>
                <div class="mb-4 d-flex align-items-center">
                    <div class="icon-box me-3"><i class="bi bi-envelope text-primary fs-3"></i></div>
                    <div>
                        <h5 class="mb-0 fw-bold">Email Us</h5>
                        <p class="text-muted mb-0">info&#64;realtorsportal.com</p>
                    </div>
                </div>

                <div class="mt-5">
                    <h5 class="fw-bold mb-3">Follow Us</h5>
                    <div class="d-flex gap-3">
                        <a href="#" class="social-btn"><i class="bi bi-facebook"></i></a>
                        <a href="#" class="social-btn"><i class="bi bi-twitter-x"></i></a>
                        <a href="#" class="social-btn"><i class="bi bi-instagram"></i></a>
                        <a href="#" class="social-btn"><i class="bi bi-linkedin"></i></a>
                    </div>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hero-sub { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important; }
    .icon-box { width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: white; border-radius: 12px; }
    .social-btn { width: 40px; height: 40px; background: white; color: #667eea; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; transition: 0.3s; text-decoration: none; }
    .social-btn:hover { background: #667eea; color: white; transform: translateY(-3px); }
    .form-control:focus { border-color: #667eea; box-shadow: none; }
  `]
})
export class ContactComponent {
  @Input() isSection: boolean = false;
  model = { name: '', email: '', message: '' };
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(private api: ApiService) { }

  submit() {
    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.api.post('contact', this.model).subscribe({
      next: (response: any) => {
        this.successMessage = response.message || 'Thank you for your message! Our team will get back to you shortly.';
        this.model = { name: '', email: '', message: '' };
        this.submitting = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to send message. Please try again later.';
        this.submitting = false;
      }
    });
  }
}
