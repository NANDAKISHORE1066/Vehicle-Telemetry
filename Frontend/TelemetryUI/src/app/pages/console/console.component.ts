import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TelemetryService } from '../../services/telemetry.service';
import { VehicleJourney, Vehicle } from '../../models/telemetry.models';

@Component({
  selector: 'app-console',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './console.component.html',
  styleUrls: ['./console.component.css']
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
    this.journeyData = {}; 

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
        
        this.pendingVehicles = this.pendingVehicles.filter(v => v.id !== vehicle.id);
        this.approvingIds.delete(vehicle.id);
        
        this.telemetryService.notifyVehicleApproved(vehicle.id);
      },
      error: (err) => {
        console.error('Error approving vehicle:', err);
        this.approvingIds.delete(vehicle.id);
        alert('Failed to approve vehicle: ' + (err.error?.message || err.message));
      }
    });
  }

 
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
    }, 500); 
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
    return '🚗'; 
  }

  getJourneyArray(): VehicleJourney[] {
    return Object.values(this.journeyData);
  }
}



