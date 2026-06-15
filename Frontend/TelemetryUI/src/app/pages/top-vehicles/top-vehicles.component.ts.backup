import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry.service';
import { TopSpeedVehicle } from '../../models/telemetry.models';

@Component({
  selector: 'app-top-vehicles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>🏆 Top Vehicles by Peak Speed</h2>
        <p>Today's fastest performers</p>
      </div>

      <div class="top-vehicles-grid">
        <div *ngFor="let vehicle of topVehicles; let i = index" 
             class="vehicle-card glass-effect"
             [class.rank-1]="i === 0"
             [class.rank-2]="i === 1"
             [class.rank-3]="i === 2"
             [style.animation-delay.ms]="i * 100">
          <div class="rank-badge" [class.gold]="i === 0" [class.silver]="i === 1" [class.bronze]="i === 2">
            <span class="rank-number">#{{ i + 1 }}</span>
            <svg *ngIf="i < 3" class="trophy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
              <path d="M4 22h16"></path>
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>
            </svg>
          </div>
          <div class="vehicle-details">
            <h3 class="vehicle-name">{{ vehicle.vehicleName }}</h3>
            <p class="vehicle-model">{{ vehicle.vehicleModel }}</p>
            <div class="speed-display">
              <span class="speed-label">PEAK SPEED</span>
              <div class="speed-value-container">
                <span class="speed-value">{{ vehicle.peakSpeed?.toFixed(1) }}</span>
                <span class="speed-unit">km/h</span>
              </div>
            </div>
            <div class="performance-bar">
              <div class="performance-fill" 
                   [style.width.%]="(vehicle.peakSpeed! / maxSpeed) * 100"
                   [class.gold-fill]="i === 0"
                   [class.silver-fill]="i === 1"
                   [class.bronze-fill]="i === 2"></div>
            </div>
            <div class="stats-row">
              <div class="stat">
                <span class="stat-icon">🏁</span>
                <span class="stat-text">Rank {{ i + 1 }}/{{ topVehicles.length }}</span>
              </div>
              <div class="stat">
                <span class="stat-icon">📊</span>
                <span class="stat-text">{{ ((vehicle.peakSpeed! / maxSpeed) * 100).toFixed(0) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading top vehicles...</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 1rem; animation: fadeIn 0.5s ease; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .page-header h2 { font-size: 1.2rem; font-weight: 700; margin: 0 0 0.2rem 0; color: #e2e8f0; }
    .page-header p { color: #94a3b8; font-size: 0.7rem; margin: 0 0 0.8rem 0; }

    .top-vehicles-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.8rem; }

    .vehicle-card { 
      padding: 0.8rem; 
      border-radius: 8px; 
      transition: all 0.3s ease; 
      position: relative; 
      overflow: hidden;
      animation: slideIn 0.5s ease forwards;
      opacity: 0;
    }
    @keyframes slideIn { 
      from { opacity: 0; transform: translateY(20px); } 
      to { opacity: 1; transform: translateY(0); } 
    }
    .vehicle-card::before { 
      content: ''; 
      position: absolute; 
      top: 0; 
      left: 0; 
      right: 0; 
      height: 4px; 
      background: linear-gradient(90deg, #94a3b8, #64748b); 
    }
    .vehicle-card.rank-1::before { 
      background: linear-gradient(90deg, #ffd700, #ffed4e); 
      box-shadow: 0 2px 15px rgba(255, 215, 0, 0.5); 
      animation: shimmer 2s infinite;
    }
    @keyframes shimmer { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
    .vehicle-card.rank-2::before { background: linear-gradient(90deg, #c0c0c0, #e8e8e8); }
    .vehicle-card.rank-3::before { background: linear-gradient(90deg, #cd7f32, #e5a572); }
    .vehicle-card:hover { 
      transform: translateY(-5px) scale(1.02); 
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4); 
    }

    .rank-badge { display: flex; align-items: center; gap: 0.25rem; margin-bottom: 0.5rem; }
    .rank-number { font-size: 1rem; font-weight: 800; color: #94a3b8; }
    .rank-badge.gold .rank-number { 
      background: linear-gradient(135deg, #ffd700, #ffed4e); 
      -webkit-background-clip: text; 
      -webkit-text-fill-color: transparent;
      animation: goldGlow 2s infinite;
    }
    @keyframes goldGlow { 
      0%, 100% { filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5)); } 
      50% { filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.8)); } 
    }
    .rank-badge.silver .rank-number { background: linear-gradient(135deg, #c0c0c0, #e8e8e8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .rank-badge.bronze .rank-number { background: linear-gradient(135deg, #cd7f32, #e5a572); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }

    .trophy-icon { width: 16px; height: 16px; }
    .rank-badge.gold .trophy-icon { color: #ffd700; filter: drop-shadow(0 2px 8px rgba(255, 215, 0, 0.6)); animation: float 3s ease-in-out infinite; }
    @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
    .rank-badge.silver .trophy-icon { color: #c0c0c0; }
    .rank-badge.bronze .trophy-icon { color: #cd7f32; }

    .vehicle-name { font-size: 0.85rem; font-weight: 700; color: #e2e8f0; margin: 0 0 0.15rem 0; }
    .vehicle-model { font-size: 0.65rem; color: #94a3b8; margin: 0 0 0.6rem 0; }

    .speed-display { margin-bottom: 0.5rem; }
    .speed-label { 
      display: block; 
      font-size: 0.55rem; 
      color: #94a3b8; 
      font-weight: 700; 
      letter-spacing: 0.8px; 
      margin-bottom: 0.25rem; 
    }
    .speed-value-container { display: flex; align-items: baseline; gap: 0.3rem; }
    .speed-value { 
      font-size: 1.8rem; 
      font-weight: 800; 
      background: linear-gradient(135deg, #a78bfa, #ec4899);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1;
    }
    .speed-unit { font-size: 0.7rem; color: #94a3b8; font-weight: 600; }

    .performance-bar { 
      height: 5px; 
      background: rgba(148, 163, 184, 0.2); 
      border-radius: 3px; 
      overflow: hidden;
      margin-bottom: 0.5rem;
    }
    .performance-fill { 
      height: 100%; 
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); 
      border-radius: 3px; 
      transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1);
      animation: fillBar 1.5s ease forwards;
    }
    @keyframes fillBar { from { width: 0 !important; } }
    .performance-fill.gold-fill { background: linear-gradient(90deg, #ffd700, #ffed4e); box-shadow: 0 0 10px rgba(255, 215, 0, 0.4); }
    .performance-fill.silver-fill { background: linear-gradient(90deg, #c0c0c0, #e8e8e8); }
    .performance-fill.bronze-fill { background: linear-gradient(90deg, #cd7f32, #e5a572); }

    .stats-row { display: flex; gap: 0.6rem; }
    .stat { 
      display: flex; 
      align-items: center; 
      gap: 0.25rem; 
      padding: 0.25rem 0.5rem; 
      background: rgba(15, 23, 42, 0.5); 
      border-radius: 5px;
      border: 1px solid rgba(167, 139, 250, 0.2);
    }
    .stat-icon { font-size: 0.8rem; }
    .stat-text { font-size: 0.6rem; color: #94a3b8; font-weight: 600; }

    .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; }
    .spinner { width: 35px; height: 35px; border: 3px solid rgba(167, 139, 250, 0.3); border-top-color: #a78bfa; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loading p { margin-top: 0.6rem; color: #94a3b8; font-weight: 600; font-size: 0.75rem; }

    :host-context(.light-theme) .page-header h2, :host-context(.light-theme) .vehicle-name { color: #1e293b; }
    :host-context(.light-theme) .page-header p, :host-context(.light-theme) .vehicle-model { color: #64748b; }
  `]
})
export class TopVehiclesComponent implements OnInit {
  topVehicles: TopSpeedVehicle[] = [];
  maxSpeed = 0;
  loading = true;

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadTopVehicles();
  }

  loadTopVehicles(): void {
    this.loading = true;
    console.log('Loading top vehicles...');

    // First load vehicles, then readings
    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        console.log('Loaded vehicles:', vehicles.length);

        // Load all readings and calculate top speeds
        this.telemetryService.getReadings().subscribe({
          next: (readings) => {
            console.log('Loaded readings:', readings.length);

            // Group by vehicle ID and find max speed
            const speedMap = new Map<number, number>();

            readings.forEach(r => {
              if (r.speed) {
                const existing = speedMap.get(r.vehicleId);
                if (!existing || r.speed > existing) {
                  speedMap.set(r.vehicleId, r.speed);
                }
              }
            });

            console.log('Speed map size:', speedMap.size);

            // Create TopSpeedVehicle array with vehicle details
            this.topVehicles = Array.from(speedMap.entries())
              .map(([vehicleId, maxSpeed]) => {
                const vehicle = vehicles.find(v => v.id === vehicleId);
                return {
                  vehicleId: vehicleId,
                  vehicleName: vehicle ? vehicle.name : `Vehicle ${vehicleId}`,
                  vehicleModel: vehicle ? vehicle.model : 'Unknown',
                  peakSpeed: maxSpeed
                };
              })
              .sort((a, b) => b.peakSpeed - a.peakSpeed)
              .slice(0, 10);

            if (this.topVehicles.length > 0) {
              this.maxSpeed = this.topVehicles[0].peakSpeed;
            }

            console.log('Top vehicles:', this.topVehicles);
            this.loading = false;
          },
          error: (error) => {
            console.error('Error loading readings', error);
            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error loading vehicles', error);
        this.loading = false;
      }
    });
  }
}
