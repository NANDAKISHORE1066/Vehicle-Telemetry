import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeToggleComponent } from '../../components/layout/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ThemeToggleComponent],
  template: `
    <div class="auth-container">
      <!-- Theme Toggle -->
      <div class="theme-toggle-wrapper">
        <app-theme-toggle></app-theme-toggle>
      </div>

      <!-- Animated Car (shown on login) -->
      <div class="car-animation" [class.move-up]="carAnimating"></div>

      <div class="auth-box glass-effect">
        <div class="auth-header">
          <!-- Combined Vehicle Images -->
          <div class="vehicle-showcase">
            <svg class="vehicle-svg car" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 17h14v2h-14v-2z"/>
              <path d="M4 12l3-7h10l3 7v5h-16v-5z"/>
              <circle cx="7" cy="17" r="2"/>
              <circle cx="17" cy="17" r="2"/>
            </svg>
            <svg class="vehicle-svg bike" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="5" cy="18" r="3"/>
              <circle cx="19" cy="18" r="3"/>
              <path d="M5 18L12 5L19 18"/>
              <line x1="12" y1="5" x2="12" y2="12"/>
            </svg>
            <svg class="vehicle-svg truck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="1" y="6" width="15" height="10"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
          <h2>{{ isLogin ? 'Welcome Back' : 'Create Account' }}</h2>
          <p>{{ isLogin ? 'Sign in to access your dashboard' : 'Register to monitor your vehicle' }}</p>
        </div>

        <!-- Login Form -->
        <form *ngIf="isLogin" (ngSubmit)="onLogin()" class="auth-form">
          <div class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Username
            </label>
            <input 
              type="text" 
              [(ngModel)]="loginData.username" 
              name="username"
              placeholder="Enter username"
              class="form-input glass-effect"
              required
              [disabled]="loading">
          </div>

          <div class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Password
            </label>
            <input 
              type="password" 
              [(ngModel)]="loginData.password" 
              name="password"
              placeholder="Enter password"
              class="form-input glass-effect"
              required
              [disabled]="loading">
          </div>

          <div *ngIf="error" class="error-message glass-effect">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            {{ error }}
          </div>

          <div *ngIf="success" class="success-message glass-effect">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            {{ success }}
          </div>

          <button type="submit" class="btn-auth glass-effect" [disabled]="loading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            <span *ngIf="!loading">Sign In</span>
            <span *ngIf="loading">Signing in...</span>
          </button>
        </form>

        <!-- Register Form -->
        <form *ngIf="!isLogin" (ngSubmit)="onRegister()" class="auth-form">
          <div class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Username
            </label>
            <input 
              type="text" 
              [(ngModel)]="registerData.username" 
              name="reg-username"
              placeholder="Choose a username"
              class="form-input glass-effect"
              required
              [disabled]="loading">
          </div>

          <div class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Password
            </label>
            <input 
              type="password" 
              [(ngModel)]="registerData.password" 
              name="reg-password"
              placeholder="Choose a password"
              class="form-input glass-effect"
              required
              [disabled]="loading">
            <div class="password-requirements">
              <small>Password must be at least 8 characters with:</small>
              <ul>
                <li [class.valid]="hasUpperCase(registerData.password)">One uppercase letter</li>
                <li [class.valid]="hasLowerCase(registerData.password)">One lowercase letter</li>
                <li [class.valid]="hasNumber(registerData.password)">One number</li>
                <li [class.valid]="hasSpecialChar(registerData.password)">One special character</li>
              </ul>
            </div>
          </div>

          <div class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              Email
            </label>
            <input 
              type="email" 
              [(ngModel)]="registerData.email" 
              name="reg-email"
              placeholder="your.email@example.com"
              class="form-input glass-effect"
              required
              [disabled]="loading">
          </div>

          <div class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              Role
            </label>
            <select 
              [(ngModel)]="registerData.role" 
              name="reg-role"
              class="form-input glass-effect"
              required
              [disabled]="loading">
              <option value="User">User (View vehicle data)</option>
              <option value="Admin">Admin (Full access)</option>
            </select>
          </div>

          <div *ngIf="registerData.role === 'Admin'" class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Admin Token (Required)
            </label>
            <input 
              type="password" 
              [(ngModel)]="registerData.adminToken"
              name="reg-admin-token"
              placeholder="Enter admin registration token"
              class="form-input glass-effect"
              required
              [disabled]="loading">
          </div>

          <div *ngIf="registerData.role === 'Admin'" class="form-group">
            <label>
              <svg class="label-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              Department
            </label>
            <input 
              type="text" 
              [(ngModel)]="registerData.department"
              name="reg-department"
              placeholder="e.g., Operations, IT, Management"
              class="form-input glass-effect"
              [disabled]="loading">
          </div>

          <div *ngIf="error" class="error-message glass-effect">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="15" y1="9" x2="9" y2="15"/>
              <line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            {{ error }}
          </div>

          <div *ngIf="success" class="success-message glass-effect">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            {{ success }}
          </div>

          <button type="submit" class="btn-auth glass-effect" [disabled]="loading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            <span *ngIf="!loading">Register</span>
            <span *ngIf="loading">Creating account...</span>
          </button>
        </form>

        <div class="auth-toggle">
          <p>{{ isLogin ? "Don't have an account?" : 'Already have an account?' }}</p>
          <button (click)="toggleMode()" class="btn-toggle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
            {{ isLogin ? 'Register' : 'Sign In' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .theme-toggle-wrapper {
      position: fixed;
      top: 1.5rem;
      right: 1.5rem;
      z-index: 1000;
    }

    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
      position: relative;
      overflow: hidden;
    }

    .auth-container::before {
      content: '';
      position: absolute;
      width: 500px;
      height: 500px;
      background: radial-gradient(circle, rgba(102, 126, 234, 0.15) 0%, transparent 70%);
      border-radius: 50%;
      top: -200px;
      right: -200px;
      animation: float 6s ease-in-out infinite;
    }

    .auth-container::after {
      content: '';
      position: absolute;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(167, 139, 250, 0.1) 0%, transparent 70%);
      border-radius: 50%;
      bottom: -150px;
      left: -150px;
      animation: float 8s ease-in-out infinite reverse;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-20px); }
    }

    /* Animated Car - Horizontal Movement */
    .car-animation {
      position: fixed;
      bottom: 60px;
      left: -100px;
      width: 80px;
      height: 80px;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23667eea" stroke-width="2"><path d="M5 17h14v2h-14v-2z"/><path d="M4 12l3-7h10l3 7v5h-16v-5z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>') center / contain no-repeat;
      opacity: 0;
      transition: all 2.5s cubic-bezier(0.34, 1.56, 0.64, 1);
      z-index: 1000;
    }

    .car-animation.move-up {
      left: calc(100% + 100px);
      opacity: 1;
      transform: rotate(5deg);
    }

    .auth-box {
      width: 100%;
      max-width: 450px;
      padding: 2rem;
      border-radius: 16px;
      position: relative;
      z-index: 1;
      animation: slideIn 0.5s ease;
      background: rgba(15, 23, 42, 0.7);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(148, 163, 184, 0.2);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-30px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .auth-header {
      text-align: center;
      margin-bottom: 1.5rem;
    }

    /* Vehicle Showcase */
    .vehicle-showcase {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .vehicle-svg {
      width: 50px;
      height: 50px;
      padding: 10px;
      border-radius: 12px;
      background: rgba(102, 126, 234, 0.1);
      border: 1px solid rgba(102, 126, 234, 0.3);
      transition: all 0.3s ease;
    }

    .vehicle-svg.car {
      color: #3b82f6;
    }

    .vehicle-svg.bike {
      color: #10b981;
    }

    .vehicle-svg.truck {
      color: #f59e0b;
    }

    .vehicle-svg:hover {
      transform: translateY(-5px) scale(1.1);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
    }

    .auth-header h2 {
      font-size: 1.3rem;
      font-weight: 700;
      color: #e2e8f0;
      margin: 0 0 0.5rem 0;
    }

    .auth-header p {
      color: #94a3b8;
      font-size: 0.9rem;
      margin: 0;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
      margin-bottom: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: #e2e8f0;
    }

    .label-icon {
      width: 16px;
      height: 16px;
      color: #94a3b8;
    }

    .form-input {
      padding: 0.8rem 1rem;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.3);
      background: rgba(30, 41, 59, 0.5);
      color: #e2e8f0;
      font-size: 0.9rem;
      transition: all 0.3s ease;
    }

    .form-input:focus {
      outline: none;
      border-color: rgba(102, 126, 234, 0.6);
      background: rgba(30, 41, 59, 0.7);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .form-input::placeholder {
      color: rgba(148, 163, 184, 0.5);
    }

    .form-input:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .form-input option {
      background: #1e293b;
      color: #e2e8f0;
    }

    .error-message {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.8rem;
      border-radius: 10px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.4);
      color: #fca5a5;
      font-size: 0.85rem;
      animation: shake 0.5s;
    }

    .error-message svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-10px); }
      75% { transform: translateX(10px); }
    }

    .success-message {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.8rem;
      border-radius: 10px;
      background: rgba(16, 185, 129, 0.2);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #6ee7b7;
      font-size: 0.85rem;
      animation: fadeIn 0.3s;
    }

    .success-message svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .password-requirements {
      margin-top: 0.5rem;
      padding: 0.8rem;
      background: rgba(30, 41, 59, 0.4);
      border-radius: 8px;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    .password-requirements small {
      color: #94a3b8;
      font-size: 0.75rem;
      display: block;
      margin-bottom: 0.5rem;
    }

    .password-requirements ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.4rem;
    }

    .password-requirements li {
      font-size: 0.7rem;
      color: #94a3b8;
      display: flex;
      align-items: center;
      gap: 0.3rem;
    }

    .password-requirements li::before {
      content: '?';
      color: #ef4444;
      font-weight: bold;
    }

    .password-requirements li.valid {
      color: #6ee7b7;
    }

    .password-requirements li.valid::before {
      content: '?';
      color: #10b981;
    }

    .btn-auth {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.9rem;
      border-radius: 10px;
      border: none;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }

    .btn-auth svg {
      width: 20px;
      height: 20px;
    }

    .btn-auth:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }

    .btn-auth:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .auth-toggle {
      text-align: center;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
    }

    .auth-toggle p {
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
    }

    .btn-toggle {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(102, 126, 234, 0.1);
      border: 1px solid rgba(102, 126, 234, 0.3);
      color: #a78bfa;
      padding: 0.6rem 1.5rem;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-toggle svg {
      width: 16px;
      height: 16px;
    }

    .btn-toggle:hover {
      background: rgba(102, 126, 234, 0.2);
      border-color: rgba(102, 126, 234, 0.4);
      color: #c4b5fd;
    }

    /* Light Mode Overrides */
    :host-context(.light-theme) .login-wrapper {
      color: #0f172a;
    }

    :host-context(.light-theme) .auth-card {
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid rgba(0, 0, 0, 0.08);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    }

    :host-context(.light-theme) .auth-header h2 {
      color: #0f172a;
    }

    :host-context(.light-theme) .auth-header p {
      color: #64748b;
    }

    :host-context(.light-theme) .form-group label {
      color: #475569;
    }

    :host-context(.light-theme) .input-with-icon input,
    :host-context(.light-theme) .input-with-icon select {
      background: #f8fafc;
      color: #0f172a;
      border-color: rgba(0, 0, 0, 0.1);
    }

    :host-context(.light-theme) .input-with-icon input::placeholder {
      color: #94a3b8;
    }

    :host-context(.light-theme) .input-with-icon input:focus,
    :host-context(.light-theme) .input-with-icon select:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    :host-context(.light-theme) .input-icon {
      color: #64748b;
    }

    :host-context(.light-theme) .btn-auth {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    }

    :host-context(.light-theme) .btn-toggle {
      background: rgba(59, 130, 246, 0.1);
      border-color: rgba(59, 130, 246, 0.2);
      color: #3b82f6;
    }

    :host-context(.light-theme) .btn-toggle:hover {
      background: rgba(59, 130, 246, 0.2);
      color: #2563eb;
    }

    :host-context(.light-theme) .vehicle-showcase-title {
      color: #0f172a;
    }

    :host-context(.light-theme) .vehicle-card {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(0, 0, 0, 0.08);
    }

    :host-context(.light-theme) .vehicle-card:hover {
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    :host-context(.light-theme) .vehicle-name {
      color: #0f172a;
    }

    :host-context(.light-theme) .vehicle-type {
      color: #64748b;
    }
  `]
})
export class LoginComponent {
  isLogin = true;
  error = '';
  success = '';
  loading = false;
  carAnimating = false;
  returnUrl = '/overview';

  loginData = {
    username: '',
    password: ''
  };

  registerData = {
    username: '',
    password: '',
    email: '',
    role: 'User',
    department: '',
    adminToken: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Redirect to overview if already logged in
    if (this.authService.isAuthenticated) {
      this.router.navigate(['/overview']);
    }

    // Get return url from route parameters or default to '/overview'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/overview';
  }

  toggleMode(): void {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.success = '';
  }

  onLogin(): void {
    this.error = '';
    this.success = '';

    // Validation
    if (!this.loginData.username || !this.loginData.password) {
      this.error = 'Please enter both username and password';
      return;
    }

    this.loading = true;
    // Trigger car animation
    this.carAnimating = true;
    console.log('Attempting login with:', this.loginData.username);

    this.authService.login(this.loginData.username, this.loginData.password).subscribe({
      next: (user) => {
        console.log('Login successful', user);
        this.success = 'Login successful! Redirecting...';
        this.loading = false;
        setTimeout(() => {
          // Role-based redirect
          if (user.role === 'Admin') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        }, 1000);
      },
      error: (err) => {
        console.error('Login error:', err);
        this.error = err.error?.message || err.message || 'Invalid username or password. Please try again.';
        this.loading = false;
        // Reset car animation on error
        this.carAnimating = false;
      }
    });
  }

  onRegister(): void {
    this.error = '';
    this.success = '';

    // Validation
    if (!this.registerData.username || !this.registerData.password) {
      this.error = 'Username and password are required';
      return;
    }

    // Password validation
    const passwordError = this.validatePassword(this.registerData.password);
    if (passwordError) {
      this.error = passwordError;
      return;
    }

    // Email validation for User role
    if (this.registerData.role === 'User') {
      if (!this.registerData.email) {
        this.error = 'Email is required for User registration';
        return;
      }

      const emailError = this.validateEmail(this.registerData.email);
      if (emailError) {
        this.error = emailError;
        return;
      }
    }

    if (this.registerData.role === 'Admin' && !this.registerData.adminToken) {
      this.error = 'Admin token is required for Admin registration';
      return;
    }

    if (this.registerData.role === 'Admin' && this.registerData.adminToken !== 'rohith') {
      this.error = 'Invalid admin token. Please contact administrator.';
      return;
    }

    if (this.registerData.role === 'Admin' && !this.registerData.department) {
      this.error = 'Department is required for Admin registration';
      return;
    }

    this.loading = true;
    console.log('Attempting registration:', this.registerData);

    this.authService.register(this.registerData).subscribe({
      next: (response) => {
        console.log('Registration successful', response);
        this.success = 'Registration successful! You can now sign in.';
        this.loading = false;
        setTimeout(() => {
          this.isLogin = true;
          this.loginData.username = this.registerData.username;
          this.error = '';
        }, 2000);
      },
      error: (err) => {
        console.error('Registration error:', err);
        this.error = err.error?.message || err.message || 'Registration failed. Please try again.';
        this.loading = false;
      }
    });
  }

  // Email validation
  validateEmail(email: string): string | null {
    if (!email) {
      return 'Email is required';
    }

    if (!email.includes('@')) {
      return 'Email must contain @ symbol';
    }

    const validExtensions = ['.com', '.in', '.org', '.net', '.edu', '.gov'];
    const hasValidExtension = validExtensions.some(ext => email.toLowerCase().endsWith(ext));

    if (!hasValidExtension) {
      return 'Email must end with .com, .in, .org, .net, .edu, or .gov';
    }

    const emailParts = email.split('@');
    if (emailParts.length !== 2 || !emailParts[0] || !emailParts[1]) {
      return 'Invalid email format';
    }

    if (!emailParts[1].includes('.')) {
      return 'Email domain must contain a dot';
    }

    return null;
  }

  // Password validation
  validatePassword(password: string): string | null {
    if (!password) {
      return 'Password is required';
    }

    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }

    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }

    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }

    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number';
    }

    if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?/~`]/.test(password)) {
      return 'Password must contain at least one special character';
    }

    return null;
  }

  // Helper methods for password requirements display
  hasUpperCase(password: string): boolean {
    return /[A-Z]/.test(password);
  }

  hasLowerCase(password: string): boolean {
    return /[a-z]/.test(password);
  }

  hasNumber(password: string): boolean {
    return /[0-9]/.test(password);
  }

  hasSpecialChar(password: string): boolean {
    return /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?/~`]/.test(password);
  }
}
