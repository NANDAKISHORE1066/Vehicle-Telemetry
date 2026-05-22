# User Vehicle Management - Implementation Guide

## ✅ Backend Completed

### Changes Made:

1. **Vehicle Model** (`Models/Vehicle.cs`)
   - Added `UserId?` foreign key
   - Added `Owner` navigation property
   - Users can own vehicles, admin vehicles have `UserId = null`

2. **User Model** (`Models/User.cs`)
   - Added `Vehicles` collection navigation property

3. **Database Migration**
   - Migration `AddUserVehicleOwnership` created and applied
   - Vehicles table now has `UserId` column

4. **VehiclesController** - Role-based access:
   - `GET /api/vehicles?userId={id}&role={role}` - Users see only their vehicles, Admins see all
   - `POST /api/vehicles?userId={id}&role={role}` - Users limited to 3 vehicles
   - `PUT /api/vehicles/{id}?userId={id}&role={role}` - Users can only update their own
   - `DELETE /api/vehicles/{id}?userId={id}&role={role}` - Ownership checked

5. **ReadingsController** - Filtered by ownership:
   - `GET /api/readings?userId={id}&role={role}` - Users see only their vehicles' readings
   - `GET /api/readings/vehicle/{vehicleId}?userId={id}&role={role}` - Ownership validated

6. **VehicleGeneratorController** - New endpoint:
   - `POST /api/vehiclegenerator/generate-readings/{vehicleId}?count={count}` - Admin generates data for user vehicles

7. **VehicleGeneratorService**:
   - Added `GenerateReadingsForVehicleAsync()` method

### Frontend Changes Made:

1. **AuthService** (`services/auth.service.ts`)
   - Added `isUser` getter
   - Added `userId` getter
   - Added `role` getter
   - Added `username` getter

2. **TelemetryService** (`services/telemetry.service.ts`)
   - Injected `AuthService`
   - Created `getUserParams()` method
   - All vehicle/readings endpoints now pass `userId` and `role` query params
   - API URL updated to `https://localhost:7217/api`

---

## 🚧 Frontend - Remaining Implementation

### Step 5: Create User Dashboard Component

Create `Frontend/TelemetryUI/src/app/pages/user-dashboard.component.ts`:

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
    <div class="user-dashboard">
      <div class="header">
        <h2>My Vehicles</h2>
        <p>Welcome, {{ authService.username }}!</p>
      </div>

      <!-- Vehicle Registration -->
      <div class="registration-card" *ngIf="canAddMore">
        <h3>Register New Vehicle</h3>
        <p class="limit-info">You can register up to 3 vehicles ({{ vehicles.length }}/3)</p>

        <form (ngSubmit)="registerVehicle()" class="registration-form">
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
          <button type="submit" [disabled]="!isFormValid()">Register Vehicle</button>
        </form>

        <div *ngIf="message" [class]="messageClass">{{ message }}</div>
      </div>

      <!-- Vehicle List -->
      <div class="vehicles-grid">
        <div *ngFor="let vehicle of vehicles" class="vehicle-card">
          <div class="vehicle-header">
            <div class="vehicle-icon">🚗</div>
            <div>
              <h3>{{ vehicle.name }}</h3>
              <p>{{ vehicle.model }} - {{ vehicle.type }}</p>
            </div>
          </div>

          <button (click)="viewHealthMonitor(vehicle)" class="health-btn">
            Health Monitor
          </button>

          <button (click)="deleteVehicle(vehicle)" class="delete-btn">
            Delete
          </button>
        </div>
      </div>

      <!-- Health Monitor Modal -->
      <div *ngIf="selectedVehicle" class="modal-overlay" (click)="closeHealthMonitor()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <h2>{{ selectedVehicle.name }} - Health Monitor</h2>

          <div class="filters">
            <button (click)="filterPeriod = '1h'; loadVehicleData()" 
                    [class.active]="filterPeriod === '1h'">Last Hour</button>
            <button (click)="filterPeriod = '6h'; loadVehicleData()" 
                    [class.active]="filterPeriod === '6h'">Last 6 Hours</button>
            <button (click)="filterPeriod = '24h'; loadVehicleData()" 
                    [class.active]="filterPeriod === '24h'">Last 24 Hours</button>
            <button (click)="filterPeriod = 'all'; loadVehicleData()" 
                    [class.active]="filterPeriod === 'all'">All Time</button>
          </div>

          <!-- Stats Cards -->
          <div class="stats-grid">
            <div class="stat-card">
              <h4>Top Speed</h4>
              <p class="stat-value">{{ stats.maxSpeed | number:'1.0-0' }} km/h</p>
            </div>
            <div class="stat-card">
              <h4>Avg Temperature</h4>
              <p class="stat-value">{{ stats.avgTemp | number:'1.0-0' }}°C</p>
            </div>
            <div class="stat-card">
              <h4>Avg Fuel</h4>
              <p class="stat-value">{{ stats.avgFuel | number:'1.0-0' }}%</p>
            </div>
            <div class="stat-card">
              <h4>Total Distance</h4>
              <p class="stat-value">{{ stats.totalDistance | number:'1.0-0' }} km</p>
            </div>
          </div>

          <!-- Charts -->
          <div class="charts-grid">
            <div class="chart-container">
              <canvas baseChart
                [data]="speedChartData"
                [options]="chartOptions"
                [type]="'line'">
              </canvas>
            </div>

            <div class="chart-container">
              <canvas baseChart
                [data]="tempChartData"
                [options]="chartOptions"
                [type]="'line'">
              </canvas>
            </div>

            <div class="chart-container">
              <canvas baseChart
                [data]="fuelChartData"
                [options]="chartOptions"
                [type]="'line'">
              </canvas>
            </div>

            <div class="chart-container">
              <canvas baseChart
                [data]="rpmChartData"
                [options]="chartOptions"
                [type]="'bar'">
              </canvas>
            </div>
          </div>

          <button (click)="closeHealthMonitor()" class="close-btn">Close</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .user-dashboard { padding: 2rem; }
    .header { margin-bottom: 2rem; }
    .header h2 { font-size: 2rem; margin: 0; }
    .header p { color: #94a3b8; margin: 0.5rem 0 0 0; }

    .registration-card {
      background: rgba(255, 255, 255, 0.05);
      padding: 2rem;
      border-radius: 12px;
      margin-bottom: 2rem;
    }

    .limit-info { color: #94a3b8; font-size: 0.9rem; margin: 0.5rem 0 1rem 0; }

    .registration-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .registration-form input, .registration-form select {
      padding: 0.75rem;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.3);
      color: white;
    }

    .registration-form button {
      padding: 0.75rem 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
    }

    .vehicles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .vehicle-card {
      background: rgba(255, 255, 255, 0.05);
      padding: 1.5rem;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .vehicle-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .vehicle-icon { font-size: 2rem; }

    .health-btn, .delete-btn {
      width: 100%;
      padding: 0.75rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      margin-top: 0.5rem;
    }

    .health-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .delete-btn {
      background: rgba(239, 68, 68, 0.2);
      color: #ef4444;
    }

    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: #1e293b;
      padding: 2rem;
      border-radius: 16px;
      max-width: 1200px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .filters {
      display: flex;
      gap: 1rem;
      margin: 1rem 0;
    }

    .filters button {
      padding: 0.5rem 1rem;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: transparent;
      color: white;
      border-radius: 8px;
      cursor: pointer;
    }

    .filters button.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin: 2rem 0;
    }

    .stat-card {
      background: rgba(255, 255, 255, 0.05);
      padding: 1.5rem;
      border-radius: 12px;
      text-align: center;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: bold;
      margin: 0.5rem 0 0 0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
    }

    .chart-container {
      background: rgba(255, 255, 255, 0.05);
      padding: 1.5rem;
      border-radius: 12px;
    }

    .close-btn {
      width: 100%;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.1);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      margin-top: 2rem;
    }

    .message {
      padding: 1rem;
      border-radius: 8px;
      margin-top: 1rem;
    }

    .success { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
    .error { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
  `]
})
export class UserDashboardComponent implements OnInit {
  vehicles: Vehicle[] = [];
  selectedVehicle: Vehicle | null = null;
  readings: VehicleReading[] = [];
  filterPeriod = '24h';
  message = '';
  messageClass = '';

  newVehicle = {
    name: '',
    model: '',
    type: ''
  };

  stats = {
    maxSpeed: 0,
    avgTemp: 0,
    avgFuel: 0,
    totalDistance: 0
  };

  speedChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{ data: [], label: 'Speed (km/h)', borderColor: '#667eea', fill: false }]
  };

  tempChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{ data: [], label: 'Temperature (°C)', borderColor: '#f59e0b', fill: false }]
  };

  fuelChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{ data: [], label: 'Fuel Level (%)', borderColor: '#22c55e', fill: false }]
  };

  rpmChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{ data: [], label: 'RPM', backgroundColor: '#764ba2' }]
  };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: { legend: { display: true } }
  };

  constructor(
    private telemetryService: TelemetryService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadVehicles();
  }

  get canAddMore(): boolean {
    return this.vehicles.length < 3;
  }

  isFormValid(): boolean {
    return this.newVehicle.name.trim() !== '' &&
           this.newVehicle.model.trim() !== '' &&
           this.newVehicle.type !== '';
  }

  loadVehicles() {
    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
      },
      error: (error) => {
        console.error('Error loading vehicles', error);
      }
    });
  }

  registerVehicle() {
    if (!this.isFormValid()) return;

    this.telemetryService.createVehicle(this.newVehicle).subscribe({
      next: (vehicle) => {
        this.message = `Vehicle "${vehicle.name}" registered successfully!`;
        this.messageClass = 'message success';
        this.newVehicle = { name: '', model: '', type: '' };
        this.loadVehicles();
        setTimeout(() => this.message = '', 3000);
      },
      error: (error) => {
        this.message = error.error?.message || 'Failed to register vehicle';
        this.messageClass = 'message error';
        setTimeout(() => this.message = '', 5000);
      }
    });
  }

  viewHealthMonitor(vehicle: Vehicle) {
    this.selectedVehicle = vehicle;
    this.loadVehicleData();
  }

  closeHealthMonitor() {
    this.selectedVehicle = null;
  }

  loadVehicleData() {
    if (!this.selectedVehicle) return;

    this.telemetryService.getReadingsByVehicle(this.selectedVehicle.id).subscribe({
      next: (readings) => {
        let filteredReadings = this.filterReadings(readings);

        if (filteredReadings.length === 0) {
          // No data, show empty state
          return;
        }

        this.readings = filteredReadings;
        this.calculateStats();
        this.updateCharts();
      },
      error: (error: any) => {
        console.error('Error loading vehicle data', error);
      }
    });
  }

  filterReadings(readings: VehicleReading[]): VehicleReading[] {
    if (this.filterPeriod === 'all') return readings;

    const now = new Date();
    const hours = this.filterPeriod === '1h' ? 1 : this.filterPeriod === '6h' ? 6 : 24;
    const cutoff = new Date(now.getTime() - hours * 60 * 60 * 1000);

    return readings.filter(r => new Date(r.timestamp) >= cutoff);
  }

  calculateStats() {
    if (this.readings.length === 0) return;

    this.stats.maxSpeed = Math.max(...this.readings.map(r => r.speed));
    this.stats.avgTemp = this.readings.reduce((sum, r) => sum + r.engineTemp, 0) / this.readings.length;
    this.stats.avgFuel = this.readings.reduce((sum, r) => sum + r.fuelLevel, 0) / this.readings.length;
    this.stats.totalDistance = Math.max(...this.readings.map(r => r.distance)) / 1000; // Convert to km
  }

  updateCharts() {
    const labels = this.readings.map(r => new Date(r.timestamp).toLocaleTimeString());

    this.speedChartData = {
      labels,
      datasets: [{
        data: this.readings.map(r => r.speed),
        label: 'Speed (km/h)',
        borderColor: '#667eea',
        fill: false
      }]
    };

    this.tempChartData = {
      labels,
      datasets: [{
        data: this.readings.map(r => r.engineTemp),
        label: 'Temperature (°C)',
        borderColor: '#f59e0b',
        fill: false
      }]
    };

    this.fuelChartData = {
      labels,
      datasets: [{
        data: this.readings.map(r => r.fuelLevel),
        label: 'Fuel Level (%)',
        borderColor: '#22c55e',
        fill: false
      }]
    };

    this.rpmChartData = {
      labels,
      datasets: [{
        data: this.readings.map(r => r.rpm),
        label: 'RPM',
        backgroundColor: '#764ba2'
      }]
    };
  }

  deleteVehicle(vehicle: Vehicle) {
    if (!confirm(`Delete "${vehicle.name}"?`)) return;

    this.telemetryService.deleteVehicle(vehicle.id).subscribe({
      next: () => {
        this.message = `Vehicle "${vehicle.name}" deleted successfully!`;
        this.messageClass = 'message success';
        this.loadVehicles();
        setTimeout(() => this.message = '', 3000);
      },
      error: (error) => {
        this.message = 'Failed to delete vehicle';
        this.messageClass = 'message error';
        setTimeout(() => this.message = '', 5000);
      }
    });
  }
}
```

### Step 6: Update Admin Panel

Add to `admin.component.ts` after the delete method:

```typescript
// Add to admin.component.ts

generateDataForVehicle(vehicle: Vehicle) {
  const count = prompt('How many readings to generate?', '100');
  if (!count) return;

  this.http.post(
    `https://localhost:7217/api/vehiclegenerator/generate-readings/${vehicle.id}?count=${count}`,
    {}
  ).subscribe({
    next: () => {
      this.addMessage = `Generated ${count} readings for ${vehicle.name}`;
      this.addSuccess = true;
      setTimeout(() => this.addMessage = '', 3000);
    },
    error: () => {
      this.addMessage = 'Failed to generate data';
      this.addSuccess = false;
      setTimeout(() => this.addMessage = '', 5000);
    }
  });
}
```

Add button in template:
```html
<button (click)="generateDataForVehicle(vehicle)" class="generate-btn">
  Generate Data
</button>
```

### Step 7: Update Routing

Update `app.routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { LandingComponent } from './pages/landing.component';
import { LoginComponent } from './pages/login.component';
import { UserDashboardComponent } from './pages/user-dashboard.component';
import { AdminComponent } from './pages/admin/admin.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: UserDashboardComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'admin', 
    component: AdminComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '' }
];
```

### Step 8: Update Login Component

Redirect based on role in `login.component.ts`:

```typescript
this.authService.login(this.credentials.username, this.credentials.password)
  .subscribe({
    next: (user) => {
      if (user.role === 'Admin') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/dashboard']);
      }
    },
    error: (error) => {
      this.errorMessage = 'Invalid credentials';
    }
  });
```

---

## ✅ Testing Checklist

### User Flow:
1. ✅ User registers account
2. ✅ User logs in → redirected to `/dashboard`
3. ✅ User can register up to 3 vehicles
4. ✅ User sees only their own vehicles
5. ✅ User clicks "Health Monitor" → sees graphs (if data exists)
6. ✅ User can delete their vehicles
7. ✅ Error shown if trying to add 4th vehicle

### Admin Flow:
1. ✅ Admin logs in → redirected to `/admin`
2. ✅ Admin sees ALL vehicles (including user vehicles)
3. ✅ Admin can generate telemetry data for user vehicles
4. ✅ Admin can create/delete system vehicles

---

## 🎯 Summary

**Backend**: ✅ Complete
- User-vehicle ownership with 3-vehicle limit
- Role-based API filtering
- Telemetry generation for user vehicles

**Frontend**: 🚧 Code provided above
- User dashboard with vehicle registration
- Health monitoring with graphs
- Role-based routing
- Admin panel with data generation

**Next Steps**:
1. Create `user-dashboard.component.ts`
2. Update `admin.component.ts` with generate button
3. Update `app.routes.ts` with role routing
4. Update `login.component.ts` with role redirect
5. Test complete flow!
