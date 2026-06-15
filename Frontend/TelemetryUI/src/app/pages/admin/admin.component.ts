import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TelemetryService } from '../../services/telemetry.service';
import { Vehicle } from '../../models/telemetry.models';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  animations: [
    trigger('fadeInAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('1s ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  vehicles: Vehicle[] = [];
  filteredVehicles: Vehicle[] = [];
  searchQuery: string = '';
  loading = false;
  vehicleToDelete: Vehicle | null = null;
  vehicleToGenerate: Vehicle | null = null;
  readingsCount: number = 100;
  generatingData: boolean = false;
  generateError: string = '';
  generateSuccess: string = '';

  newVehicle = {
    name: '',
    model: '',
    type: '',
    registrationNumber: ''
  };

  addMessage = '';
  addSuccess = false;

  constructor(private telemetryService: TelemetryService) {}

  ngOnInit(): void {
    this.loadVehicles();
  }

  loadVehicles(): void {
    this.loading = true;
    console.log('Admin Component - Loading vehicles...');
    this.telemetryService.getVehicles().subscribe({
      next: (vehicles) => {
        console.log('Admin Component - Received vehicles:', vehicles);
        this.vehicles = vehicles;
        this.filterVehicles();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading vehicles', error);
        this.loading = false;
      }
    });
  }

  filterVehicles(): void {
    const query = this.searchQuery.toLowerCase();
    this.filteredVehicles = this.vehicles.filter(v => 
      v.name.toLowerCase().includes(query) ||
      v.model.toLowerCase().includes(query) ||
      (v.type && v.type.toLowerCase().includes(query)) ||
      (v.registrationNumber && v.registrationNumber.toLowerCase().includes(query))
    );
  }

  isFormValid(): boolean {
    return this.newVehicle.name.trim() !== '' && 
           this.newVehicle.model.trim() !== '' && 
           this.newVehicle.type.trim() !== '';
  }

  addVehicle(): void {
    if (!this.isFormValid()) return;

    this.telemetryService.createVehicle(this.newVehicle).subscribe({
      next: (vehicle) => {
        this.addMessage = 'Vehicle ' + vehicle.name + ' added successfully!';
        this.addSuccess = true;
        this.newVehicle = { name: '', model: '', type: '', registrationNumber: '' };
        this.loadVehicles();
        setTimeout(() => this.addMessage = '', 3000);
      },
      error: (error) => {
        console.error('Error adding vehicle', error);
        this.addMessage = 'Failed to add vehicle. Please try again.';
        this.addSuccess = false;
        setTimeout(() => this.addMessage = '', 5000);
      }
    });
  }

  confirmDelete(vehicle: Vehicle): void {
    this.vehicleToDelete = vehicle;
  }

  cancelDelete(): void {
    this.vehicleToDelete = null;
  }

  deleteVehicle(): void {
    if (!this.vehicleToDelete) return;

    this.telemetryService.deleteVehicle(this.vehicleToDelete.id).subscribe({
      next: () => {
        const vehicleName = this.vehicleToDelete!.name;
        this.vehicleToDelete = null;
        this.loadVehicles();
        this.addMessage = 'Vehicle ' + vehicleName + ' deleted successfully!';
        this.addSuccess = true;
        setTimeout(() => this.addMessage = '', 3000);
      },
      error: (error) => {
        console.error('Error deleting vehicle', error);
        this.vehicleToDelete = null;
        this.addMessage = 'Failed to delete vehicle. Please try again.';
        this.addSuccess = false;
        setTimeout(() => this.addMessage = '', 5000);
      }
    });
  }

  generateDataForVehicle(vehicle: Vehicle): void {
    this.vehicleToGenerate = vehicle;
    this.readingsCount = 100; 
    this.generateError = '';
    this.generateSuccess = '';
    this.generatingData = false;
  }

  cancelGenerate(): void {
    if (!this.generatingData) {
      this.vehicleToGenerate = null;
      this.readingsCount = 100;
      this.generateError = '';
      this.generateSuccess = '';
    }
  }

  closeGenerateModal(): void {
    this.vehicleToGenerate = null;
    this.readingsCount = 100;
    this.generateError = '';
    this.generateSuccess = '';
    this.generatingData = false;
  }

  confirmGenerate(): void {
    if (!this.vehicleToGenerate || !this.readingsCount) {
      return;
    }

    // Validation
    if (this.readingsCount < 1 || this.readingsCount > 1000) {
      this.generateError = 'Please enter a number between 1 and 1000';
      return;
    }

    this.generatingData = true;
    this.generateError = '';
    this.generateSuccess = '';

    const vehicleName = this.vehicleToGenerate.name;
    const vehicleId = this.vehicleToGenerate.id;

    fetch('https://localhost:7217/api/vehiclegenerator/generate-readings/' + vehicleId + '?count=' + this.readingsCount, {
      method: 'POST'
    })
    .then(response => {
      if (!response.ok) throw new Error('Failed to generate data');
      return response.json();
    })
    .then(() => {
      this.generatingData = false;
      this.generateSuccess = '✓ Successfully generated ' + this.readingsCount + ' readings for ' + vehicleName + '!';

    
      this.addMessage = 'Successfully generated ' + this.readingsCount + ' readings for ' + vehicleName + '!';
      this.addSuccess = true;
      setTimeout(() => this.addMessage = '', 5000);
    })
    .catch(error => {
      console.error('Error generating data', error);
      this.generatingData = false;
      this.generateError = 'Failed to generate data. Please try again.';
    });
  }
}



