import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeToggleComponent } from '../../components/layout/theme-toggle/theme-toggle.component';
import { LoginHeaderComponent } from './components/login-header.component';
import { LoginFormComponent, LoginCredentials } from './components/login-form.component';
import { RegisterFormComponent, RegisterData } from './components/register-form.component';
import { AuthToggleComponent } from './components/auth-toggle.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ThemeToggleComponent,
    LoginHeaderComponent,
    LoginFormComponent,
    RegisterFormComponent,
    AuthToggleComponent
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./styles/login.component.css']
})
export class LoginComponent {
  isLogin = true;
  loading = false;
  error = '';
  success = '';
  isAnimating = false;
  isError = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.route.queryParams.subscribe(params => {
      if (params['mode'] === 'register') {
        this.isLogin = false;
      }
    });
  }

  onLogin(credentials: LoginCredentials): void {
    this.error = '';
    this.success = '';
    this.loading = true;
    this.isAnimating = true;

    this.authService.login(credentials.username, credentials.password).subscribe({
      next: (response) => {
        this.loading = false;
        this.success = 'Login successful! Redirecting...';
        
        setTimeout(() => {
          this.isAnimating = false;
          if (response.role === 'Admin') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.isAnimating = false;
        this.isError = true;
        this.error = err.error?.message || 'Login failed. Please check your credentials.';
        
        setTimeout(() => {
          this.isError = false;
        }, 1000);
        
        setTimeout(() => {
          this.error = '';
        }, 3000);
      }
    });
  }

  onRegister(data: RegisterData): void {
    this.error = '';
    this.success = '';
    this.loading = true;

    const registerRequest = {
      username: data.username,
      password: data.password,
      email: data.email,
      role: data.role,
      department: data.department
    };

    this.authService.register(registerRequest).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Registration successful! You can now log in.';
        setTimeout(() => {
          this.success = '';
          this.isLogin = true;
        }, 2000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Registration failed. Please try again.';
        setTimeout(() => {
          this.error = '';
        }, 3000);
      }
    });
  }

  toggleMode(): void {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.success = '';
  }
}
