import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="register-container">
      <div class="register-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
      </div>
      
      <div class="register-card">
        <div class="card-header">
          <div class="icon-wrapper">
            <i class="bi bi-person-plus"></i>
          </div>
          <h2 class="card-title">Create Account</h2>
          <p class="card-subtitle">Join our realtors community</p>
        </div>

        <form #f="ngForm" (ngSubmit)="f.valid && onSubmit()" class="register-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">
                <i class="bi bi-person"></i>
                Full Name
              </label>
              <input [(ngModel)]="model.fullName" name="fullName" type="text" class="form-input" 
                     placeholder="John Doe" required #nameRef="ngModel" [class.is-invalid]="nameRef.invalid && nameRef.touched">
              <div *ngIf="nameRef.invalid && nameRef.touched" class="text-danger small mt-1">Full Name is required</div>
            </div>

            <div class="form-group">
              <label class="form-label">
                <i class="bi bi-telephone"></i>
                Phone
              </label>
              <input [(ngModel)]="model.phone" name="phone" type="text" class="form-input" 
                     placeholder="+1 234 567 8900" required #phoneRef="ngModel" [class.is-invalid]="phoneRef.invalid && phoneRef.touched">
              <div *ngIf="phoneRef.invalid && phoneRef.touched" class="text-danger small mt-1">Phone is required</div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">
              <i class="bi bi-envelope"></i>
              Email Address
            </label>
            <input [(ngModel)]="model.email" name="email" type="email" class="form-input" 
                   placeholder="you@example.com" required email #emailRef="ngModel" [class.is-invalid]="emailRef.invalid && emailRef.touched">
            <div *ngIf="emailRef.invalid && emailRef.touched" class="text-danger small mt-1">
              <span *ngIf="emailRef.errors?.['required']">Email is required</span>
              <span *ngIf="emailRef.errors?.['email']">Enter a valid email</span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">
                <i class="bi bi-lock"></i>
                Password
              </label>
              <input [(ngModel)]="model.password" name="password" type="password" class="form-input" 
                     placeholder="••••••••" required minlength="6" #passRef="ngModel" [class.is-invalid]="passRef.invalid && passRef.touched">
              <div *ngIf="passRef.invalid && passRef.touched" class="text-danger small mt-1">
                <span *ngIf="passRef.errors?.['required']">Password is required</span>
                <span *ngIf="passRef.errors?.['minlength']">Min 6 characters</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">
                <i class="bi bi-shield-lock"></i>
                Confirm
              </label>
              <input [(ngModel)]="confirmPassword" name="confirmPassword" type="password" class="form-input" 
                     placeholder="••••••••" required #confRef="ngModel" [class.is-invalid]="(confRef.invalid || confirmPassword !== model.password) && confRef.touched">
              <div *ngIf="confRef.touched && confirmPassword !== model.password" class="text-danger small mt-1">Passwords do not match</div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">
              <i class="bi bi-briefcase"></i>
              I am a
            </label>
            <div class="role-selector">
              <label class="role-option" [class.active]="model.role === 1">
                <input type="radio" [(ngModel)]="model.role" name="role" [value]="1">
                <div class="role-card">
                  <i class="bi bi-building"></i>
                  <span>Real Estate Agent</span>
                </div>
              </label>
              <label class="role-option" [class.active]="model.role === 2">
                <input type="radio" [(ngModel)]="model.role" name="role" [value]="2">
                <div class="role-card">
                  <i class="bi bi-house"></i>
                  <span>Private Seller</span>
                </div>
              </label>
            </div>
          </div>
          
          <div *ngIf="model.role === 1" class="agent-fields" [@slideIn]>
            <div class="form-group">
              <label class="form-label">
                <i class="bi bi-building-check"></i>
                Company Name (Optional)
              </label>
              <input [(ngModel)]="model.companyName" name="companyName" type="text" class="form-input" placeholder="Your Company">
            </div>
          </div>

          <div *ngIf="error" class="error-message">
            <i class="bi bi-exclamation-circle"></i>
            {{ error }}
          </div>

          <div class="registration-plans mb-4 p-3 rounded-4 bg-light">
            <h6 class="fw-bold mb-3 small text-muted text-uppercase">Registration Benefits</h6>
            <div class="row g-2">
              <div class="col-6">
                <div class="p-2 border rounded-3 bg-white text-center">
                  <div class="fw-bold text-primary">Free</div>
                  <div class="small text-muted">Basic Listing</div>
                </div>
              </div>
              <div class="col-6">
                <div class="p-2 border rounded-3 bg-white text-center">
                  <div class="fw-bold text-success">Premium</div>
                  <div class="small text-muted">Featured Ads</div>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" class="submit-btn" [disabled]="f.invalid || model.password !== confirmPassword">
            <span>Create Account</span>
            <i class="bi bi-arrow-right"></i>
          </button>
        </form>

        <div class="card-footer">
          <p>Already have an account? 
            <a routerLink="/login" class="link">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
      position: relative;
      overflow: hidden;
    }

    .register-background {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      z-index: 0;
    }

    .gradient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.5;
      animation: float 25s infinite ease-in-out;
    }

    .orb-1 {
      width: 500px;
      height: 500px;
      background: linear-gradient(45deg, #fa709a 0%, #fee140 100%);
      top: -150px;
      right: -150px;
    }

    .orb-2 {
      width: 400px;
      height: 400px;
      background: linear-gradient(45deg, #30cfd0 0%, #330867 100%);
      bottom: -100px;
      left: -100px;
      animation-delay: 10s;
    }

    @keyframes float {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      33% { transform: translate(40px, -40px) rotate(120deg); }
      66% { transform: translate(-30px, 30px) rotate(240deg); }
    }

    .register-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 580px;
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(20px);
      border-radius: 24px;
      padding: 2.5rem;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.6s ease-out;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .card-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .icon-wrapper {
      width: 80px;
      height: 80px;
      margin: 0 auto 1rem;
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem;
      color: white;
      box-shadow: 0 10px 30px rgba(17, 153, 142, 0.4);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }

    .card-title {
      font-size: 1.875rem;
      font-weight: 700;
      color: #1a202c;
      margin-bottom: 0.5rem;
    }

    .card-subtitle {
      color: #718096;
      font-size: 0.95rem;
    }

    .register-form {
      margin-bottom: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: #2d3748;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    .form-label i {
      color: #11998e;
    }

    .form-input {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: white;
    }

    .form-input:focus {
      outline: none;
      border-color: #11998e;
      box-shadow: 0 0 0 3px rgba(17, 153, 142, 0.1);
      transform: translateY(-2px);
    }

    .role-selector {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .role-option {
      cursor: pointer;
    }

    .role-option input[type="radio"] {
      display: none;
    }

    .role-card {
      padding: 1.25rem;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      text-align: center;
      transition: all 0.3s ease;
      background: white;
    }

    .role-card i {
      font-size: 2rem;
      color: #718096;
      margin-bottom: 0.5rem;
      display: block;
      transition: all 0.3s ease;
    }

    .role-card span {
      font-size: 0.875rem;
      font-weight: 600;
      color: #4a5568;
      display: block;
    }

    .role-option.active .role-card {
      border-color: #11998e;
      background: linear-gradient(135deg, rgba(17, 153, 142, 0.1) 0%, rgba(56, 239, 125, 0.1) 100%);
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(17, 153, 142, 0.2);
    }

    .role-option.active .role-card i {
      color: #11998e;
      transform: scale(1.1);
    }

    .role-option.active .role-card span {
      color: #11998e;
    }

    .agent-fields {
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        max-height: 0;
      }
      to {
        opacity: 1;
        max-height: 200px;
      }
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.875rem;
      background: #fff5f5;
      border: 1px solid #fc8181;
      border-radius: 12px;
      color: #c53030;
      font-size: 0.875rem;
      margin-bottom: 1rem;
      animation: shake 0.5s;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-10px); }
      75% { transform: translateX(10px); }
    }

    .submit-btn {
      width: 100%;
      padding: 1rem;
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(17, 153, 142, 0.4);
    }

    .submit-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(17, 153, 142, 0.6);
    }

    .submit-btn i {
      transition: transform 0.3s ease;
    }

    .submit-btn:hover i {
      transform: translateX(5px);
    }

    .card-footer {
      text-align: center;
      padding-top: 1.5rem;
      border-top: 1px solid #e2e8f0;
      color: #718096;
      font-size: 0.9rem;
    }

    .link {
      color: #11998e;
      font-weight: 600;
      text-decoration: none;
      transition: color 0.3s ease;
    }

    .link:hover {
      color: #38ef7d;
      text-decoration: underline;
    }

    @media (max-width: 640px) {
      .register-card {
        padding: 2rem 1.5rem;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .role-selector {
        grid-template-columns: 1fr;
      }

      .card-title {
        font-size: 1.5rem;
      }

      .icon-wrapper {
        width: 60px;
        height: 60px;
        font-size: 2rem;
      }
    }
  `]
})
export class RegisterComponent {
  model = {
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: 2,
    companyName: ''
  };
  confirmPassword = '';
  error = '';

  constructor(private authService: AuthService, private router: Router) { }

  onSubmit() {
    this.authService.register(this.model).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Welcome!',
          text: 'Registration successful! Please login.',
          confirmButtonColor: '#11998e'
        }).then(() => {
          this.router.navigate(['/login']);
        });
      },
      error: (err) => {
        this.error = err.error?.message || 'Registration failed';
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: this.error,
          confirmButtonColor: '#fc8181'
        });
        console.error(err);
      }
    });
  }
}
