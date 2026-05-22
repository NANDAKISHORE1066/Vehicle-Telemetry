import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry.service';
import { 
  Vehicle, 
  VehicleReading, 
  TopSpeedVehicle, 
  HourlyTemp, 
  HighPerformanceVehicle,
  VehicleJourney 
} from '../../models/telemetry.models';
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

  // Analytics data
  topSpeedVehicles: TopSpeedVehicle[] = [];
  hourlyTemps: HourlyTemp[] = [];
  highPerformanceVehicles: HighPerformanceVehicle[] = [];
  journeyData: { [key: number]: VehicleJourney } = {};
  replayActive = false;
  replayIndex = 0;
  replayInterval: any;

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

  // Hourly Temperature Chart
  hourlyTempChartData: ChartConfiguration['data'] = {
    datasets: [{
      data: [],
      label: 'Average Temperature per Hour',
      backgroundColor: 'rgba(239, 68, 68, 0.2)',
      borderColor: 'rgba(239, 68, 68, 1)',
      fill: true,
      tension: 0.4
    }],
    labels: []
  };

  hourlyTempChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      title: { display: true, text: 'Average Engine Temperature per Hour' }
    },
    scales: {
      x: { title: { display: true, text: 'Hour of Day' } },
      y: { title: { display: true, text: 'Temperature (°C)' } }
    }
  };

  hourlyTempChartType: ChartType = 'line';

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadData();
    this.loadAnalytics();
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

  loadAnalytics(): void {
    // Load top speed vehicles
    this.telemetryService.getTopSpeedToday().subscribe({
      next: (data) => {
        this.topSpeedVehicles = data;
      },
      error: (error) => {
        console.error('Failed to load top speed data', error);
      }
    });

    // Load hourly temperature data
    this.telemetryService.getAvgTempPerHour().subscribe({
      next: (data) => {
        this.hourlyTemps = data;
        this.updateHourlyTempChart();
      },
      error: (error) => {
        console.error('Failed to load hourly temp data', error);
      }
    });

    // Load high performance vehicles
    this.telemetryService.getHighPerformanceVehicles(3).subscribe({
      next: (data) => {
        this.highPerformanceVehicles = data;
        // Load journey data for these vehicles
        if (data.length > 0) {
          const vehicleIds = data.map(v => v.vehicleId);
          this.loadJourneyData(vehicleIds);
        }
      },
      error: (error) => {
        console.error('Failed to load high performance vehicles', error);
      }
    });
  }

  loadJourneyData(vehicleIds: number[]): void {
    this.telemetryService.getConsoleReplay(vehicleIds).subscribe({
      next: (data) => {
        this.journeyData = data;
      },
      error: (error) => {
        console.error('Failed to load journey data', error);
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

  updateHourlyTempChart(): void {
    const sortedTemps = [...this.hourlyTemps].sort((a, b) => a.hour - b.hour);
    const hours = sortedTemps.map(t => `${t.hour}:00`);
    const temps = sortedTemps.map(t => t.averageTemp);

    this.hourlyTempChartData = {
      datasets: [{
        data: temps,
        label: 'Average Temperature per Hour',
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: 'rgba(239, 68, 68, 1)',
        fill: true,
        tension: 0.4
      }],
      labels: hours
    };
  }

  startReplay(): void {
    if (Object.keys(this.journeyData).length === 0) return;

    this.replayActive = true;
    this.replayIndex = 0;

    // Find the maximum number of readings across all vehicles
    const maxReadings = Math.max(...Object.values(this.journeyData).map(j => j.readings.length));

    this.replayInterval = setInterval(() => {
      this.replayIndex++;
      if (this.replayIndex >= maxReadings) {
        this.stopReplay();
      }
    }, 1000); // 1 second per reading
  }

  stopReplay(): void {
    this.replayActive = false;
    if (this.replayInterval) {
      clearInterval(this.replayInterval);
      this.replayInterval = null;
    }
  }

  resetReplay(): void {
    this.stopReplay();
    this.replayIndex = 0;
  }

  getReplayReading(vehicleId: number): any {
    const journey = this.journeyData[vehicleId];
    if (!journey || this.replayIndex >= journey.readings.length) {
      return null;
    }
    return journey.readings[this.replayIndex];
  }

  getJourneyDataArray(): VehicleJourney[] {
    return Object.values(this.journeyData);
  }

  getLatestReading(): VehicleReading | null {
    if (this.readings.length === 0) return null;
    return this.readings.reduce((latest, current) => 
      new Date(current.timestamp) > new Date(latest.timestamp) ? current : latest
    );
  }
}
