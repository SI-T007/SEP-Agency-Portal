import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-container">
      <div class="login-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      
      <div class="login-card">
        <div class="card-header">
          <div class="icon-wrapper">
            <i class="bi bi-building"></i>
          </div>
          <h2 class="card-title">Welcome Back</h2>
          <p class="card-subtitle">Sign in to your account</p>
        </div>

        <form #f="ngForm" (ngSubmit)="f.valid && onSubmit()" class="login-form">
          <div class="form-group">
            <label class="form-label">
              <i class="bi bi-envelope"></i>
              Email Address
            </label>
            <input 
              [(ngModel)]="loginData.email" 
              name="email" 
              type="email" 
              class="form-input"
              [class.is-invalid]="emailRef.invalid && emailRef.touched"
              placeholder="you@example.com"
              required email #emailRef="ngModel">
            <div *ngIf="emailRef.invalid && emailRef.touched" class="text-danger small mt-1">
              <span *ngIf="emailRef.errors?.['required']">Email is required</span>
              <span *ngIf="emailRef.errors?.['email']">Please enter a valid email</span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">
              <i class="bi bi-lock"></i>
              Password
            </label>
            <div class="password-input-wrapper">
              <input 
                [(ngModel)]="loginData.password" 
                name="password" 
                [type]="showPassword ? 'text' : 'password'" 
                class="form-input"
                [class.is-invalid]="passRef.invalid && passRef.touched"
                placeholder="••••••••"
                required minlength="6" #passRef="ngModel">
              <button type="button" class="toggle-password" (click)="togglePassword()" tabindex="-1">
                <i class="bi" [ngClass]="showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'"></i>
              </button>
            </div>
            <div *ngIf="passRef.invalid && passRef.touched" class="text-danger small mt-1">
              <span *ngIf="passRef.errors?.['required']">Password is required</span>
              <span *ngIf="passRef.errors?.['minlength']">Minimum 6 characters required</span>
            </div>
          </div>

          <div *ngIf="error" class="error-message">
            <i class="bi bi-exclamation-circle"></i>
            {{ error }}
          </div>

          <button type="submit" class="submit-btn" [disabled]="f.invalid">
            <span>Sign In</span>
            <i class="bi bi-arrow-right"></i>
          </button>
        </form>

        <div class="card-footer">
          <p>Don't have an account? 
            <a routerLink="/register" class="link">Create one</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      position: relative;
      overflow: hidden;
    }

    .login-background {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      z-index: 0;
    }

    .gradient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.6;
      animation: float 20s infinite ease-in-out;
    }

    .orb-1 {
      width: 400px;
      height: 400px;
      background: linear-gradient(45deg, #f093fb 0%, #f5576c 100%);
      top: -100px;
      left: -100px;
      animation-delay: 0s;
    }

    .orb-2 {
      width: 350px;
      height: 350px;
      background: linear-gradient(45deg, #4facfe 0%, #00f2fe 100%);
      bottom: -100px;
      right: -100px;
      animation-delay: 7s;
    }

    .orb-3 {
      width: 300px;
      height: 300px;
      background: linear-gradient(45deg, #43e97b 0%, #38f9d7 100%);
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      animation-delay: 14s;
    }

    @keyframes float {
      0%, 100% { transform: translate(0, 0) scale(1); }
      33% { transform: translate(30px, -30px) scale(1.1); }
      66% { transform: translate(-20px, 20px) scale(0.9); }
    }

    .login-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 440px;
      background: rgba(255, 255, 255, 0.95);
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem;
      color: white;
      box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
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

    .login-form {
      margin-bottom: 1.5rem;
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
      color: #667eea;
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
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      transform: translateY(-2px);
    }

    .form-input::placeholder {
      color: #cbd5e0;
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }

    .submit-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }

    .submit-btn:active {
      transform: translateY(0);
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
      color: #667eea;
      font-weight: 600;
      text-decoration: none;
      transition: color 0.3s ease;
    }

    .link:hover {
      color: #764ba2;
      text-decoration: underline;
    }

    @media (max-width: 640px) {
      .login-card {
        padding: 2rem 1.5rem;
      }

      .card-title {
        font-size: 1.5rem;
      }

      .icon-wrapper {
        width: 60px;
        height: 60px;
        font-size: 2rem;
      }

      .gradient-orb {
        filter: blur(60px);
      }
    }

    .password-input-wrapper {
      position: relative;
    }

    .toggle-password {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      color: #667eea;
      cursor: pointer;
      padding: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.3s ease;
      z-index: 2;
    }

    .toggle-password:hover {
      color: #764ba2;
    }

    .toggle-password:focus {
      outline: none;
    }
  `]
})
export class LoginComponent {
  error = '';
  showPassword = false;

  loginData = { email: '', password: '' };

  constructor(public auth: AuthService, private api: ApiService, private router: Router) { }

  ngOnInit() {
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.auth.login(this.loginData.email, this.loginData.password).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Welcome Back!',
          text: 'Login successful.',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          const role = this.auth.getRole();
          // Redirect based on role
          switch (role) {
            case 'Admin':
              this.router.navigate(['/admin/dashboard']);
              break;
            case 'Agent':
              this.router.navigate(['/agent/dashboard']);
              break;
            case 'Seller':
              this.router.navigate(['/seller/dashboard']);
              break;
            default:
              this.router.navigate(['/']);
          }
        });
      },
      error: (err) => {
        this.error = 'Invalid email or password';
        Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: this.error,
          confirmButtonColor: '#fc8181'
        });
        console.error(err);
      }
    });
  }
}
