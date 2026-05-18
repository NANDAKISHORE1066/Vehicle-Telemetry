import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry.service';
import { Vehicle, VehicleReading } from '../../models/telemetry.models';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  vehicles: Vehicle[] = [];
  readings: VehicleReading[] = [];
  selectedVehicle: Vehicle | null = null;
  loading = true;
  error: string | null = null;

  // Stats
  totalVehicles = 0;
  totalReadings = 0;
  avgSpeed = 0;
  avgTemp = 0;

  // Speed vs Engine Temp Chart
  speedTempChartData: ChartConfiguration['data'] = {
    datasets: [{
      data: [],
      label: 'Speed vs Engine Temperature',
      backgroundColor: 'rgba(37, 99, 235, 0.2)',
      borderColor: 'rgba(37, 99, 235, 1)',
      pointBackgroundColor: 'rgba(37, 99, 235, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(37, 99, 235, 1)',
      tension: 0.4
    }],
    labels: []
  };

  speedTempChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: 'Speed vs Engine Temperature' }
    },
    scales: {
      x: { title: { display: true, text: 'Engine Temperature (°C)' } },
      y: { title: { display: true, text: 'Speed (km/h)' } }
    }
  };

  speedTempChartType: ChartType = 'scatter';

  // Time vs Speed Chart
  timeSpeedChartData: ChartConfiguration['data'] = {
    datasets: [{
      data: [],
      label: 'Speed over Time',
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      borderColor: 'rgba(16, 185, 129, 1)',
      fill: true,
      tension: 0.4
    }],
    labels: []
  };

  timeSpeedChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: 'Speed Over Time' }
    },
    scales: {
      x: { title: { display: true, text: 'Time' } },
      y: { title: { display: true, text: 'Speed (km/h)' } }
    }
  };

  timeSpeedChartType: ChartType = 'line';

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.error = null;

    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
        this.totalVehicles = vehicles.length;
        if (vehicles.length > 0) {
          this.selectedVehicle = vehicles[0];
          this.loadReadings(vehicles[0].id);
        } else {
          this.loading = false;
        }
      },
      error: (error) => {
        this.error = 'Failed to load vehicles';
        this.loading = false;
        console.error(error);
      }
    });
  }

  loadReadings(vehicleId: number): void {
    this.telemetryService.getReadingsByVehicle(vehicleId).subscribe({
      next: (readings) => {
        this.readings = readings;
        this.totalReadings = readings.length;
        this.calculateStats();
        this.updateCharts();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load readings';
        this.loading = false;
        console.error(error);
      }
    });
  }

  onVehicleChange(event: Event): void {
    const vehicleId = +(event.target as HTMLSelectElement).value;
    this.selectedVehicle = this.vehicles.find(v => v.id === vehicleId) || null;
    if (this.selectedVehicle) {
      this.loadReadings(this.selectedVehicle.id);
    }
  }

  calculateStats(): void {
    if (this.readings.length === 0) {
      this.avgSpeed = 0;
      this.avgTemp = 0;
      return;
    }

    const speeds = this.readings.filter(r => r.speed != null).map(r => r.speed!);
    const temps = this.readings.filter(r => r.engineTemp != null).map(r => r.engineTemp!);

    this.avgSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
    this.avgTemp = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : 0;
  }

  updateCharts(): void {
    // Speed vs Temperature scatter chart
    const speedTempData = this.readings
      .filter(r => r.speed != null && r.engineTemp != null)
      .map(r => ({ x: r.engineTemp!, y: r.speed! }));

    this.speedTempChartData = {
      datasets: [{
        data: speedTempData,
        label: 'Speed vs Engine Temperature',
        backgroundColor: 'rgba(37, 99, 235, 0.6)',
        borderColor: 'rgba(37, 99, 235, 1)',
        pointRadius: 6
      }]
    };

    // Time vs Speed line chart
    const sortedReadings = [...this.readings]
      .filter(r => r.speed != null)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const timeLabels = sortedReadings.map(r => 
      new Date(r.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    );
    const speedData = sortedReadings.map(r => r.speed!);

    this.timeSpeedChartData = {
      datasets: [{
        data: speedData,
        label: 'Speed over Time',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: 'rgba(16, 185, 129, 1)',
        fill: true,
        tension: 0.4
      }],
      labels: timeLabels
    };
  }

  getLatestReading(): VehicleReading | null {
    if (this.readings.length === 0) return null;
    return this.readings.reduce((latest, current) => 
      new Date(current.timestamp) > new Date(latest.timestamp) ? current : latest
    );
  }
}
