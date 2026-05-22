# 🎯 FINAL IMPLEMENTATION - EXACT FILES TO COPY

## ✅ STATUS
- Backend: ✅ 100% Complete (Running on https://localhost:7217)
- Frontend: 🔧 Need 3 files updated

---

## 📁 FILE 1: user-dashboard.component.ts

**Location:** `TelemetryAPI\Frontend\TelemetryUI\src\app\pages\user-dashboard.component.ts`

**Action:** Create this NEW file with the following content:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TelemetryService } from '../services/telemetry.service';
import { AuthService } from '../services/auth.service';
import { Vehicle, VehicleReading } from '../models/telemetry.models';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  template: `
    <div class="dashboard-container">
      <div class="header">
        <div class="header-left">
          <h1>🚗 My Vehicles Dashboard</h1>
          <p>Welcome, <strong>{{ authService.username }}</strong>!</p>
        </div>
        <button (click)="logout()" class="logout-btn">Logout</button>
      </div>

      <div class="registration-card" *ngIf="canAddMore">
        <h2>Register New Vehicle ({{ vehicles.length }}/3)</h2>
        <form (ngSubmit)="registerVehicle()" class="reg-form">
          <input [(ngModel)]="newVehicle.name" name="name" placeholder="Vehicle Name" required>
          <input [(ngModel)]="newVehicle.model" name="model" placeholder="Model" required>
          <select [(ngModel)]="newVehicle.type" name="type" required>
            <option value="">Select Type</option>
            <option value="Car">Car</option>
            <option value="Bike">Bike</option>
            <option value="Truck">Truck</option>
            <option value="Van">Van</option>
            <option value="Bus">Bus</option>
          </select>
          <button type="submit" [disabled]="!isFormValid()">Register</button>
        </form>
        <div *ngIf="message" [class.success]="messageType==='success'" [class.error]="messageType==='error'" class="message">
          {{ message }}
        </div>
      </div>

      <div *ngIf="!canAddMore" class="limit-msg">⚠️ Vehicle limit reached (3/3)</div>

      <div class="vehicles-section">
        <h2>📋 My Vehicles</h2>
        <div *ngIf="vehicles.length === 0" class="empty">
          <p>No vehicles registered yet. Register your first vehicle above!</p>
        </div>
        <div class="vehicles-grid">
          <div *ngFor="let vehicle of vehicles" class="vehicle-card">
            <div class="v-header">
              <div class="v-icon">{{ vehicle.type === 'Car' ? '🚗' : vehicle.type === 'Bike' ? '🏍️' : '🚚' }}</div>
              <div>
                <h3>{{ vehicle.name }}</h3>
                <p>{{ vehicle.model }} - {{ vehicle.type }}</p>
              </div>
            </div>
            <div class="v-actions">
              <button (click)="selectVehicle(vehicle)" [class.active]="selectedVehicle?.id === vehicle.id">
                Health Monitor
              </button>
              <button (click)="deleteVehicle(vehicle)" class="del-btn">Delete</button>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="selectedVehicle" class="monitor-section">
        <div class="monitor-header">
          <h2>📊 Health Monitor: {{ selectedVehicle.name }}</h2>
          <button (click)="closeMonitor()">Close</button>
        </div>

        <div class="filters">
          <button *ngFor="let p of periods" (click)="setPeriod(p.value)" [class.active]="period === p.value">
            {{ p.label }}
          </button>
        </div>

        <div *ngIf="loading" class="loading">Loading...</div>

        <div *ngIf="!loading && readings.length === 0" class="no-data">
          <p>📊 No telemetry data available for this vehicle yet.</p>
        </div>

        <div *ngIf="!loading && readings.length > 0" class="stats-grid">
          <div class="stat-card">
            <h4>🏎️ Top Speed</h4>
            <p>{{ stats.maxSpeed | number:'1.0-0' }} km/h</p>
          </div>
          <div class="stat-card">
            <h4>🌡️ Avg Temp</h4>
            <p>{{ stats.avgTemp | number:'1.0-0' }}°C</p>
          </div>
          <div class="stat-card">
            <h4>⛽ Avg Fuel</h4>
            <p>{{ stats.avgFuel | number:'1.0-0' }}%</p>
          </div>
          <div class="stat-card">
            <h4>📍 Distance</h4>
            <p>{{ stats.distance | number:'1.0-1' }} km</p>
          </div>
        </div>

        <div *ngIf="!loading && readings.length > 0" class="charts-grid">
          <div class="chart-box">
            <h4>Speed Over Time</h4>
            <canvas baseChart [data]="speedChart" [options]="chartOpts" type="line"></canvas>
          </div>
          <div class="chart-box">
            <h4>Engine Temperature</h4>
            <canvas baseChart [data]="tempChart" [options]="chartOpts" type="line"></canvas>
          </div>
          <div class="chart-box">
            <h4>Fuel Level</h4>
            <canvas baseChart [data]="fuelChart" [options]="chartOpts" type="line"></canvas>
          </div>
          <div class="chart-box">
            <h4>RPM Distribution</h4>
            <canvas baseChart [data]="rpmChart" [options]="chartOpts" type="bar"></canvas>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 2rem; max-width: 1400px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; 
      background: rgba(102,126,234,0.1); padding: 1.5rem; border-radius: 12px; }
    .header h1 { margin: 0; font-size: 1.8rem; }
    .header p { margin: 0.5rem 0 0 0; color: #94a3b8; }
    .logout-btn { padding: 0.75rem 1.5rem; background: rgba(239,68,68,0.2); color: #ef4444; 
      border: 1px solid rgba(239,68,68,0.3); border-radius: 8px; cursor: pointer; }
    .registration-card { background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem; }
    .registration-card h2 { margin: 0 0 1rem 0; }
    .reg-form { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 1rem; }
    .reg-form input, .reg-form select { padding: 0.75rem; border: 1px solid rgba(255,255,255,0.1); 
      border-radius: 8px; background: rgba(0,0,0,0.3); color: white; }
    .reg-form button { padding: 0.75rem 2rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
      color: white; border: none; border-radius: 8px; cursor: pointer; }
    .reg-form button:disabled { opacity: 0.5; cursor: not-allowed; }
    .message { padding: 1rem; border-radius: 8px; margin-top: 1rem; }
    .message.success { background: rgba(34,197,94,0.2); color: #22c55e; }
    .message.error { background: rgba(239,68,68,0.2); color: #ef4444; }
    .limit-msg { padding: 1rem; background: rgba(245,158,11,0.2); color: #f59e0b; 
      border-radius: 8px; margin-bottom: 2rem; text-align: center; }
    .vehicles-section h2 { margin: 0 0 1rem 0; }
    .empty { text-align: center; padding: 3rem; color: #94a3b8; }
    .vehicles-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
    .vehicle-card { background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; 
      border: 1px solid rgba(255,255,255,0.1); }
    .v-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; }
    .v-icon { font-size: 2.5rem; }
    .v-header h3 { margin: 0; font-size: 1.2rem; }
    .v-header p { margin: 0.25rem 0 0 0; color: #94a3b8; font-size: 0.9rem; }
    .v-actions { display: flex; gap: 0.5rem; }
    .v-actions button { flex: 1; padding: 0.75rem; border: none; border-radius: 8px; cursor: pointer; 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .v-actions button.active { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); }
    .del-btn { background: rgba(239,68,68,0.2) !important; color: #ef4444 !important; }
    .monitor-section { background: rgba(255,255,255,0.05); padding: 2rem; border-radius: 12px; margin-top: 2rem; }
    .monitor-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .monitor-header h2 { margin: 0; }
    .monitor-header button { padding: 0.5rem 1rem; background: rgba(255,255,255,0.1); border: none; 
      border-radius: 8px; color: white; cursor: pointer; }
    .filters { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
    .filters button { padding: 0.75rem 1.5rem; border: 1px solid rgba(255,255,255,0.2); 
      background: transparent; color: white; border-radius: 8px; cursor: pointer; }
    .filters button.active { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .loading, .no-data { text-align: center; padding: 2rem; color: #94a3b8; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin: 2rem 0; }
    .stat-card { background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; text-align: center; }
    .stat-card h4 { margin: 0 0 0.5rem 0; font-size: 0.9rem; color: #94a3b8; }
    .stat-card p { margin: 0; font-size: 2rem; font-weight: 700; 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
      -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 2rem; }
    .chart-box { background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 12px; }
    .chart-box h4 { margin: 0 0 1rem 0; color: #94a3b8; }
    @media (max-width: 768px) {
      .reg-form { grid-template-columns: 1fr; }
      .vehicles-grid { grid-template-columns: 1fr; }
      .charts-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class UserDashboardComponent implements OnInit {
  vehicles: Vehicle[] = [];
  selectedVehicle: Vehicle | null = null;
  readings: VehicleReading[] = [];
  loading = false;
  message = '';
  messageType = '';
  period = '24h';

  newVehicle = { name: '', model: '', type: '' };
  periods = [
    { value: '1h', label: 'Last Hour' },
    { value: '6h', label: 'Last 6 Hours' },
    { value: '24h', label: 'Last 24 Hours' },
    { value: 'all', label: 'All Time' }
  ];

  stats = { maxSpeed: 0, avgTemp: 0, avgFuel: 0, distance: 0 };
  speedChart: ChartConfiguration['data'] = { labels: [], datasets: [] };
  tempChart: ChartConfiguration['data'] = { labels: [], datasets: [] };
  fuelChart: ChartConfiguration['data'] = { labels: [], datasets: [] };
  rpmChart: ChartConfiguration['data'] = { labels: [], datasets: [] };
  chartOpts: ChartConfiguration['options'] = {
    responsive: true,
    plugins: { legend: { labels: { color: '#e2e8f0' } } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.1)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.1)' } }
    }
  };

  constructor(
    private telemetryService: TelemetryService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() { this.loadVehicles(); }

  get canAddMore() { return this.vehicles.length < 3; }
  isFormValid() { return this.newVehicle.name && this.newVehicle.model && this.newVehicle.type; }

  loadVehicles() {
    this.telemetryService.getVehicles().subscribe({
      next: (v) => this.vehicles = v,
      error: (e) => console.error('Error loading vehicles', e)
    });
  }

  registerVehicle() {
    if (!this.isFormValid()) return;
    this.telemetryService.createVehicle(this.newVehicle).subscribe({
      next: (v) => {
        this.message = `Vehicle "${v.name}" registered!`;
        this.messageType = 'success';
        this.newVehicle = { name: '', model: '', type: '' };
        this.loadVehicles();
        setTimeout(() => this.message = '', 3000);
      },
      error: (e) => {
        this.message = e.error?.message || 'Failed to register vehicle';
        this.messageType = 'error';
        setTimeout(() => this.message = '', 5000);
      }
    });
  }

  selectVehicle(v: Vehicle) {
    this.selectedVehicle = v;
    this.loadData();
  }

  closeMonitor() {
    this.selectedVehicle = null;
    this.readings = [];
  }

  setPeriod(p: string) {
    this.period = p;
    this.loadData();
  }

  loadData() {
    if (!this.selectedVehicle) return;
    this.loading = true;
    this.telemetryService.getReadingsByVehicle(this.selectedVehicle.id).subscribe({
      next: (r) => {
        this.readings = this.filterByPeriod(r);
        if (this.readings.length > 0) {
          this.calcStats();
          this.updateCharts();
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  filterByPeriod(r: VehicleReading[]) {
    if (this.period === 'all') return r;
    const hrs = this.period === '1h' ? 1 : this.period === '6h' ? 6 : 24;
    const cutoff = new Date(Date.now() - hrs * 3600000);
    return r.filter(x => new Date(x.timestamp) >= cutoff);
  }

  calcStats() {
    this.stats.maxSpeed = Math.max(...this.readings.map(r => r.speed));
    this.stats.avgTemp = this.readings.reduce((a, r) => a + r.engineTemp, 0) / this.readings.length;
    this.stats.avgFuel = this.readings.reduce((a, r) => a + r.fuelLevel, 0) / this.readings.length;
    this.stats.distance = Math.max(...this.readings.map(r => r.distance || 0)) / 1000;
  }

  updateCharts() {
    const labels = this.readings.map(r => new Date(r.timestamp).toLocaleTimeString());
    this.speedChart = { labels, datasets: [{ data: this.readings.map(r => r.speed), label: 'Speed', borderColor: '#667eea', fill: false }] };
    this.tempChart = { labels, datasets: [{ data: this.readings.map(r => r.engineTemp), label: 'Temp', borderColor: '#f59e0b', fill: false }] };
    this.fuelChart = { labels, datasets: [{ data: this.readings.map(r => r.fuelLevel), label: 'Fuel', borderColor: '#22c55e', fill: false }] };
    this.rpmChart = { labels, datasets: [{ data: this.readings.map(r => r.rpm), label: 'RPM', backgroundColor: '#764ba2' }] };
  }

  deleteVehicle(v: Vehicle) {
    if (!confirm(`Delete "${v.name}"?`)) return;
    this.telemetryService.deleteVehicle(v.id).subscribe({
      next: () => {
        this.message = `Vehicle deleted!`;
        this.messageType = 'success';
        if (this.selectedVehicle?.id === v.id) this.closeMonitor();
        this.loadVehicles();
        setTimeout(() => this.message = '', 3000);
      },
      error: () => {
        this.message = 'Failed to delete';
        this.messageType = 'error';
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
```

---

## 📁 FILE 2: app.routes.ts - UPDATE

**Location:** `TelemetryAPI\Frontend\TelemetryUI\src\app\app.routes.ts`

**Action:** REPLACE the entire file with:

```typescript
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
```

---

## 📁 FILE 3: login.component.ts - UPDATE onLogin method

**Location:** `TelemetryAPI\Frontend\TelemetryUI\src\app\pages\login\login.component.ts`

**Action:** Find the `onLogin()` method (around line 415) and REPLACE it with:

```typescript
  onLogin(): void {
    this.error = '';
    this.success = '';

    if (!this.loginData.username || !this.loginData.password) {
      this.error = 'Username and password are required';
      return;
    }

    this.loading = true;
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
      }
    });
  }
```

---

## 🚀 HOW TO APPLY THESE CHANGES

### Option 1: Manual Copy (RECOMMENDED)
1. Open Visual Studio Code or your editor
2. Create **FILE 1** (new file): `user-dashboard.component.ts` in `pages` folder
3. Update **FILE 2**: `app.routes.ts` (replace entire content)
4. Update **FILE 3**: `login.component.ts` (replace the onLogin method only)
5. Save all files

### Option 2: Quick Commands
```powershell
# Navigate to frontend
cd TelemetryAPI/Frontend/TelemetryUI

# The files are ready to copy from this guide
# Just open them in your editor and paste the content above
```

---

## ✅ AFTER APPLYING CHANGES

The frontend will **auto-reload** (HMR enabled). Then:

1. Go to: http://localhost:4200/login
2. Login as **user** / **user123**
3. You'll see the new dashboard at `/dashboard`
4. Register vehicles (max 3)
5. Click "Health Monitor" to view graphs
6. Try filters and stats

For admin:
1. Login as **admin** / **admin123**
2. You'll see `/admin` page
3. All vehicles visible (including user vehicles)

---

## 🎯 THAT'S IT!

All backend work is **100% complete**. These 3 frontend files complete the entire implementation!
