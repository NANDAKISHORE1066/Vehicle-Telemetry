import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TelemetryService } from '../services/telemetry.service';
import { AuthService } from '../services/auth.service';
import { ThemeService } from '../services/theme.service';
import { Vehicle, VehicleReading } from '../models/telemetry.models';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ThemeToggleComponent } from '../components/layout/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective, ThemeToggleComponent],
  template: `
    <div class="dashboard-container">
      <!-- Professional Header with VMS Branding -->
      <div class="vms-header">
        <div class="header-brand">
          <!-- VMS Car Logo -->
          <div class="vms-car-logo">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Car Body -->
              <path d="M8 28h32v4H8v-4z" fill="white" opacity="0.9"/>
              <path d="M7 20l5-10h24l5 10v8H7v-8z" fill="white" stroke="white" stroke-width="1.5"/>
              <!-- Wheels -->
              <circle cx="14" cy="30" r="4" fill="white" stroke="#1e40af" stroke-width="2"/>
              <circle cx="34" cy="30" r="4" fill="white" stroke="#1e40af" stroke-width="2"/>
              <!-- Windows -->
              <path d="M14 12h8l2 6h-12z" fill="#3b82f6" opacity="0.6"/>
              <path d="M26 12h8l2 6h-12z" fill="#3b82f6" opacity="0.6"/>
              <!-- VMS Text -->
              <text x="24" y="23" font-family="Arial, sans-serif" font-size="6" font-weight="bold" fill="#1e40af" text-anchor="middle">VMS</text>
            </svg>
          </div>
          <div class="brand-text">
            <h1>Vehicle Management System</h1>
            <p>Real-time Telemetry & Analytics</p>
          </div>
        </div>
        <div class="header-actions">
          <app-theme-toggle></app-theme-toggle>
          <div class="user-info">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>{{ authService.username }}</span>
          </div>
          <button (click)="logout()" class="logout-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </div>

      <!-- Enhanced Registration Card -->
      <div class="registration-card" *ngIf="canAddMore">
        <div class="card-header-section">
          <div class="card-header-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            <div>
              <h2>Register New Vehicle</h2>
              <p class="vehicle-count">{{ vehicles.length }}/3 vehicles registered</p>
            </div>
          </div>
          <div class="vehicle-type-icons">
            <svg class="type-icon car" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 17h14v2h-14v-2z"/>
              <path d="M4 12l3-7h10l3 7v5h-16v-5z"/>
              <circle cx="7" cy="17" r="2"/>
              <circle cx="17" cy="17" r="2"/>
            </svg>
            <svg class="type-icon bike" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="5" cy="18" r="3"/>
              <circle cx="19" cy="18" r="3"/>
              <path d="M5 18L12 5L19 18"/>
            </svg>
            <svg class="type-icon truck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="1" y="6" width="15" height="10"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
        </div>
        <form (ngSubmit)="registerVehicle()" class="reg-form">
          <div class="form-field">
            <label>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Vehicle Name
            </label>
            <input [(ngModel)]="newVehicle.name" name="name" placeholder="e.g., My Tesla" required>
          </div>
          <div class="form-field">
            <label>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Model
            </label>
            <input [(ngModel)]="newVehicle.model" name="model" placeholder="e.g., Model 3" required>
          </div>
          <div class="form-field">
            <label>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 17h14v2h-14v-2z"/>
                <path d="M4 12l3-7h10l3 7v5h-16v-5z"/>
              </svg>
              Vehicle Type
            </label>
            <select [(ngModel)]="newVehicle.type" name="type" required>
              <option value="">Choose type...</option>
              <option value="Car">🚗 Car</option>
              <option value="Bike">🏍️ Bike</option>
              <option value="Truck">🚚 Truck</option>
              <option value="Van">🚐 Van</option>
              <option value="Bus">🚌 Bus</option>
            </select>
          </div>
          <button type="submit" [disabled]="!isFormValid()" class="submit-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            Register Vehicle
          </button>
        </form>
        <div *ngIf="message" [class.success]="messageType==='success'" [class.error]="messageType==='error'" class="message">
          <svg *ngIf="messageType==='success'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <svg *ngIf="messageType==='error'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          {{ message }}
        </div>
      </div>

      <div *ngIf="!canAddMore" class="limit-msg">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        Vehicle limit reached (3/3)
      </div>

      <!-- Enhanced My Vehicles Section -->
      <div class="vehicles-section">
        <div class="section-header">
          <div class="header-content">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="1" y="3" width="15" height="13"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            <div>
              <h2>My Vehicles</h2>
              <p class="section-subtitle">Manage and monitor your registered vehicles</p>
            </div>
          </div>
          <div class="vehicle-stats-badge">
            <span class="count">{{ vehicles.length }}</span>
            <span class="label">Vehicles</span>
          </div>
        </div>
        <div *ngIf="vehicles.length === 0" class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 17h14v2h-14v-2z"/>
              <path d="M4 12l3-7h10l3 7v5h-16v-5z"/>
              <circle cx="7" cy="17" r="2"/>
              <circle cx="17" cy="17" r="2"/>
            </svg>
          </div>
          <h3>No Vehicles Yet</h3>
          <p>Start by registering your first vehicle above to monitor its telemetry data</p>
        </div>
        <div class="vehicles-grid">
          <div *ngFor="let vehicle of vehicles" class="vehicle-card">
            <div class="v-header">
              <div class="v-icon-wrapper">
                <div class="v-icon" [class.car]="vehicle.type === 'Car'" [class.bike]="vehicle.type === 'Bike'" [class.truck]="vehicle.type === 'Truck'">
                  <svg *ngIf="vehicle.type === 'Car'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 17h14v2h-14v-2z"/>
                    <path d="M4 12l3-7h10l3 7v5h-16v-5z"/>
                    <circle cx="7" cy="17" r="2"/>
                    <circle cx="17" cy="17" r="2"/>
                  </svg>
                  <svg *ngIf="vehicle.type === 'Bike'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="5" cy="18" r="3"/>
                    <circle cx="19" cy="18" r="3"/>
                    <path d="M5 18L12 5L19 18"/>
                  </svg>
                  <svg *ngIf="vehicle.type === 'Truck'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="6" width="15" height="10"/>
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                    <circle cx="5.5" cy="18.5" r="2.5"/>
                    <circle cx="18.5" cy="18.5" r="2.5"/>
                  </svg>
              </div>
              <div>
                <h3>{{ vehicle.name }}</h3>
                <p>{{ vehicle.model }} • {{ vehicle.type }}</p>
                <span *ngIf="!vehicle.isApproved" class="pending-badge">⏱️ Pending Approval</span>
              </div>
            </div>
            <div class="v-actions">
              <button (click)="selectVehicle(vehicle)" 
                      [class.active]="selectedVehicle?.id === vehicle.id"
                      [disabled]="!vehicle.isApproved">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
                {{ vehicle.isApproved ? 'Monitor' : 'Awaiting Approval' }}
              </button>
              <button (click)="deleteVehicle(vehicle)" class="del-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Health Monitor Section -->
      <div *ngIf="selectedVehicle" class="monitor-section">
        <div class="monitor-header">
          <div class="monitor-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
            <h2>Health Monitor: {{ selectedVehicle.name }}</h2>
          </div>
          <button (click)="closeMonitor()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Close
          </button>
        </div>

        <div class="filters">
          <button *ngFor="let p of periods" (click)="setPeriod(p.value)" [class.active]="period === p.value">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            {{ p.label }}
          </button>
        </div>

        <div *ngIf="loading" class="loading">
          <div class="spinner"></div>
          <p>Loading data...</p>
        </div>

        <div *ngIf="!loading && readings.length === 0" class="no-data">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 3v18h18"/>
            <path d="M18 17V9"/>
            <path d="M13 17V5"/>
            <path d="M8 17v-3"/>
          </svg>
          <p>No telemetry data available for this vehicle yet.</p>
          <p class="hint">Contact administrator to load sample data</p>
        </div>

        <div *ngIf="!loading && readings.length > 0" class="stats-grid">
          <div class="stat-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            <div>
              <h4>Top Speed</h4>
              <p>{{ stats.maxSpeed | number:'1.0-0' }} <span>km/h</span></p>
            </div>
          </div>
          <div class="stat-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
            </svg>
            <div>
              <h4>Avg Temp</h4>
              <p>{{ stats.avgTemp | number:'1.0-0' }} <span>°C</span></p>
            </div>
          </div>
          <div class="stat-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7"/>
              <path d="M3 7l9-4 9 4"/>
              <path d="M12 3v18"/>
            </svg>
            <div>
              <h4>Avg Fuel</h4>
              <p>{{ stats.avgFuel | number:'1.0-0' }} <span>%</span></p>
            </div>
          </div>
          <div class="stat-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <div>
              <h4>Distance</h4>
              <p>{{ stats.distance | number:'1.0-1' }} <span>km</span></p>
            </div>
          </div>
        </div>

        <div *ngIf="!loading && readings.length > 0" class="charts-grid">
          <div class="chart-box">
            <h4>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Speed Over Time
            </h4>
            <canvas baseChart [data]="speedChart" [options]="chartOpts" type="line"></canvas>
          </div>
          <div class="chart-box">
            <h4>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>
              </svg>
              Engine Temperature
            </h4>
            <canvas baseChart [data]="tempChart" [options]="chartOpts" type="line"></canvas>
          </div>
          <div class="chart-box">
            <h4>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7"/>
              </svg>
              Fuel Level
            </h4>
            <canvas baseChart [data]="fuelChart" [options]="chartOpts" type="line"></canvas>
          </div>
          <div class="chart-box">
            <h4>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
              </svg>
              RPM Distribution
            </h4>
            <canvas baseChart [data]="rpmChart" [options]="chartOpts" type="bar"></canvas>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 0; min-height: 100vh; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); }

    /* Professional VMS Header */
    .vms-header { 
      background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
      padding: 0.75rem 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
      margin-bottom: 2rem;
    }

    .header-brand { display: flex; align-items: center; gap: 0.75rem; }

    .vms-car-logo {
      width: 48px;
      height: 48px;
      padding: 6px;
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .vms-car-logo svg {
      width: 100%;
      height: 100%;
    }

    .brand-text h1 {
      margin: 0; 
      font-size: 0.95rem; 
      font-weight: 700; 
      color: white;
      text-shadow: none;
    }
    .brand-text p { 
      margin: 0.125rem 0 0 0; 
      font-size: 0.65rem; 
      color: rgba(255,255,255,0.9);
    }

    .header-actions { display: flex; align-items: center; gap: 0.75rem; }
    .user-info { 
      display: flex; 
      align-items: center; 
      gap: 0.35rem; 
      background: rgba(255,255,255,0.15);
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      color: white;
      font-weight: 500;
      font-size: 0.8rem;
    }
    .user-info svg { width: 14px; height: 14px; }

    .logout-btn { 
      display: flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.35rem 0.75rem; 
      background: rgba(255,255,255,0.2); 
      color: white; 
      border: 1px solid rgba(255,255,255,0.3); 
      border-radius: 6px; 
      cursor: pointer;
      font-weight: 600;
      font-size: 0.75rem;
      transition: all 0.3s ease;
    }
    .logout-btn:hover { background: rgba(255,255,255,0.3); transform: translateY(-1px); }
    .logout-btn svg { width: 14px; height: 14px; }

    /* Content Area */
    .dashboard-container > *:not(.vms-header) { padding: 0 1rem; max-width: 1400px; margin: 0 auto; }

    .registration-card { 
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(30, 64, 175, 0.05) 100%);
      padding: 2rem; 
      border-radius: 16px; 
      margin: 0 auto 3rem;
      backdrop-filter: blur(10px);
      border: 2px solid rgba(59, 130, 246, 0.2);
      box-shadow: 0 4px 20px rgba(59, 130, 246, 0.1);
    }

    .card-header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1.5rem;
    }

    .card-header-icon { 
      display: flex; 
      align-items: center; 
      gap: 1rem;
    }

    .card-header-icon svg { 
      width: 40px; 
      height: 40px; 
      padding: 8px;
      background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
      border-radius: 12px;
      color: white;
    }

    .card-header-icon h2 { 
      margin: 0; 
      color: #e2e8f0; 
      font-size: 1.5rem;
      font-weight: 700;
    }

    .vehicle-count {
      font-size: 0.85rem;
      color: #94a3b8;
      margin: 0.25rem 0 0 0;
    }

    .vehicle-type-icons {
      display: flex;
      gap: 1rem;
    }

    .type-icon {
      width: 36px;
      height: 36px;
      padding: 6px;
      border-radius: 8px;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      transition: all 0.3s ease;
    }

    .type-icon.car { color: #3b82f6; }
    .type-icon.bike { color: #10b981; }
    .type-icon.truck { color: #f59e0b; }

    .type-icon:hover {
      transform: translateY(-3px);
      background: rgba(255,255,255,0.1);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .reg-form { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
      gap: 1.5rem; 
      align-items: end;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-field label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: #94a3b8;
    }

    .form-field label svg {
      width: 16px;
      height: 16px;
      color: #3b82f6;
    }

    .reg-form input, .reg-form select { 
      padding: 0.75rem 1rem; 
      border: 1px solid rgba(59, 130, 246, 0.2); 
      border-radius: 10px; 
      background: rgba(0,0,0,0.2); 
      color: white;
      font-size: 0.9rem;
      transition: all 0.3s ease;
    }

    .reg-form input:focus, .reg-form select:focus {
      outline: none;
      border-color: #3b82f6;
      background: rgba(0,0,0,0.3);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .reg-form input::placeholder {
      color: #64748b;
    }

    .submit-btn { 
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem 2rem; 
      background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%); 
      color: white; 
      border: none; 
      border-radius: 10px; 
      cursor: pointer;
      font-weight: 600;
      font-size: 0.95rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .submit-btn:hover:not(:disabled) { 
      transform: translateY(-2px); 
      box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4); 
    }

    .submit-btn:disabled { 
      opacity: 0.5; 
      cursor: not-allowed; 
    }

    .submit-btn svg { 
      width: 18px; 
      height: 18px; 
    }

    .message { 
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem; 
      border-radius: 10px; 
      margin-top: 1.5rem; 
      font-weight: 500;
      font-size: 0.9rem;
    }

    .message svg {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    .message.success { 
      background: rgba(34,197,94,0.15); 
      color: #22c55e; 
      border: 1px solid rgba(34,197,94,0.3); 
    }

    .message.error { 
      background: rgba(239,68,68,0.15); 
      color: #ef4444; 
      border: 1px solid rgba(239,68,68,0.3); 
    }

    .limit-msg { 
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem; 
      background: rgba(245,158,11,0.2); 
      color: #f59e0b; 
      border-radius: 6px; 
      margin: 1rem auto;
      border: 1px solid rgba(245,158,11,0.3);
      font-weight: 600;
      font-size: 0.8rem;
    }
    .limit-msg svg { width: 18px; height: 18px; }

    .vehicles-section { margin: 0 auto 3rem; }

    .section-header { 
      display: flex; 
      justify-content: space-between;
      align-items: center; 
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid rgba(59, 130, 246, 0.2);
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .section-header svg { 
      width: 36px; 
      height: 36px; 
      color: #3b82f6;
      padding: 8px;
      background: rgba(59, 130, 246, 0.1);
      border-radius: 10px;
    }

    .section-header h2 { 
      margin: 0; 
      color: #e2e8f0; 
      font-size: 1.75rem;
      font-weight: 700;
    }

    .section-subtitle {
      font-size: 0.9rem;
      color: #94a3b8;
      margin: 0.25rem 0 0 0;
    }

    .vehicle-stats-badge {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .vehicle-stats-badge .count {
      font-size: 2rem;
      font-weight: 700;
      color: white;
      line-height: 1;
    }

    .vehicle-stats-badge .label {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.8);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .empty-state { 
      text-align: center; 
      padding: 3rem 2rem;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(30, 64, 175, 0.05) 100%);
      border-radius: 16px;
      border: 2px dashed rgba(59, 130, 246, 0.3);
    }

    .empty-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 1.5rem;
      padding: 20px;
      background: rgba(59, 130, 246, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .empty-icon svg { 
      width: 100%; 
      height: 100%; 
      color: #3b82f6;
    }

    .empty-state h3 {
      color: #e2e8f0;
      font-size: 1.5rem;
      margin: 0 0 0.5rem 0;
    }

    .empty-state p { 
      color: #94a3b8; 
      font-size: 1rem;
      margin: 0;
    }

    .vehicles-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); 
      gap: 2rem; 
      margin-bottom: 1.5rem;
    }

    .vehicle-card { 
      background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%); 
      padding: 1.5rem; 
      border-radius: 16px; 
      border: 1px solid rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .vehicle-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #3b82f6 0%, #1e40af 100%);
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .vehicle-card:hover { 
      transform: translateY(-5px); 
      box-shadow: 0 8px 30px rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.3);
    }

    .vehicle-card:hover::before {
      opacity: 1;
    }

    .v-header { 
      display: flex; 
      align-items: center; 
      gap: 0.75rem; 
      margin-bottom: 1rem; 
    }

    .v-icon-wrapper {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .v-icon { 
      width: 50px; 
      height: 50px; 
      padding: 10px;
      border-radius: 12px; 
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.3s ease;
    }

    .v-icon.car { 
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(30, 64, 175, 0.1) 100%); 
      color: #3b82f6;
    }

    .v-icon.bike { 
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.1) 100%); 
      color: #10b981;
    }

    .v-icon.truck { 
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.1) 100%); 
      color: #f59e0b;
    }

    .vehicle-card:hover .v-icon {
      transform: scale(1.1) rotate(5deg);
    }

    .v-icon svg { width: 100%; height: 100%; }
    .v-header h3 { margin: 0; font-size: 0.95rem; color: #e2e8f0; }
    .v-header p { margin: 0.15rem 0 0 0; color: #94a3b8; font-size: 0.75rem; }

    .pending-badge {
      display: inline-block;
      margin-top: 0.35rem;
      padding: 0.25rem 0.6rem;
      background: rgba(245, 158, 11, 0.2);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 12px;
      font-size: 0.65rem;
      font-weight: 600;
    }

    .v-actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
    .v-actions button { 
      flex: 1; 
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      padding: 0.5rem; 
      border: none; 
      border-radius: 6px; 
      cursor: pointer; 
      background: rgba(102,126,234,0.2); 
      color: #a78bfa;
      border: 1px solid rgba(102,126,234,0.3);
      font-weight: 600;
      font-size: 0.75rem;
      transition: all 0.3s ease;
    }
    .v-actions button:hover { background: rgba(102,126,234,0.3); }
    .v-actions button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      background: rgba(100, 116, 139, 0.2) !important;
      color: #64748b !important;
      border-color: rgba(100, 116, 139, 0.2) !important;
    }
    .v-actions button:disabled:hover {
      background: rgba(100, 116, 139, 0.2) !important;
    }
    .v-actions button svg { width: 14px; height: 14px; }
    .v-actions button.active { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: white; border-color: transparent; }
    .del-btn { background: rgba(239,68,68,0.2) !important; color: #ef4444 !important; border-color: rgba(239,68,68,0.3) !important; }
    .del-btn:hover { background: rgba(239,68,68,0.3) !important; }

    .monitor-section { 
      background: rgba(255,255,255,0.05); 
      padding: 1.5rem; 
      border-radius: 8px; 
      margin: 2.5rem auto 2rem;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .monitor-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .monitor-title { display: flex; align-items: center; gap: 0.5rem; }
    .monitor-title svg { width: 20px; height: 20px; color: #667eea; }
    .monitor-header h2 { margin: 0; color: #e2e8f0; font-size: 1rem; }
    .monitor-header button { 
      display: flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.35rem 0.75rem; 
      background: rgba(255,255,255,0.1); 
      border: 1px solid rgba(255,255,255,0.2); 
      border-radius: 6px; 
      color: white; 
      cursor: pointer;
      font-weight: 600;
      font-size: 0.75rem;
    }
    .monitor-header button:hover { background: rgba(255,255,255,0.15); }
    .monitor-header button svg { width: 14px; height: 14px; }

    .filters { display: flex; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap; }
    .filters button { 
      display: flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.4rem 0.75rem; 
      border: 1px solid rgba(255,255,255,0.2); 
      background: rgba(255,255,255,0.05); 
      color: #94a3b8; 
      border-radius: 6px; 
      cursor: pointer;
      font-weight: 600;
      font-size: 0.75rem;
      transition: all 0.3s ease;
    }
    .filters button:hover { background: rgba(255,255,255,0.1); color: #e2e8f0; }
    .filters button svg { width: 12px; height: 12px; }
    .filters button.active { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
      color: white; 
      border-color: transparent;
    }

    .loading { text-align: center; padding: 2rem; color: #94a3b8; font-size: 0.85rem; }
    .spinner { 
      width: 32px; 
      height: 32px; 
      border: 3px solid rgba(102,126,234,0.2); 
      border-top-color: #667eea; 
      border-radius: 50%; 
      animation: spin 1s linear infinite;
      margin: 0 auto 0.75rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .no-data { 
      text-align: center; 
      padding: 2rem 1rem; 
      color: #94a3b8;
      font-size: 0.85rem;
      background: rgba(255,255,255,0.03);
      border-radius: 8px;
    }
    .no-data svg { width: 40px; height: 40px; margin-bottom: 0.75rem; opacity: 0.5; }
    .no-data p { margin: 0.35rem 0; font-size: 0.85rem; }
    .no-data .hint { font-size: 0.75rem; color: #64748b; }

    .stats-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); 
      gap: 0.75rem; 
      margin: 0 0 1.5rem 0; 
    }
    .stat-card { 
      background: rgba(255,255,255,0.05); 
      padding: 0.75rem; 
      border-radius: 8px; 
      border: 1px solid rgba(255,255,255,0.1);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
    }
    .stat-card:hover { transform: translateY(-1px); box-shadow: 0 2px 6px rgba(102,126,234,0.1); }
    .stat-card svg { width: 24px; height: 24px; color: #667eea; flex-shrink: 0; }
    .stat-card h4 { margin: 0 0 0.25rem 0; font-size: 0.65rem; color: #94a3b8; text-transform: uppercase; }
    .stat-card p { 
      margin: 0; 
      font-size: 1.1rem; 
      font-weight: 700; 
      color: #e2e8f0;
    }
    .stat-card p span { font-size: 0.7rem; color: #94a3b8; font-weight: 400; }

    .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    .chart-box { 
      background: rgba(255,255,255,0.05); 
      padding: 1rem;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .chart-box h4 { 
      display: flex;
      align-items: center;
      gap: 0.35rem;
      margin: 0 0 0.75rem 0; 
      color: #e2e8f0;
      font-size: 0.85rem;
    }
    .chart-box h4 svg { width: 16px; height: 16px; color: #667eea; }

    @media (max-width: 768px) {
      .vms-header { flex-direction: column; gap: 1rem; padding: 1rem; }
      .header-brand { flex-direction: column; text-align: center; }
      .header-actions { flex-direction: column; width: 100%; }
      .user-info, .logout-btn { width: 100%; justify-content: center; }
      .reg-form { grid-template-columns: 1fr; }
      .vehicles-grid { grid-template-columns: 1fr; }
      .charts-grid { grid-template-columns: 1fr; }
      .stats-grid { grid-template-columns: 1fr; }
    }

    /* Light Mode Overrides */
    :host-context(.light-theme) .dashboard-container {
      color: #0f172a;
    }

    :host-context(.light-theme) .vms-header {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    }

    :host-context(.light-theme) .registration-card {
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.08);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }

    :host-context(.light-theme) .card-header-icon h2 {
      color: #0f172a;
    }

    :host-context(.light-theme) .vehicle-count {
      color: #64748b;
    }

    :host-context(.light-theme) .form-field label {
      color: #475569;
    }

    :host-context(.light-theme) .reg-form input,
    :host-context(.light-theme) .reg-form select {
      background: #f8fafc;
      color: #0f172a;
      border-color: rgba(59, 130, 246, 0.3);
    }

    :host-context(.light-theme) .reg-form input::placeholder {
      color: #94a3b8;
    }

    :host-context(.light-theme) .section-header h2 {
      color: #0f172a;
    }

    :host-context(.light-theme) .section-subtitle {
      color: #64748b;
    }

    :host-context(.light-theme) .empty-state {
      background: #f8fafc;
      border-color: rgba(59, 130, 246, 0.2);
    }

    :host-context(.light-theme) .empty-state h3 {
      color: #0f172a;
    }

    :host-context(.light-theme) .empty-state p {
      color: #64748b;
    }

    :host-context(.light-theme) .vehicle-card {
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.08);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    :host-context(.light-theme) .vehicle-card:hover {
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.15);
      border-color: rgba(59, 130, 246, 0.3);
    }

    :host-context(.light-theme) .v-header h3 {
      color: #0f172a;
    }

    :host-context(.light-theme) .v-header p {
      color: #64748b;
    }

    :host-context(.light-theme) .v-actions button {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
      border-color: rgba(59, 130, 246, 0.2);
    }

    :host-context(.light-theme) .v-actions button:hover {
      background: rgba(59, 130, 246, 0.2);
    }

    :host-context(.light-theme) .del-btn {
      background: rgba(239, 68, 68, 0.1) !important;
      color: #dc2626 !important;
      border-color: rgba(239, 68, 68, 0.2) !important;
    }

    :host-context(.light-theme) .del-btn:hover {
      background: rgba(239, 68, 68, 0.2) !important;
    }

    :host-context(.light-theme) .monitor-section {
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.08);
    }

    :host-context(.light-theme) .monitor-header h2 {
      color: #0f172a;
    }

    :host-context(.light-theme) .monitor-header button {
      background: rgba(59, 130, 246, 0.1);
      border-color: rgba(59, 130, 246, 0.2);
      color: #3b82f6;
    }

    :host-context(.light-theme) .monitor-header button:hover {
      background: rgba(59, 130, 246, 0.2);
    }

    :host-context(.light-theme) .filters button {
      background: #f8fafc;
      color: #475569;
      border-color: rgba(0, 0, 0, 0.1);
    }

    :host-context(.light-theme) .filters button.active {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
    }

    :host-context(.light-theme) .stat-card {
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.08);
    }

    :host-context(.light-theme) .stat-card h4 {
      color: #64748b;
    }

    :host-context(.light-theme) .stat-card p {
      color: #0f172a;
    }

    :host-context(.light-theme) .stat-card p span {
      color: #64748b;
    }

    :host-context(.light-theme) .chart-box {
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.08);
    }

    :host-context(.light-theme) .chart-box h4 {
      color: #0f172a;
    }

    :host-context(.light-theme) .limit-msg {
      background: rgba(245, 158, 11, 0.1);
      border-color: rgba(245, 158, 11, 0.3);
      color: #d97706;
    }

    :host-context(.light-theme) .pending-badge {
      background: rgba(245, 158, 11, 0.15);
      color: #d97706;
      border-color: rgba(245, 158, 11, 0.3);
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
        this.message = 'Vehicle "' + v.name + '" registered! Wait for admin approval to monitor telemetry data.';
        this.messageType = 'success';
        this.newVehicle = { name: '', model: '', type: '' };
        this.loadVehicles();
        setTimeout(() => this.message = '', 5000);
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
    this.stats.maxSpeed = Math.max(...this.readings.map(r => r.speed || 0));
    this.stats.avgTemp = this.readings.reduce((a, r) => a + (r.engineTemp || 0), 0) / this.readings.length;
    this.stats.avgFuel = this.readings.reduce((a, r) => a + (r.fuelLevel || 0), 0) / this.readings.length;
    this.stats.distance = Math.max(...this.readings.map(r => r.distance || 0)) / 1000;
  }

  updateCharts() {
    const labels = this.readings.map(r => new Date(r.timestamp).toLocaleTimeString());
    this.speedChart = { labels, datasets: [{ data: this.readings.map(r => r.speed || 0), label: 'Speed', borderColor: '#667eea', fill: false }] };
    this.tempChart = { labels, datasets: [{ data: this.readings.map(r => r.engineTemp || 0), label: 'Temp', borderColor: '#f59e0b', fill: false }] };
    this.fuelChart = { labels, datasets: [{ data: this.readings.map(r => r.fuelLevel || 0), label: 'Fuel', borderColor: '#22c55e', fill: false }] };
    this.rpmChart = { labels, datasets: [{ data: this.readings.map(r => r.rpm || 0), label: 'RPM', backgroundColor: '#764ba2' }] };
  }

  deleteVehicle(v: Vehicle) {
    if (!confirm('Delete "' + v.name + '"?')) return;
    this.telemetryService.deleteVehicle(v.id).subscribe({
      next: () => {
        this.message = 'Vehicle deleted!';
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
