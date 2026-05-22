import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TelemetryService } from '../../services/telemetry.service';
import { VehicleJourney, Vehicle } from '../../models/telemetry.models';

@Component({
  selector: 'app-console',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>🎮 Console & Approvals</h2>
        <p>Approve vehicles & replay telemetry data</p>
      </div>

      <!-- Pending Approvals Section -->
      <div *ngIf="pendingVehicles.length > 0" class="pending-section glass-effect">
        <div class="section-header">
          <div class="header-content">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <div>
              <h3>Pending Vehicle Approvals</h3>
              <p>{{ pendingVehicles.length }} vehicle(s) awaiting approval</p>
            </div>
          </div>
        </div>
        <div class="pending-grid">
          <div *ngFor="let vehicle of pendingVehicles" class="pending-card glass-effect">
            <div class="card-header">
              <div class="vehicle-icon" [ngClass]="vehicle.type?.toLowerCase()">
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
              <div class="vehicle-info">
                <h4>{{ vehicle.name }}</h4>
                <p>{{ vehicle.model }} • {{ vehicle.type }}</p>
                <span class="owner-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  {{ vehicle.owner?.username || 'Unknown' }}
                </span>
              </div>
            </div>
            <button class="approve-btn" (click)="approveVehicle(vehicle)" [disabled]="approvingIds.has(vehicle.id)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              {{ approvingIds.has(vehicle.id) ? 'Approving...' : 'Approve Vehicle' }}
            </button>
          </div>
        </div>
      </div>

      <div class="controls-panel glass-effect">
        <div class="vehicle-selector">
          <label>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 17h14v2h-14v-2z"/>
              <path d="M4 12l3-7h10l3 7v5h-16v-5z"/>
              <circle cx="7" cy="17" r="2"/>
              <circle cx="17" cy="17" r="2"/>
            </svg>
            Select Vehicle to Simulate
          </label>
          <select 
            [(ngModel)]="selectedVehicleId" 
            (ngModelChange)="onVehicleSelect()"
            class="vehicle-dropdown glass-effect"
            [disabled]="replayActive">
            <option [ngValue]="null">-- Select a Vehicle --</option>
            <option *ngFor="let vehicle of allVehicles" [ngValue]="vehicle.id">
              {{ vehicle.name }} ({{ vehicle.model }})
            </option>
          </select>
        </div>
        <div class="simulate-button">
          <button 
            class="control-btn glass-effect simulate-btn" 
            (click)="simulateSelectedVehicle()" 
            [disabled]="!selectedVehicleId || replayActive || loading">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            {{ loading ? 'Loading...' : 'Simulate Vehicle' }}
          </button>
        </div>
        <button class="control-btn glass-effect" (click)="startReplay()" [disabled]="replayActive || !hasJourneyData()">
          <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          Start
        </button>
        <button class="control-btn glass-effect" (click)="pauseReplay()" [disabled]="!replayActive">
          <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          Pause
        </button>
        <button class="control-btn glass-effect" (click)="resetReplay()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          Reset
        </button>
        <div class="replay-status glass-effect">
          <span class="status-indicator" [class.active]="replayActive"></span>
          <span>{{ replayActive ? 'Playing' : 'Paused' }}</span>
          <span class="progress-text">Frame {{ replayIndex + 1 }}</span>
        </div>
      </div>

      <div class="console-grid">
        <div *ngFor="let journey of getJourneyArray()" class="console-terminal glass-effect">
          <div class="terminal-header">
            <div class="terminal-dots">
              <span class="dot red"></span>
              <span class="dot yellow"></span>
              <span class="dot green"></span>
            </div>
            <span class="terminal-title">{{ getVehicleIcon(journey.vehicleType) }} {{ journey.vehicleName }}</span>
          </div>
          <div class="terminal-body" *ngIf="getReplayReading(journey.vehicleId) as reading; else noData">
            <!-- Journey Progress Bar -->
            <div class="journey-progress">
              <div class="progress-label">Journey Progress</div>
              <div class="progress-track">
                <div class="progress-bar" [style.width.%]="getJourneyProgress(journey.vehicleId)"></div>
                <div class="vehicle-icon" [style.left.%]="getJourneyProgress(journey.vehicleId)">
                  {{ getVehicleIcon(journey.vehicleType) }}
                  <!-- Temperature Alert Icon -->
                  <div class="temp-alert" *ngIf="reading.engineTemp && reading.engineTemp > 95">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                      <line x1="12" y1="9" x2="12" y2="13"/>
                      <line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                  </div>
                </div>
              </div>
              <div class="progress-info">
                <span>{{ replayIndex + 1 }} / {{ journey.readings.length }}</span>
                <span>{{ getJourneyProgress(journey.vehicleId).toFixed(0) }}%</span>
              </div>
            </div>

            <div class="terminal-line">
              <span class="prompt">$</span>
              <span class="label">timestamp:</span>
              <span class="value">{{ reading.timestamp | date:'HH:mm:ss' }}</span>
            </div>
            <div class="terminal-line">
              <span class="prompt">$</span>
              <span class="label">coordinates:</span>
              <span class="value">[{{ reading.latitude?.toFixed(6) }}, {{ reading.longitude?.toFixed(6) }}]</span>
            </div>
            <div class="terminal-line">
              <span class="prompt">$</span>
              <span class="label">speed:</span>
              <span class="value highlight-speed animate-value">{{ reading.speed?.toFixed(1) }} km/h</span>
            </div>
            <div class="terminal-line">
              <span class="prompt">$</span>
              <span class="label">engine_temp:</span>
              <span class="value animate-value" [class.highlight-temp]="reading.engineTemp && reading.engineTemp > 95">{{ reading.engineTemp?.toFixed(1) }}°C</span>
            </div>
            <div class="terminal-line" *ngIf="reading.fuelLevel">
              <span class="prompt">$</span>
              <span class="label">fuel_level:</span>
              <span class="value">{{ reading.fuelLevel?.toFixed(1) }}%</span>
            </div>
            <div class="terminal-line" *ngIf="reading.rpm">
              <span class="prompt">$</span>
              <span class="label">rpm:</span>
              <span class="value">{{ reading.rpm?.toFixed(0) }}</span>
            </div>
            <div class="terminal-line cursor">
              <span class="prompt">$</span>
              <span class="blink">_</span>
            </div>
          </div>
          <ng-template #noData>
            <div class="terminal-body no-data">
              <p>{{ replayIndex === 0 ? 'Press Start to begin replay' : 'Journey Complete - Final data displayed above' }}</p>
            </div>
          </ng-template>
        </div>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading console data...</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 1rem; }
    .page-header h2 { font-size: 1.2rem; font-weight: 700; margin: 0 0 0.2rem 0; color: #e2e8f0; }
    .page-header p { color: #94a3b8; font-size: 0.7rem; margin: 0 0 0.8rem 0; }

    .pending-section {
      margin-bottom: 2rem;
      padding: 1.5rem;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(217, 119, 6, 0.05) 100%);
      border: 2px solid rgba(245, 158, 11, 0.3);
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .header-content svg {
      width: 32px;
      height: 32px;
      color: #fbbf24;
      padding: 6px;
      background: rgba(245, 158, 11, 0.2);
      border-radius: 8px;
    }

    .header-content h3 {
      margin: 0;
      color: #e2e8f0;
      font-size: 1.1rem;
      font-weight: 700;
    }

    .header-content p {
      margin: 0.25rem 0 0 0;
      color: #fbbf24;
      font-size: 0.8rem;
    }

    .pending-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }

    .pending-card {
      padding: 1rem;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.1);
      transition: all 0.3s ease;
    }

    .pending-card:hover {
      transform: translateY(-3px);
      border-color: rgba(245, 158, 11, 0.4);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.2);
    }

    .card-header {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .vehicle-icon {
      width: 48px;
      height: 48px;
      padding: 10px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .vehicle-icon.car {
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(30, 64, 175, 0.1) 100%);
      color: #3b82f6;
    }

    .vehicle-icon.bike {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.1) 100%);
      color: #10b981;
    }

    .vehicle-icon.truck {
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.1) 100%);
      color: #f59e0b;
    }

    .vehicle-icon svg {
      width: 100%;
      height: 100%;
    }

    .vehicle-info h4 {
      margin: 0 0 0.25rem 0;
      color: #e2e8f0;
      font-size: 1rem;
      font-weight: 600;
    }

    .vehicle-info p {
      margin: 0 0 0.5rem 0;
      color: #94a3b8;
      font-size: 0.8rem;
    }

    .owner-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.25rem 0.6rem;
      background: rgba(59, 130, 246, 0.2);
      color: #60a5fa;
      border: 1px solid rgba(59, 130, 246, 0.3);
      border-radius: 6px;
      font-size: 0.7rem;
      font-weight: 600;
    }

    .owner-badge svg {
      width: 12px;
      height: 12px;
    }

    .approve-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.7rem;
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(34, 197, 94, 0.3);
    }

    .approve-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(34, 197, 94, 0.4);
    }

    .approve-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .approve-btn svg {
      width: 18px;
      height: 18px;
    }

    .controls-panel { 
      display: grid;
      grid-template-columns: 2fr 1fr repeat(3, auto) 1fr;
      align-items: center; 
      gap: 0.6rem; 
      padding: 1rem; 
      border-radius: 8px; 
      margin-bottom: 1rem; 
    }

    .vehicle-selector {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .vehicle-selector label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: #e2e8f0;
    }

    .vehicle-selector label svg {
      width: 16px;
      height: 16px;
      color: #a78bfa;
    }

    .vehicle-dropdown {
      width: 100%;
      padding: 0.6rem;
      border-radius: 6px;
      border: 1px solid rgba(167, 139, 250, 0.3);
      background: rgba(30, 41, 59, 0.6);
      color: #e2e8f0;
      font-size: 0.8rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .vehicle-dropdown:focus {
      outline: none;
      border-color: rgba(167, 139, 250, 0.6);
      background: rgba(30, 41, 59, 0.8);
      box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.1);
    }

    .vehicle-dropdown:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .vehicle-dropdown option {
      background: #1e293b;
      color: #e2e8f0;
    }

    .simulate-button {
      display: flex;
      align-items: center;
    }

    .simulate-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      color: white !important;
      padding: 0.6rem 1rem !important;
      font-size: 0.8rem !important;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .simulate-btn:hover:not(:disabled) {
      box-shadow: 0 6px 16px rgba(102, 126, 234, 0.6) !important;
    }

    .control-btn { padding: 0.4rem 0.8rem; border-radius: 6px; border: none; background: rgba(167, 139, 250, 0.2); color: #a78bfa; font-weight: 600; font-size: 0.7rem; cursor: pointer; display: flex; align-items: center; gap: 0.3rem; transition: all 0.3s ease; border: 1px solid rgba(167, 139, 250, 0.3); }
    .control-btn:hover:not(:disabled) { background: rgba(167, 139, 250, 0.3); transform: translateY(-1px); }
    .control-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .control-btn svg { width: 12px; height: 12px; }

    .replay-status { display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0.8rem; border-radius: 6px; margin-left: auto; font-size: 0.7rem; color: #e2e8f0; }
    .status-indicator { width: 8px; height: 8px; border-radius: 50%; background: #94a3b8; transition: all 0.3s ease; }
    .status-indicator.active { background: #4ade80; box-shadow: 0 0 8px rgba(74, 222, 128, 0.5); animation: pulse 2s infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    .progress-text { margin-left: auto; color: #94a3b8; font-size: 0.65rem; }

    .console-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
    .console-terminal { border-radius: 8px; overflow: hidden; font-family: 'Courier New', monospace; }

    .terminal-header { background: rgba(15, 23, 42, 0.9); padding: 0.5rem 0.8rem; display: flex; align-items: center; gap: 0.6rem; }
    .terminal-dots { display: flex; gap: 0.3rem; }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .dot.red { background: #ef4444; }
    .dot.yellow { background: #f59e0b; }
    .dot.green { background: #10b981; }
    .terminal-title { flex: 1; text-align: center; color: #94a3b8; font-size: 0.7rem; font-weight: 600; }

    .terminal-body { background: #0a0f1a; padding: 1rem; min-height: 200px; }

    .journey-progress { margin-bottom: 1rem; padding: 0.8rem; background: rgba(15, 23, 42, 0.5); border-radius: 6px; border: 1px solid rgba(167, 139, 250, 0.2); }
    .progress-label { color: #a78bfa; font-size: 0.65rem; font-weight: 600; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px; }
    .progress-track { position: relative; height: 24px; background: rgba(15, 23, 42, 0.8); border-radius: 12px; overflow: visible; margin-bottom: 0.4rem; border: 1px solid rgba(167, 139, 250, 0.3); }
    .progress-bar { height: 100%; background: linear-gradient(90deg, #a78bfa, #4ade80); border-radius: 12px; transition: width 0.5s ease; box-shadow: 0 0 10px rgba(167, 139, 250, 0.5); }
    .vehicle-icon { position: absolute; top: 50%; transform: translate(-50%, -50%); font-size: 1.2rem; transition: left 0.5s ease; filter: drop-shadow(0 0 5px rgba(74, 222, 128, 0.8)); animation: bounce 0.5s ease-in-out infinite; }
    @keyframes bounce { 0%, 100% { transform: translate(-50%, -50%); } 50% { transform: translate(-50%, -55%); } }

    .temp-alert {
      position: absolute;
      top: -35px;
      left: 50%;
      transform: translateX(-50%);
      animation: tempAlertPopEvaporate 2s ease-in-out infinite;
    }

    .temp-alert svg {
      width: 20px;
      height: 20px;
      fill: #ef4444;
      stroke: #ef4444;
      filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.9));
    }

    @keyframes tempAlertPopEvaporate {
      0% {
        opacity: 0;
        transform: translateX(-50%) translateY(10px) scale(0.5);
      }
      15% {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1.2);
      }
      30% {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
      }
      70% {
        opacity: 1;
        transform: translateX(-50%) translateY(0) scale(1);
      }
      85% {
        opacity: 0.5;
        transform: translateX(-50%) translateY(-15px) scale(0.8);
      }
      100% {
        opacity: 0;
        transform: translateX(-50%) translateY(-30px) scale(0.3);
      }
    }

    .progress-info { display: flex; justify-content: space-between; font-size: 0.65rem; color: #94a3b8; }

    .terminal-line { display: flex; gap: 0.5rem; margin-bottom: 0.4rem; font-size: 0.7rem; }
    .prompt { color: #4ade80; font-weight: 700; }
    .label { color: #94a3b8; }
    .value { color: #e2e8f0; font-weight: 600; }
    .animate-value { transition: all 0.3s ease; }
    .highlight-speed { color: #4ade80; font-weight: 700; text-shadow: 0 0 5px rgba(74, 222, 128, 0.5); }
    .highlight-temp { color: #ef4444; font-weight: 700; animation: blink 1s infinite; text-shadow: 0 0 5px rgba(239, 68, 68, 0.5); }
    .cursor { opacity: 0.8; }
    .blink { animation: blink 1s infinite; }
    @keyframes blink { 0%, 50% { opacity: 1; } 51%, 100% { opacity: 0; } }

    .no-data { display: flex; align-items: center; justify-content: center; color: #64748b; font-style: italic; font-size: 0.75rem; }

    .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; }
    .spinner { width: 35px; height: 35px; border: 3px solid rgba(167, 139, 250, 0.3); border-top-color: #a78bfa; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ConsoleComponent implements OnInit, OnDestroy {
  journeyData: { [key: number]: VehicleJourney } = {};
  replayActive = false;
  replayIndex = 0;
  replayInterval: any;
  loading = true;
  pendingVehicles: Vehicle[] = [];
  approvingIds = new Set<number>();
  allVehicles: Vehicle[] = [];
  selectedVehicleId: number | null = null;

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadPendingVehicles();
    this.loadAllVehicles();
  }

  loadAllVehicles(): void {
    console.log('Console: Loading all vehicles for dropdown...');
    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        this.allVehicles = vehicles;
        this.loading = false;
        console.log('Console: Loaded vehicles:', vehicles.length);
      },
      error: (error) => {
        console.error('Console: Error loading vehicles', error);
        this.loading = false;
      }
    });
  }

  onVehicleSelect(): void {
    console.log('Console: Vehicle selected:', this.selectedVehicleId);
  }

  simulateSelectedVehicle(): void {
    if (!this.selectedVehicleId) {
      alert('Please select a vehicle first!');
      return;
    }

    const selectedVehicle = this.allVehicles.find(v => v.id === this.selectedVehicleId);
    if (!selectedVehicle) {
      alert('Selected vehicle not found!');
      return;
    }

    this.loading = true;
    this.resetReplay();
    this.journeyData = {}; // Clear previous simulation

    console.log('Console: Simulating vehicle:', selectedVehicle.name);

    this.telemetryService.getReadingsByVehicle(this.selectedVehicleId).subscribe({
      next: (readings) => {
        console.log(`Console: Loaded ${readings.length} readings for ${selectedVehicle.name}`);

        if (readings.length === 0) {
          alert(`No telemetry data found for ${selectedVehicle.name}. Please generate data first in the Admin panel.`);
          this.loading = false;
          return;
        }

        this.journeyData[this.selectedVehicleId!] = {
          vehicleId: this.selectedVehicleId!,
          vehicleName: selectedVehicle.name,
          vehicleModel: selectedVehicle.model,
          vehicleType: selectedVehicle.type || 'Unknown',
          readings: readings.map(r => ({
            timestamp: r.timestamp,
            latitude: r.latitude || 0,
            longitude: r.longitude || 0,
            speed: r.speed,
            engineTemp: r.engineTemp,
            fuelLevel: r.fuelLevel,
            rpm: r.rpm
          }))
        };

        this.loading = false;
        console.log('Console: Simulation data ready for', selectedVehicle.name);
      },
      error: (error) => {
        console.error('Console: Error loading readings', error);
        alert('Failed to load vehicle data. Please try again.');
        this.loading = false;
      }
    });
  }

  hasJourneyData(): boolean {
    return Object.keys(this.journeyData).length > 0;
  }

  loadPendingVehicles(): void {
    this.telemetryService.getPendingVehicles().subscribe({
      next: (vehicles) => {
        this.pendingVehicles = vehicles;
        console.log('Pending vehicles:', vehicles.length);
      },
      error: (err) => {
        console.error('Error loading pending vehicles:', err);
      }
    });
  }

  approveVehicle(vehicle: Vehicle): void {
    this.approvingIds.add(vehicle.id);
    this.telemetryService.approveVehicle(vehicle.id).subscribe({
      next: (response) => {
        console.log('Vehicle approved:', response);
        // Remove from pending list
        this.pendingVehicles = this.pendingVehicles.filter(v => v.id !== vehicle.id);
        this.approvingIds.delete(vehicle.id);
      },
      error: (err) => {
        console.error('Error approving vehicle:', err);
        this.approvingIds.delete(vehicle.id);
        alert('Failed to approve vehicle: ' + (err.error?.message || err.message));
      }
    });
  }

  // OLD METHOD - No longer used, replaced by simulateSelectedVehicle
  // loadConsoleData(): void {
  //   ... (removed to avoid confusion)
  // }

  ngOnDestroy(): void {
    this.pauseReplay();
  }

  startReplay(): void {
    this.replayActive = true;
    const maxReadings = Math.max(...Object.values(this.journeyData).map(j => j.readings.length));
    this.replayInterval = setInterval(() => {
      this.replayIndex++;
      if (this.replayIndex >= maxReadings) {
        this.pauseReplay();
        this.replayIndex = maxReadings - 1;
      }
    }, 500); // 500ms for faster animation (2 readings per second)
  }

  pauseReplay(): void {
    this.replayActive = false;
    if (this.replayInterval) {
      clearInterval(this.replayInterval);
    }
  }

  resetReplay(): void {
    this.pauseReplay();
    this.replayIndex = 0;
  }

  getReplayReading(vehicleId: number): any {
    const journey = this.journeyData[vehicleId];
    if (!journey || journey.readings.length === 0) return null;

    // If replay index exceeds readings length, show the last reading (journey complete)
    if (this.replayIndex >= journey.readings.length) {
      return journey.readings[journey.readings.length - 1];
    }

    return journey.readings[this.replayIndex];
  }

  getJourneyProgress(vehicleId: number): number {
    const journey = this.journeyData[vehicleId];
    if (!journey || journey.readings.length === 0) return 0;
    return Math.min(100, (this.replayIndex / (journey.readings.length - 1)) * 100);
  }

  getVehicleIcon(vehicleType: string): string {
    const type = vehicleType?.toLowerCase() || '';
    if (type.includes('bus')) return '🚌';
    if (type.includes('truck')) return '🚚';
    if (type.includes('van')) return '🚐';
    if (type.includes('motorcycle') || type.includes('bike')) return '🏍️';
    if (type.includes('suv')) return '🚙';
    return '🚗'; // default car icon
  }

  getJourneyArray(): VehicleJourney[] {
    return Object.values(this.journeyData);
  }
}
