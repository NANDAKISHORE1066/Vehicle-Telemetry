import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar glass-effect">
      <div class="menu-items">
        <a *ngFor="let item of getVisibleMenuItems()" 
           [routerLink]="item.route" 
           routerLinkActive="active"
           class="menu-item glass-effect">
          <div [innerHTML]="item.icon" class="menu-icon"></div>
          <span class="menu-label">{{ item.label }}</span>
        </a>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed;
      top: 70px;
      left: 0;
      width: 80px;
      height: calc(100vh - 70px);
      background: rgba(15, 23, 42, 0.6);
      border-right: 1px solid rgba(148, 163, 184, 0.1);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      padding: 1.5rem 0;
      z-index: 999;
      transition: width 0.3s ease;
    }

    .sidebar:hover {
      width: 240px;
    }

    .menu-items {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 0 0.75rem;
    }

    .menu-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.8rem;
      border-radius: 12px;
      color: #94a3b8;
      text-decoration: none;
      transition: all 0.3s ease;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
    }

    .menu-item:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #e2e8f0;
      transform: translateX(5px);
    }

    .menu-item.active {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
      color: #a78bfa;
      border: 1px solid rgba(167, 139, 250, 0.3);
    }

    .menu-icon {
      min-width: 24px;
      min-height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .menu-icon :ng-deep svg {
      width: 24px;
      height: 24px;
      stroke: currentColor;
    }

    .menu-label {
      font-size: 0.9rem;
      font-weight: 500;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .sidebar:hover .menu-label {
      opacity: 1;
    }

    :host-context(.light-theme) .sidebar {
      background: rgba(255, 255, 255, 0.8);
      border-right-color: rgba(0, 0, 0, 0.1);
    }

    :host-context(.light-theme) .menu-item {
      color: #64748b;
    }

    :host-context(.light-theme) .menu-item:hover {
      background: rgba(0, 0, 0, 0.05);
      color: #334155;
    }

    :host-context(.light-theme) .menu-item.active {
      color: #7c3aed;
      background: linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(109, 40, 217, 0.1) 100%);
      border-color: rgba(124, 58, 237, 0.3);
    }
  `]
})
export class SidebarComponent {
  menuItems: MenuItem[] = [
    {
      label: 'Overview',
      route: '/overview',
      adminOnly: true,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="3" width="7" height="7"/>
        <rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/>
        <rect x="3" y="14" width="7" height="7"/>
      </svg>`
    },
    {
      label: 'Top Vehicles',
      route: '/top-vehicles',
      adminOnly: true,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>`
    },
    {
      label: 'Analytics',
      route: '/analytics',
      adminOnly: true,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>`
    },
    {
      label: 'Journey',
      route: '/journey',
      adminOnly: true,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>`
    },
    {
      label: 'Console',
      route: '/console',
      adminOnly: true,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="4 17 10 11 4 5"/>
        <line x1="12" y1="19" x2="20" y2="19"/>
      </svg>`
    },
    {
      label: 'Admin',
      route: '/admin',
      adminOnly: true,
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>`
    }
  ];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {}

  getVisibleMenuItems(): MenuItem[] {
    return this.menuItems.filter(item => {
      if (item.adminOnly) {
        return this.authService.isAdmin;
      }
      return true;
    });
  }
}
