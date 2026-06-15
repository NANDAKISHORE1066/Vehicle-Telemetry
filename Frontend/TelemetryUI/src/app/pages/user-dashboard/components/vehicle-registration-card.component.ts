import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface NewVehicleData {
  name: string;
  model: string;
  type: string;
}

@Component({
  selector: 'app-vehicle-registration-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vehicle-registration-card.component.html',
  styleUrls: ['../styles/vehicle-registration.component.css']
})
export class VehicleRegistrationCardComponent {
  @Input() canAddMore: boolean = true;
  @Input() vehicleCount: number = 0;
  @Input() message: string = '';
  @Input() messageType: string = '';

  @Output() registerVehicle = new EventEmitter<NewVehicleData>();

  newVehicle: NewVehicleData = {
    name: '',
    model: '',
    type: ''
  };

  onSubmit() {
    if (this.isFormValid()) {
      this.registerVehicle.emit({ ...this.newVehicle });
      this.newVehicle = { name: '', model: '', type: '' };
    }
  }

  isFormValid(): boolean {
    return !!(this.newVehicle.name && this.newVehicle.model && this.newVehicle.type);
  }
}
