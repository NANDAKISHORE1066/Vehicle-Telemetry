import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { TelemetryService } from '../../services/telemetry.service';
import { ThemeService } from '../../services/theme.service';
import { HourlyTemp, Vehicle, VehicleReading } from '../../models/telemetry.models';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>📈 Analytics Dashboard</h2>
        <p>Comprehensive performance metrics and visualizations</p>
      </div>

      <!-- Vehicle Selector -->
      <div class="controls-panel glass-effect">
        <label class="control-label">Select Vehicle for Detailed Analysis:</label>
        <select class="vehicle-select glass-effect" [(ngModel)]="selectedVehicleId" (change)="onVehicleChange()">
          <option value="">All Vehicles</option>
          <option *ngFor="let vehicle of vehicles" [value]="vehicle.id">
            {{ vehicle.name }} - {{ vehicle.model }}
          </option>
        </select>
      </div>

      <!-- Charts Grid -->
      <div class="charts-grid">
        <!-- Speed Distribution Donut -->
        <div class="chart-card glass-effect">
          <div class="chart-header">
            <h4 class="chart-title">⚡ Speed Distribution</h4>
            <p class="chart-description">{{ getChartDescription('speed') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="speedDonutData"
              [options]="donutOptions"
              [type]="'doughnut'">
            </canvas>
          </div>
        </div>

        <!-- Temperature Distribution Donut -->
        <div class="chart-card glass-effect">
          <div class="chart-header">
            <h4 class="chart-title">🌡️ Temperature Distribution</h4>
            <p class="chart-description">{{ getChartDescription('temp') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="tempDonutData"
              [options]="donutOptions"
              [type]="'doughnut'">
            </canvas>
          </div>
        </div>

        <!-- Speed Over Time Line -->
        <div class="chart-card glass-effect full-width">
          <div class="chart-header">
            <h4 class="chart-title">📈 Speed vs Time</h4>
            <p class="chart-description">{{ getChartDescription('speedTime') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="speedOverTimeData"
              [options]="lineChartOptions"
              [type]="'line'">
            </canvas>
          </div>
        </div>

        <!-- Temperature Over Time Line -->
        <div class="chart-card glass-effect full-width">
          <div class="chart-header">
            <h4 class="chart-title">🌡️ Engine Temperature vs Time</h4>
            <p class="chart-description">{{ getChartDescription('tempTime') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="tempOverTimeData"
              [options]="lineChartOptions"
              [type]="'line'">
            </canvas>
          </div>
        </div>

        <!-- Distance Covered Line -->
        <div class="chart-card glass-effect full-width">
          <div class="chart-header">
            <h4 class="chart-title">🛣️ Distance Covered vs Time</h4>
            <p class="chart-description">{{ getChartDescription('distance') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="distanceOverTimeData"
              [options]="lineChartOptions"
              [type]="'line'">
            </canvas>
          </div>
        </div>

        <!-- RPM Over Time Line -->
        <div class="chart-card glass-effect full-width">
          <div class="chart-header">
            <h4 class="chart-title">⚙️ Engine RPM vs Time</h4>
            <p class="chart-description">{{ getChartDescription('rpm') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="rpmOverTimeData"
              [options]="lineChartOptions"
              [type]="'line'">
            </canvas>
          </div>
        </div>

        <!-- Fuel Level Over Time Line -->
        <div class="chart-card glass-effect full-width">
          <div class="chart-header">
            <h4 class="chart-title">⛽ Fuel Level vs Time</h4>
            <p class="chart-description">{{ getChartDescription('fuel') }}</p>
          </div>
          <div class="chart-container" *ngIf="!loading">
            <canvas baseChart
              [data]="fuelOverTimeData"
              [options]="lineChartOptions"
              [type]="'line'">
            </canvas>
          </div>
        </div>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading analytics...</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 1rem; }
    .page-header h2 { font-size: 1.2rem; font-weight: 700; margin: 0 0 0.2rem 0; color: #e2e8f0; }
    .page-header p { color: #94a3b8; font-size: 0.7rem; margin: 0 0 0.8rem 0; }

    .controls-panel { display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.8rem; border-radius: 8px; margin-bottom: 0.8rem; }
    .control-label { color: #e2e8f0; font-weight: 600; font-size: 0.7rem; }
    .vehicle-select { 
      padding: 0.4rem 0.6rem; 
      border-radius: 6px; 
      border: 1px solid rgba(167, 139, 250, 0.3); 
      background: rgba(15, 23, 42, 0.8); 
      color: #e2e8f0; 
      font-size: 0.7rem; 
      cursor: pointer; 
      min-width: 180px; 
    }
    .vehicle-select option { 
      background: rgba(15, 23, 42, 0.95); 
      color: #e2e8f0; 
      padding: 0.3rem; 
      font-size: 0.7rem;
    }
    .vehicle-select:focus { outline: none; border-color: #a78bfa; }

    .charts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 0.8rem; }
    .chart-card { padding: 0.8rem; border-radius: 10px; }
    .chart-card.full-width { grid-column: 1 / -1; }

    .chart-header { margin-bottom: 0.6rem; border-bottom: 1px solid rgba(167, 139, 250, 0.2); padding-bottom: 0.5rem; }
    .chart-title { font-size: 0.8rem; font-weight: 700; color: #e2e8f0; margin: 0 0 0.3rem 0; display: flex; align-items: center; gap: 0.3rem; }
    .chart-description { font-size: 0.6rem; color: #94a3b8; margin: 0; font-style: italic; }

    .chart-container { height: 220px; position: relative; }
    .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; }
    .spinner { width: 35px; height: 35px; border: 3px solid rgba(167, 139, 250, 0.3); border-top-color: #a78bfa; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Light Theme Overrides */
    :host-context(.light-theme) .page-header h2 { color: #1e293b; }
    :host-context(.light-theme) .page-header p { color: #64748b; }
    :host-context(.light-theme) .control-label { color: #1e293b; }
    :host-context(.light-theme) .vehicle-select { background: rgba(255, 255, 255, 0.9); color: #1e293b; border-color: rgba(102, 126, 234, 0.3); }
    :host-context(.light-theme) .vehicle-select option { background: rgba(255, 255, 255, 0.98); color: #1e293b; }
    :host-context(.light-theme) .chart-title { color: #1e293b; }
    :host-context(.light-theme) .chart-description { color: #64748b; }
    :host-context(.light-theme) .loading p { color: #64748b; }
  `]
})
export class AnalyticsComponent implements OnInit {
  loading = true;
  vehicles: Vehicle[] = [];
  selectedVehicleId: any = '';
  allReadings: VehicleReading[] = [];

 
  speedDonutData: ChartConfiguration['data'] = { datasets: [], labels: [] };
  tempDonutData: ChartConfiguration['data'] = { datasets: [], labels: [] };
  speedOverTimeData: ChartConfiguration['data'] = { datasets: [], labels: [] };
  tempOverTimeData: ChartConfiguration['data'] = { datasets: [], labels: [] };
  distanceOverTimeData: ChartConfiguration['data'] = { datasets: [], labels: [] };
  rpmOverTimeData: ChartConfiguration['data'] = { datasets: [], labels: [] };
  fuelOverTimeData: ChartConfiguration['data'] = { datasets: [], labels: [] };

  
  donutOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom', labels: { color: '#e2e8f0', font: { size: 11 }, padding: 15 } },
      tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', titleColor: '#e2e8f0', bodyColor: '#94a3b8' }
    }
  };

  lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top', labels: { color: '#e2e8f0', font: { size: 12 } } },
      tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)' }
    },
    scales: {
      x: { 
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94a3b8', font: { size: 11 } }
      },
      y: { 
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94a3b8', font: { size: 11 } }
      }
    }
  };

  constructor(
    private telemetryService: TelemetryService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.loadVehicles();
    this.loadAllData();

   
    this.themeService.darkMode$.subscribe(isDark => {
      this.updateChartColors(isDark);
    });
  }

  loadVehicles(): void {
    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
      },
      error: (error) => console.error('Error loading vehicles', error)
    });
  }

  updateChartColors(isDark: boolean): void {
    const textColor = isDark ? '#e2e8f0' : '#1e293b';
    const secondaryTextColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const tooltipBg = isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.95)';

    
    this.donutOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { 
          display: true, 
          position: 'bottom', 
          labels: { 
            color: textColor, 
            font: { size: 11 }, 
            padding: 15 
          } 
        },
        tooltip: { 
          backgroundColor: tooltipBg, 
          titleColor: textColor, 
          bodyColor: secondaryTextColor,
          borderColor: isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(0, 0, 0, 0.1)',
          borderWidth: 1
        }
      }
    };

    
    this.lineChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { 
          display: true, 
          position: 'top', 
          labels: { 
            color: textColor, 
            font: { size: 12 } 
          } 
        },
        tooltip: { 
          backgroundColor: tooltipBg,
          titleColor: textColor,
          bodyColor: secondaryTextColor,
          borderColor: isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(0, 0, 0, 0.1)',
          borderWidth: 1
        }
      },
      scales: {
        x: { 
          grid: { color: gridColor },
          ticks: { color: secondaryTextColor, font: { size: 11 } }
        },
        y: { 
          grid: { color: gridColor },
          ticks: { color: secondaryTextColor, font: { size: 11 } }
        }
      }
    };
  }

  loadAllData(): void {
    this.telemetryService.getReadings().subscribe({
      next: (readings) => {
        this.allReadings = readings;
        this.updateAllCharts(readings);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading readings', error);
        this.loading = false;
      }
    });
  }

  onVehicleChange(): void {
    if (this.selectedVehicleId) {
      this.telemetryService.getReadingsByVehicle(+this.selectedVehicleId).subscribe({
        next: (readings) => this.updateAllCharts(readings),
        error: (error) => console.error('Error loading vehicle readings', error)
      });
    } else {
      this.updateAllCharts(this.allReadings);
    }
  }

  getChartDescription(chartType: string): string {
    const vehicleName = this.selectedVehicleId 
      ? this.vehicles.find(v => v.id === +this.selectedVehicleId)?.name || 'Selected Vehicle'
      : 'All Vehicles';

    switch (chartType) {
      case 'speed':
        return `Distribution of speed ranges for ${vehicleName} - showing percentage breakdown`;
      case 'temp':
        return `Engine temperature distribution for ${vehicleName} - categorized by heat levels`;
      case 'speedTime':
        return `${vehicleName} speed variations over time - tracking velocity changes`;
      case 'tempTime':
        return `${vehicleName} engine temperature trends over time - monitoring thermal performance`;
      case 'distance':
        return `Total distance covered by ${vehicleName} over time - cumulative mileage tracking`;
      case 'rpm':
        return `${vehicleName} engine RPM fluctuations over time - revolution per minute analysis`;
      case 'fuel':
        return `${vehicleName} fuel consumption over time - tracking fuel level changes`;
      default:
        return '';
    }
  }

  updateAllCharts(readings: VehicleReading[]): void {
    this.updateSpeedDonut(readings);
    this.updateTempDonut(readings);
    this.updateSpeedOverTime(readings);
    this.updateTempOverTime(readings);
    this.updateDistanceOverTime(readings);
    this.updateRpmOverTime(readings);
    this.updateFuelOverTime(readings);
  }

  updateSpeedDonut(readings: VehicleReading[]): void {
    const speeds = readings.filter(r => r.speed).map(r => r.speed!);
    const ranges = { 'Low (0-50 km/h)': 0, 'Medium (50-100 km/h)': 0, 'High (100-150 km/h)': 0, 'Very High (150+ km/h)': 0 };
    speeds.forEach(s => {
      if (s < 50) ranges['Low (0-50 km/h)']++;
      else if (s < 100) ranges['Medium (50-100 km/h)']++;
      else if (s < 150) ranges['High (100-150 km/h)']++;
      else ranges['Very High (150+ km/h)']++;
    });

    this.speedDonutData = {
      labels: Object.keys(ranges),
      datasets: [{
        data: Object.values(ranges),
        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
        borderColor: '#0f172a',
        borderWidth: 2
      }]
    };
  }

  updateTempDonut(readings: VehicleReading[]): void {
    const temps = readings.filter(r => r.engineTemp).map(r => r.engineTemp!);
    const ranges = { 'Normal (<80°C)': 0, 'Warm (80-90°C)': 0, 'Hot (90-100°C)': 0, 'Critical (>100°C)': 0 };
    temps.forEach(t => {
      if (t < 80) ranges['Normal (<80°C)']++;
      else if (t < 90) ranges['Warm (80-90°C)']++;
      else if (t < 100) ranges['Hot (90-100°C)']++;
      else ranges['Critical (>100°C)']++;
    });

    this.tempDonutData = {
      labels: Object.keys(ranges),
      datasets: [{
        data: Object.values(ranges),
        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
        borderColor: '#0f172a',
        borderWidth: 2
      }]
    };
  }

  updateSpeedOverTime(readings: VehicleReading[]): void {
    const sorted = [...readings]
      .filter(r => r.speed)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-50);

    this.speedOverTimeData = {
      datasets: [{
        data: sorted.map(r => r.speed!),
        label: 'Speed (km/h)',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: '#10b981',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#10b981'
      }],
      labels: sorted.map(r => new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    };
  }

  updateTempOverTime(readings: VehicleReading[]): void {
    const sorted = [...readings]
      .filter(r => r.engineTemp)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-50);

    this.tempOverTimeData = {
      datasets: [{
        data: sorted.map(r => r.engineTemp!),
        label: 'Engine Temperature (°C)',
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: '#ef4444',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#ef4444'
      }],
      labels: sorted.map(r => new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    };
  }

  updateDistanceOverTime(readings: VehicleReading[]): void {
    const sorted = [...readings]
      .filter(r => r.distance !== null && r.distance !== undefined)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-50);

    this.distanceOverTimeData = {
      datasets: [{
        data: sorted.map(r => r.distance!),
        label: 'Distance Covered (km)',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: '#3b82f6',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#3b82f6'
      }],
      labels: sorted.map(r => new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    };
  }

  updateRpmOverTime(readings: VehicleReading[]): void {
    const sorted = [...readings]
      .filter(r => r.rpm !== null && r.rpm !== undefined)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-50);

    this.rpmOverTimeData = {
      datasets: [{
        data: sorted.map(r => r.rpm!),
        label: 'RPM',
        backgroundColor: 'rgba(167, 139, 250, 0.2)',
        borderColor: '#a78bfa',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#a78bfa'
      }],
      labels: sorted.map(r => new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    };
  }

  updateFuelOverTime(readings: VehicleReading[]): void {
    const sorted = [...readings]
      .filter(r => r.fuelLevel !== null && r.fuelLevel !== undefined)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-50);

    this.fuelOverTimeData = {
      datasets: [{
        data: sorted.map(r => r.fuelLevel!),
        label: 'Fuel Level (%)',
        backgroundColor: 'rgba(245, 158, 11, 0.2)',
        borderColor: '#f59e0b',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#f59e0b'
      }],
      labels: sorted.map(r => new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    };
  }
}



