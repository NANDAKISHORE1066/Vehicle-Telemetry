import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry.service';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>📊 System Overview</h2>
        <p>Real-time monitoring dashboard</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card glass-effect">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"/>
              <polygon points="12 15 17 21 7 21 12 15"/>
            </svg>
          </div>
          <div class="stat-content">
            <p class="stat-label">Total Vehicles</p>
            <h3 class="stat-value">{{ totalVehicles }}</h3>
            <span class="stat-change positive">+12% from last month</span>
          </div>
        </div>

        <div class="stat-card glass-effect">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <div class="stat-content">
            <p class="stat-label">Total Readings</p>
            <h3 class="stat-value">{{ totalReadings }}</h3>
            <span class="stat-change positive">+8.5% this week</span>
          </div>
        </div>

        <div class="stat-card glass-effect">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div class="stat-content">
            <p class="stat-label">Avg Speed</p>
            <h3 class="stat-value">{{ avgSpeed.toFixed(1) }} <span class="unit">km/h</span></h3>
            <span class="stat-change neutral">Stable</span>
          </div>
        </div>

        <div class="stat-card glass-effect">
          <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
            </svg>
          </div>
          <div class="stat-content">
            <p class="stat-label">Avg Temperature</p>
            <h3 class="stat-value">{{ avgTemp.toFixed(1) }} <span class="unit">°C</span></h3>
            <span class="stat-change warning">+2.3°C</span>
          </div>
        </div>
      </div>

      <div class="content-grid">
        <div class="card glass-effect">
          <div class="card-header">
            <h3>🚀 Active Vehicles</h3>
            <span class="badge">{{ activeVehicles }} Online</span>
          </div>
          <div class="active-vehicles-list">
            <div *ngFor="let vehicle of vehicles.slice(0, showAllVehicles ? vehicles.length : 8)" class="vehicle-item glass-effect">
              <div class="vehicle-avatar">{{ vehicle.name.charAt(0) }}</div>
              <div class="vehicle-info">
                <p class="vehicle-name">{{ vehicle.name }}</p>
                <p class="vehicle-model">{{ vehicle.model }}</p>
              </div>
              <div class="vehicle-status">
                <span class="status-dot active"></span>
                <span class="status-text">Active</span>
              </div>
            </div>
          </div>
          <button *ngIf="vehicles.length > 8" class="show-more-btn glass-effect" (click)="toggleShowAllVehicles()">
            {{ showAllVehicles ? '👆 Show Less' : '👇 Show More' }}
          </button>
        </div>
      </div>

      <div class="loading-overlay" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading data...</p>
      </div>
    </div>
  `,
  styleUrls: ['./overview.component.css']
})
export class OverviewComponent implements OnInit {
  totalVehicles = 0;
  totalReadings = 0;
  avgSpeed = 0;
  avgTemp = 0;
  activeVehicles = 0;
  vehicles: any[] = [];
  loading = true;
  showAllVehicles = false;

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadData();
  }

  toggleShowAllVehicles(): void {
    this.showAllVehicles = !this.showAllVehicles;
  }

  loadData(): void {
    console.log('Overview Component - Loading vehicles...');
    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        console.log('Overview Component - Received vehicles:', vehicles);
        this.vehicles = vehicles;
        this.totalVehicles = vehicles.length;
        this.activeVehicles = Math.floor(vehicles.length * 0.85);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading vehicles', error);
        this.loading = false;
      }
    });

    this.telemetryService.getReadings().subscribe({
      next: (readings) => {
        this.totalReadings = readings.length;
        const speeds = readings.filter(r => r.speed).map(r => r.speed!);
        const temps = readings.filter(r => r.engineTemp).map(r => r.engineTemp!);
        this.avgSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
        this.avgTemp = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : 0;
      },
      error: (error) => {
        console.error('Error loading readings', error);
      }
    });
  }
}



