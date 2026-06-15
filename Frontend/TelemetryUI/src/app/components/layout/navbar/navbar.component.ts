import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { AuthService, User } from '../../../services/auth.service';
import { TelemetryService } from '../../../services/telemetry.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, ThemeToggleComponent],
  template: `
    <nav class="navbar glass-effect">
      <div class="navbar-content">
        <div class="logo-section">
          <div class="logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/>
              <polygon points="12 15 17 21 7 21 12 15"/>
            </svg>
          </div>
          <div class="brand">
            <h1>VMS</h1>
            <p>Vehicle Monitoring System</p>
          </div>
        </div>

        <div class="navbar-actions">
          <!-- Pending Approvals Notification (Admin Only) -->
          <div *ngIf="currentUser?.role === 'Admin' && pendingCount > 0" 
               class="notification-badge glass-effect"
               (click)="navigateToPending()"
               title="Click to view pending vehicle approvals">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span class="badge-count">{{ pendingCount }}</span>
          </div>

          <div *ngIf="currentUser" class="user-info glass-effect">
            <span class="user-icon">👤</span>
            <div class="user-details">
              <span class="username">{{ currentUser.username }}</span>
              <span class="role-badge" [class.admin]="currentUser.role === 'Admin'">
                {{ currentUser.role }}
              </span>
            </div>
          </div>
          <div class="time-display glass-effect">
            <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>{{ currentTime }}</span>
          </div>
          <app-theme-toggle></app-theme-toggle>
          <button *ngIf="currentUser" (click)="logout()" class="btn-logout glass-effect" title="Logout">
            🚪 Logout
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 70px;
      background: rgba(15, 23, 42, 0.8);
      border-bottom: 1px solid rgba(148, 163, 184, 0.1);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      z-index: 1000;
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
    }

    .navbar-content {
      height: 100%;
      padding: 0 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1920px;
      margin: 0 auto;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .logo {
      width: 45px;
      height: 45px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
    }

    .logo svg {
      width: 28px;
      height: 28px;
      color: white;
    }

    .brand h1 {
      font-size: 1.5rem;
      font-weight: 800;
      margin: 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 1px;
    }

    .brand p {
      font-size: 0.7rem;
      margin: 0;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 2px;
      font-weight: 600;
    }

    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .notification-badge {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.6rem;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.3s ease;
      animation: pulse 2s infinite;
    }

    .notification-badge:hover {
      transform: scale(1.1);
      background: rgba(245, 158, 11, 0.2);
    }

    .notification-badge svg {
      width: 22px;
      height: 22px;
      color: #fbbf24;
    }

    .badge-count {
      position: absolute;
      top: -4px;
      right: -4px;
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      font-size: 0.65rem;
      font-weight: 700;
      min-width: 18px;
      height: 18px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.5);
      animation: bounce 1s infinite;
    }

    @keyframes pulse {
      0%, 100% {
        box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4);
      }
      50% {
        box-shadow: 0 0 0 8px rgba(245, 158, 11, 0);
      }
    }

    @keyframes bounce {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.1);
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.5rem 0.8rem;
      border-radius: 10px;
    }

    .user-icon {
      font-size: 1.5rem;
    }

    .user-details {
      display: flex;
      flex-direction: column;
      gap: 0.1rem;
    }

    .username {
      font-size: 0.8rem;
      font-weight: 600;
      color: #e2e8f0;
    }

    .role-badge {
      font-size: 0.65rem;
      padding: 0.15rem 0.4rem;
      border-radius: 4px;
      background: rgba(59, 130, 246, 0.2);
      color: #3b82f6;
      text-transform: uppercase;
      font-weight: 600;
      letter-spacing: 0.5px;
      width: fit-content;
    }

    .role-badge.admin {
      background: rgba(251, 191, 36, 0.2);
      color: #fbbf24;
    }

    .time-display {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      border-radius: 10px;
      font-size: 0.85rem;
      color: #e2e8f0;
      font-weight: 500;
    }

    .btn-logout {
      padding: 0.5rem 1rem;
      border-radius: 10px;
      border: none;
      background: rgba(239, 68, 68, 0.2);
      color: #ef4444;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.3);
      transform: translateY(-2px);
    }

    .icon-sm {
      width: 16px;
      height: 16px;
      color: #94a3b8;
    }

    :host-context(.light-theme) .navbar {
      background: rgba(255, 255, 255, 0.8);
      border-bottom-color: rgba(0, 0, 0, 0.1);
    }

    :host-context(.light-theme) .brand p {
      color: #64748b;
    }

    :host-context(.light-theme) .time-display {
      color: #334155;
    }

    :host-context(.light-theme) .username {
      color: #1e293b;
    }
  `]
})
export class NavbarComponent implements OnInit {
  currentTime = '';
  currentUser: User | null = null;
  pendingCount = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private telemetryService: TelemetryService
  ) {
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
  }

  ngOnInit(): void {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
    
      if (user && user.role === 'Admin') {
        this.loadPendingCount();
        
        setInterval(() => this.loadPendingCount(), 30000);

       
        this.telemetryService.vehicleApproved$.subscribe(() => {
          this.loadPendingCount();
        });
      }
    });
  }

  loadPendingCount(): void {
    this.telemetryService.getPendingVehicles().subscribe({
      next: (vehicles) => {
        this.pendingCount = vehicles.length;
      },
      error: (err) => {
        console.error('Error loading pending vehicles:', err);
      }
    });
  }

  refreshPendingCount(): void {
    this.loadPendingCount();
  }

  navigateToPending(): void {
    this.router.navigate(['/console']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }

  updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  }
}
