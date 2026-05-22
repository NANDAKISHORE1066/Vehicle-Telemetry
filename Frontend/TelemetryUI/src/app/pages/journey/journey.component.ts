import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry.service';
import { HighPerformanceVehicle, VehicleJourney } from '../../models/telemetry.models';

@Component({
  selector: 'app-journey',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>🗺️ Journey Tracking</h2>
        <p>High-performance vehicle routes</p>
      </div>

      <div class="journey-grid">
        <div *ngFor="let vehicle of highPerformanceVehicles" class="journey-card glass-effect">
          <div class="vehicle-header">
            <div class="vehicle-badge">
              <span class="vehicle-initial">{{ vehicle.vehicleName.charAt(0) }}</span>
            </div>
            <div class="vehicle-title">
              <h3>{{ vehicle.vehicleName }}</h3>
              <p>{{ vehicle.vehicleModel }}</p>
            </div>
            <div class="performance-badge">
              <span class="score">{{ vehicle.performanceScore?.toFixed(1) }}</span>
              <span class="label">Score</span>
            </div>
          </div>

          <div class="metrics-grid">
            <div class="metric glass-effect">
              <span class="metric-icon">⚡</span>
              <div class="metric-content">
                <p class="metric-label">Max Speed</p>
                <p class="metric-value">{{ vehicle.maxSpeed?.toFixed(1) }} km/h</p>
              </div>
            </div>
            <div class="metric glass-effect">
              <span class="metric-icon">🌡️</span>
              <div class="metric-content">
                <p class="metric-label">Max Temp</p>
                <p class="metric-value">{{ vehicle.maxTemp?.toFixed(1) }} °C</p>
              </div>
            </div>
          </div>

          <div class="journey-timeline" *ngIf="journeyData[vehicle.vehicleId]">
            <h4>📍 Journey Points ({{ journeyData[vehicle.vehicleId].readings.length }})</h4>
            <div class="timeline-scroll">
              <div *ngFor="let point of journeyData[vehicle.vehicleId].readings.slice(0, 8); let i = index" class="timeline-point glass-effect">
                <div class="point-marker">{{ i + 1 }}</div>
                <div class="point-details">
                  <p class="point-time">{{ point.timestamp | date:'short' }}</p>
                  <p class="point-coords">{{ point.latitude?.toFixed(4) }}, {{ point.longitude?.toFixed(4) }}</p>
                  <div class="point-metrics">
                    <span class="metric-chip">⚡ {{ point.speed?.toFixed(0) }} km/h</span>
                    <span class="metric-chip">🌡️ {{ point.engineTemp?.toFixed(0) }}°C</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading journey data...</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 1rem; }
    .page-header h2 { font-size: 1.2rem; font-weight: 700; margin: 0 0 0.2rem 0; color: #e2e8f0; }
    .page-header p { color: #94a3b8; font-size: 0.7rem; margin: 0 0 0.8rem 0; }

    .journey-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
    .journey-card { padding: 1rem; border-radius: 10px; }

    .vehicle-header { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1rem; padding-bottom: 0.6rem; border-bottom: 1px solid rgba(148, 163, 184, 0.2); }
    .vehicle-badge { width: 35px; height: 35px; border-radius: 8px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; }
    .vehicle-initial { color: white; font-size: 1rem; font-weight: 800; }
    .vehicle-title { flex: 1; }
    .vehicle-title h3 { font-size: 0.9rem; font-weight: 700; margin: 0 0 0.1rem 0; color: #e2e8f0; }
    .vehicle-title p { font-size: 0.7rem; color: #94a3b8; margin: 0; }

    .performance-badge { text-align: center; padding: 0.4rem 0.7rem; border-radius: 8px; background: rgba(167, 139, 250, 0.2); border: 1px solid rgba(167, 139, 250, 0.3); }
    .performance-badge .score { display: block; font-size: 1.1rem; font-weight: 800; color: #a78bfa; }
    .performance-badge .label { display: block; font-size: 0.6rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }

    .metrics-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; margin-bottom: 1rem; }
    .metric { padding: 0.5rem; border-radius: 8px; display: flex; align-items: center; gap: 0.5rem; }
    .metric-icon { font-size: 1.1rem; }
    .metric-label { font-size: 0.65rem; color: #94a3b8; margin: 0 0 0.1rem 0; }
    .metric-value { font-size: 0.85rem; font-weight: 700; color: #e2e8f0; margin: 0; }

    .journey-timeline h4 { font-size: 0.75rem; color: #94a3b8; margin: 0 0 0.6rem 0; font-weight: 600; }
    .timeline-scroll { max-height: 300px; overflow-y: auto; display: flex; flex-direction: column; gap: 0.4rem; padding-right: 0.3rem; }
    .timeline-scroll::-webkit-scrollbar { width: 4px; }
    .timeline-scroll::-webkit-scrollbar-track { background: rgba(148, 163, 184, 0.1); border-radius: 2px; }
    .timeline-scroll::-webkit-scrollbar-thumb { background: rgba(167, 139, 250, 0.5); border-radius: 2px; }

    .timeline-point { display: flex; gap: 0.5rem; padding: 0.5rem; border-radius: 6px; transition: all 0.3s ease; }
    .timeline-point:hover { transform: translateX(3px); }
    .point-marker { width: 24px; height: 24px; border-radius: 6px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.7rem; flex-shrink: 0; }
    .point-details { flex: 1; }
    .point-time { font-size: 0.65rem; color: #94a3b8; margin: 0 0 0.2rem 0; }
    .point-coords { font-size: 0.7rem; color: #e2e8f0; margin: 0 0 0.3rem 0; font-family: 'Courier New', monospace; }
    .point-metrics { display: flex; gap: 0.3rem; flex-wrap: wrap; }
    .metric-chip { font-size: 0.6rem; padding: 0.15rem 0.4rem; border-radius: 4px; background: rgba(167, 139, 250, 0.2); color: #a78bfa; font-weight: 600; }

    .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; }
    .spinner { width: 35px; height: 35px; border: 3px solid rgba(167, 139, 250, 0.3); border-top-color: #a78bfa; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class JourneyComponent implements OnInit {
  highPerformanceVehicles: HighPerformanceVehicle[] = [];
  journeyData: { [key: number]: VehicleJourney } = {};
  loading = true;

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadJourneyData();
  }

  loadJourneyData(): void {
    this.loading = true;
    console.log('Loading journey data...');

    // Get all vehicles and randomly select 3-5 of them
    this.telemetryService.getVehicles().subscribe({
      next: (allVehicles) => {
        if (allVehicles.length === 0) {
          console.log('No vehicles found');
          this.loading = false;
          return;
        }

        console.log('Found vehicles:', allVehicles.length);

        // Randomly select 3-5 vehicles
        const numVehicles = Math.floor(Math.random() * 3) + 3;
        const shuffled = [...allVehicles].sort(() => 0.5 - Math.random());
        const selectedVehicles = shuffled.slice(0, Math.min(numVehicles, allVehicles.length));

        console.log('Selected vehicles:', selectedVehicles.map(v => v.name));

        // Initialize performance vehicles array
        this.highPerformanceVehicles = selectedVehicles.map(v => ({
          vehicleId: v.id,
          vehicleName: v.name,
          vehicleModel: v.model,
          vehicleType: v.type || 'Unknown',
          avgSpeed: 0,
          maxSpeed: 0,
          avgTemp: 0,
          maxTemp: 0,
          performanceScore: 0,
          readingCount: 0
        }));

        // Load readings for each vehicle
        this.loadReadingsForVehicles(this.highPerformanceVehicles.map(v => v.vehicleId));
      },
      error: (error) => {
        console.error('Error loading vehicles', error);
        this.loading = false;
      }
    });
  }

  loadJourneyDataForVehicles(vehicleIds: number[]): void {
    // This method is no longer needed, using loadReadingsForVehicles directly
  }

  loadReadingsForVehicles(vehicleIds: number[]): void {
    console.log('Loading readings for vehicles:', vehicleIds);
    let loadedCount = 0;

    vehicleIds.forEach(vehicleId => {
      this.telemetryService.getReadingsByVehicle(vehicleId).subscribe({
        next: (readings) => {
          console.log(`Loaded ${readings.length} readings for vehicle ${vehicleId}`);

          if (readings.length > 0) {
            const vehicle = this.highPerformanceVehicles.find(v => v.vehicleId === vehicleId);
            if (vehicle) {
              this.journeyData[vehicleId] = {
                vehicleId: vehicleId,
                vehicleName: vehicle.vehicleName,
                vehicleModel: vehicle.vehicleModel,
                vehicleType: vehicle.vehicleType,
                readings: readings.slice(0, 50).map(r => ({
                  timestamp: r.timestamp,
                  latitude: r.latitude || 0,
                  longitude: r.longitude || 0,
                  speed: r.speed,
                  engineTemp: r.engineTemp,
                  fuelLevel: r.fuelLevel,
                  rpm: r.rpm
                }))
              };

              // Update performance metrics from readings
              const speeds = readings.filter(r => r.speed).map(r => r.speed!);
              const temps = readings.filter(r => r.engineTemp).map(r => r.engineTemp!);
              if (speeds.length > 0) {
                vehicle.maxSpeed = Math.max(...speeds);
                vehicle.avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
              }
              if (temps.length > 0) {
                vehicle.maxTemp = Math.max(...temps);
                vehicle.avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
              }
              vehicle.readingCount = readings.length;
              vehicle.performanceScore = (vehicle.avgSpeed / 10) + (100 - vehicle.avgTemp);
            }
          }

          loadedCount++;
          if (loadedCount === vehicleIds.length) {
            console.log('All journey data loaded');
            this.loading = false;
          }
        },
        error: (error) => {
          console.error('Error loading readings', error);
          loadedCount++;
          if (loadedCount === vehicleIds.length) {
            this.loading = false;
          }
        }
      });
    });
  }

  updatePerformanceMetrics(): void {
    // This method is no longer needed, metrics are calculated in loadReadingsForVehicles
  }
}
