import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/layout/navbar/navbar.component';
import { SidebarComponent } from './components/layout/sidebar/sidebar.component';
import { ThemeService } from './services/theme.service';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavbarComponent, SidebarComponent],
  template: `
    <div class="app-wrapper">
      <app-navbar *ngIf="showLayout"></app-navbar>
      <app-sidebar *ngIf="showLayout"></app-sidebar>
      <main [class.with-layout]="showLayout" [class.full-page]="!showLayout">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
    }

    main.with-layout {
      margin-left: 240px;
      margin-top: 70px;
      padding: 2rem;
      min-height: calc(100vh - 70px);
    }

    main.full-page {
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }

    @media (max-width: 768px) {
      main.with-layout {
        margin-left: 0;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  showLayout = false;

  constructor(
    private themeService: ThemeService,
    private authService: AuthService,
    private router: Router
  ) {
    // Listen to route changes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updateLayoutVisibility();
    });
  }

  ngOnInit(): void {
    this.updateLayoutVisibility();
  }

  updateLayoutVisibility(): void {
    const currentUrl = this.router.url;
    const publicRoutes = ['/', '/auth', '/login'];
    const isPublicRoute = publicRoutes.includes(currentUrl);
    const isDashboardRoute = currentUrl === '/dashboard';

    // Show layout only for authenticated admin users, not for regular users on dashboard
    this.showLayout = this.authService.isAuthenticated && 
                      !isPublicRoute && 
                      !isDashboardRoute;
  }
}

