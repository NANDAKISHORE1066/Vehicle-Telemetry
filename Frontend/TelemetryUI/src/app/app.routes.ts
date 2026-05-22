import { Routes } from '@angular/router';
import { OverviewComponent } from './pages/overview/overview.component';
import { TopVehiclesComponent } from './pages/top-vehicles/top-vehicles.component';
import { AnalyticsComponent } from './pages/analytics/analytics.component';
import { JourneyComponent } from './pages/journey/journey.component';
import { ConsoleComponent } from './pages/console/console.component';
import { AdminComponent } from './pages/admin/admin.component';
import { LoginComponent } from './pages/login/login.component';
import { LandingComponent } from './pages/landing/landing.component';
import { UserDashboardComponent } from './pages/user-dashboard.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'auth', component: LoginComponent },
  { path: 'login', redirectTo: '/auth', pathMatch: 'full' },
  { path: 'dashboard', component: UserDashboardComponent, canActivate: [authGuard] },
  { path: 'overview', component: OverviewComponent, canActivate: [authGuard] },
  { path: 'top-vehicles', component: TopVehiclesComponent, canActivate: [authGuard] },
  { path: 'analytics', component: AnalyticsComponent, canActivate: [authGuard] },
  { path: 'journey', component: JourneyComponent, canActivate: [authGuard] },
  { path: 'console', component: ConsoleComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [authGuard], data: { role: 'Admin' } }
];
