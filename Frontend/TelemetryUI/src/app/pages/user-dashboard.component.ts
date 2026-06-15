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
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective, ThemeToggleComponent],
  animations: [
    trigger('fadeInAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('1s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  templateUrl: './user-dashboard/user-dashboard.component.html',
  styleUrls: ['./user-dashboard/user-dashboard.component.css']
})
export class UserDashboardComponent implements OnInit {
  vehicles: Vehicle[] = [];
  selectedVehicle: Vehicle | null = null;
  vehicleToDelete: Vehicle | null = null;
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

  confirmDeleteVehicle(vehicle: Vehicle) {
    this.vehicleToDelete = vehicle;
  }

  cancelDelete() {
    this.vehicleToDelete = null;
  }

  deleteVehicle() {
    if (!this.vehicleToDelete) return;

    const vehicleId = this.vehicleToDelete.id;
    this.telemetryService.deleteVehicle(vehicleId).subscribe({
      next: () => {
        this.message = 'Vehicle deleted successfully!';
        this.messageType = 'success';
        if (this.selectedVehicle?.id === vehicleId) this.closeMonitor();
        this.vehicleToDelete = null;
        this.loadVehicles();
        setTimeout(() => this.message = '', 3000);
      },
      error: () => {
        this.message = 'Failed to delete vehicle';
        this.messageType = 'error';
        this.vehicleToDelete = null;
        setTimeout(() => this.message = '', 3000);
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}



