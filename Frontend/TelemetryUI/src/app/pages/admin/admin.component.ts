import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TelemetryService } from '../../services/telemetry.service';
import { Vehicle } from '../../models/telemetry.models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div class="header-content">
          <div class="header-icon">⚙️</div>
          <div>
            <h2>Admin Control Panel</h2>
            <p>Manage vehicles, add new entries, and control system settings</p>
          </div>
        </div>
      </div>

      <div class="stats-bar glass-effect">
        <div class="stat-item">
          <span class="stat-icon">🚗</span>
          <div>
            <div class="stat-value">{{ vehicles.length }}</div>
            <div class="stat-label">Total Vehicles</div>
          </div>
        </div>
        <div class="stat-item">
          <span class="stat-icon">✅</span>
          <div>
            <div class="stat-value">{{ filteredVehicles.length }}</div>
            <div class="stat-label">Displayed</div>
          </div>
        </div>
        <div class="stat-item">
          <span class="stat-icon">🔍</span>
          <div>
            <div class="stat-value">{{ searchQuery ? 'Active' : 'None' }}</div>
            <div class="stat-label">Filter</div>
          </div>
        </div>
      </div>

      <div class="admin-grid">
        <!-- Add Vehicle Form -->
        <div class="admin-card glass-effect">
          <div class="card-header">
            <h3>➕ Add New Vehicle</h3>
          </div>
          <form (ngSubmit)="addVehicle()" class="admin-form">
            <div class="form-group">
              <label>Vehicle Name *</label>
              <input 
                type="text" 
                [(ngModel)]="newVehicle.name" 
                name="name"
                placeholder="e.g., Tesla Model S"
                class="form-input glass-effect"
                required>
            </div>
            <div class="form-group">
              <label>Model *</label>
              <input 
                type="text" 
                [(ngModel)]="newVehicle.model" 
                name="model"
                placeholder="e.g., 2024 Plaid"
                class="form-input glass-effect"
                required>
            </div>
            <div class="form-group">
              <label>Type *</label>
              <select 
                [(ngModel)]="newVehicle.type" 
                name="type"
                class="form-input glass-effect"
                required>
                <option value="">Select Type</option>
                <option value="Car">Car</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Truck">Truck</option>
                <option value="Van">Van</option>
                <option value="Bus">Bus</option>
                <option value="Bike">Motorcycle/Bike</option>
                <option value="Sports">Sports Car</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div class="form-group">
              <label>Registration Number</label>
              <input 
                type="text" 
                [(ngModel)]="newVehicle.registrationNumber" 
                name="registrationNumber"
                placeholder="e.g., ABC-1234"
                class="form-input glass-effect">
            </div>
            <button type="submit" class="btn-primary glass-effect" [disabled]="!isFormValid()">
              <span class="btn-icon">➕</span>
              Add Vehicle
            </button>
            <div *ngIf="addMessage" class="message" [class.success]="addSuccess" [class.error]="!addSuccess">
              {{ addMessage }}
            </div>
          </form>
        </div>

        <!-- Vehicle List -->
        <div class="admin-card glass-effect full-width">
          <div class="card-header">
            <h3>🚗 Vehicle Management ({{ filteredVehicles.length }} of {{ vehicles.length }})</h3>
            <button (click)="loadVehicles()" class="btn-secondary glass-effect">
              <span class="btn-icon">🔄</span>
              Refresh
            </button>
          </div>

          <div class="search-box">
            <input 
              type="text" 
              [(ngModel)]="searchQuery"
              (ngModelChange)="filterVehicles()"
              placeholder="🔍 Search by name, model, type, or registration..."
              class="form-input glass-effect">
          </div>

          <div class="vehicles-table">
            <div class="table-header">
              <div class="col-name">Name</div>
              <div class="col-model">Model</div>
              <div class="col-type">Type</div>
              <div class="col-reg">Registration</div>
              <div class="col-actions">Actions</div>
            </div>
            <div class="table-body">
              <div *ngFor="let vehicle of filteredVehicles" class="table-row glass-effect">
                <div class="col-name">
                  <div class="vehicle-avatar">{{ vehicle.name.charAt(0) }}</div>
                  <span class="vehicle-name">{{ vehicle.name }}</span>
                </div>
                <div class="col-model">{{ vehicle.model }}</div>
                <div class="col-type">
                  <span class="type-badge">{{ vehicle.type || 'N/A' }}</span>
                </div>
                <div class="col-reg">{{ vehicle.registrationNumber || '-' }}</div>
                <div class="col-actions">
                  <button 
                    (click)="generateDataForVehicle(vehicle)" 
                    class="btn-generate glass-effect"
                    title="Generate Telemetry Data">
                    📊 Load Data
                  </button>
                  <button 
                    (click)="confirmDelete(vehicle)" 
                    class="btn-delete glass-effect"
                    title="Delete Vehicle">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="filteredVehicles.length === 0 && !loading" class="empty-state">
            <div class="empty-icon">🔍</div>
            <p>{{ searchQuery ? 'No vehicles match your search' : 'No vehicles found' }}</p>
            <p class="empty-hint">{{ searchQuery ? 'Try different search terms' : 'Add your first vehicle using the form on the left' }}</p>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div *ngIf="vehicleToDelete" class="modal-overlay" (click)="cancelDelete()">
        <div class="modal-content glass-effect" (click)="$event.stopPropagation()">
          <h3>⚠️ Confirm Deletion</h3>
          <p>Are you sure you want to delete <strong>{{ vehicleToDelete.name }}</strong>?</p>
          <p class="warning-text">This action cannot be undone and will remove all associated data.</p>
          <div class="modal-actions">
            <button (click)="cancelDelete()" class="btn-secondary glass-effect">Cancel</button>
            <button (click)="deleteVehicle()" class="btn-danger glass-effect">Delete Permanently</button>
          </div>
        </div>
      </div>

      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading vehicles...</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 1.5rem; }

    .page-header { 
      margin-bottom: 1.5rem;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .header-icon {
      font-size: 3rem;
      animation: rotate 4s linear infinite;
    }

    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .page-header h2 { 
      font-size: 1.8rem; 
      font-weight: 800; 
      margin: 0 0 0.3rem 0; 
      color: #e2e8f0;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .page-header p { 
      color: #94a3b8; 
      font-size: 0.9rem; 
      margin: 0; 
    }

    .stats-bar {
      display: flex;
      gap: 1rem;
      padding: 1rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
    }

    .stat-item {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.8rem;
    }

    .stat-icon {
      font-size: 2rem;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 800;
      color: #a78bfa;
    }

    .stat-label {
      font-size: 0.75rem;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .admin-grid { 
      display: grid; 
      grid-template-columns: 350px 1fr; 
      gap: 1.2rem; 
    }

    .admin-card { 
      padding: 1.2rem; 
      border-radius: 12px; 
    }

    .admin-card.full-width { 
      grid-column: 1 / -1; 
    }

    .card-header { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      margin-bottom: 1rem; 
    }

    .card-header h3 { 
      font-size: 1.1rem; 
      font-weight: 700; 
      margin: 0; 
      color: #e2e8f0; 
    }

    .admin-form { 
      display: flex; 
      flex-direction: column; 
      gap: 1rem; 
    }

    .form-group { 
      display: flex; 
      flex-direction: column; 
      gap: 0.4rem; 
    }

    .form-group label { 
      font-size: 0.8rem; 
      font-weight: 600; 
      color: #94a3b8; 
    }

    .form-input { 
      padding: 0.7rem 0.9rem; 
      border-radius: 8px; 
      border: 1px solid rgba(167, 139, 250, 0.3); 
      background: rgba(30, 41, 59, 0.5); 
      color: #e2e8f0; 
      font-size: 0.85rem; 
      transition: all 0.3s ease; 
    }

    .form-input:focus { 
      outline: none; 
      border-color: #a78bfa; 
      background: rgba(30, 41, 59, 0.7); 
      box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.1);
    }

    .form-input::placeholder { 
      color: #64748b; 
      font-size: 0.8rem; 
    }

    .form-input option {
      background: #1e293b;
      color: #e2e8f0;
    }

    .btn-primary, .btn-secondary, .btn-delete, .btn-danger { 
      padding: 0.7rem 1.2rem; 
      border-radius: 8px; 
      border: 1px solid rgba(167, 139, 250, 0.3); 
      font-size: 0.85rem; 
      font-weight: 600; 
      cursor: pointer; 
      transition: all 0.3s ease; 
      display: flex; 
      align-items: center; 
      justify-content: center;
      gap: 0.5rem;
    }

    .btn-primary { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }

    .btn-primary:hover:not(:disabled) { 
      transform: translateY(-2px); 
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }

    .btn-primary:disabled { 
      opacity: 0.5; 
      cursor: not-allowed; 
      transform: none;
    }

    .btn-secondary { 
      background: rgba(148, 163, 184, 0.2); 
      color: #94a3b8; 
      padding: 0.6rem 1rem; 
      font-size: 0.8rem; 
    }

    .btn-secondary:hover { 
      background: rgba(148, 163, 184, 0.3); 
      transform: translateY(-1px);
    }

    .btn-delete { 
      padding: 0.5rem 0.8rem; 
      background: rgba(239, 68, 68, 0.1); 
      color: #ef4444; 
      border-color: rgba(239, 68, 68, 0.3); 
      font-size: 0.8rem; 
    }

    .btn-delete:hover { 
      background: rgba(239, 68, 68, 0.2); 
      transform: translateY(-1px);
    }

    .btn-generate { 
      padding: 0.5rem 0.8rem; 
      background: rgba(34, 197, 94, 0.1); 
      color: #22c55e; 
      border-color: rgba(34, 197, 94, 0.3); 
      font-size: 0.8rem; 
      margin-right: 0.5rem;
    }

    .btn-generate:hover { 
      background: rgba(34, 197, 94, 0.2); 
      transform: translateY(-1px);
    }

    .col-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-danger { 
      background: rgba(239, 68, 68, 0.2); 
      color: white; 
      border-color: rgba(239, 68, 68, 0.5); 
    }

    .btn-danger:hover { 
      background: rgba(239, 68, 68, 0.4); 
      transform: translateY(-1px);
    }

    .btn-icon { 
      font-size: 1rem; 
    }

    .message { 
      padding: 0.7rem; 
      border-radius: 8px; 
      font-size: 0.8rem; 
      text-align: center; 
      animation: slideIn 0.3s ease;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .message.success { 
      background: rgba(16, 185, 129, 0.2); 
      color: #10b981; 
      border: 1px solid rgba(16, 185, 129, 0.3); 
    }

    .message.error { 
      background: rgba(239, 68, 68, 0.2); 
      color: #ef4444; 
      border: 1px solid rgba(239, 68, 68, 0.3); 
    }

    .search-box { 
      margin-bottom: 1rem; 
    }

    .vehicles-table { 
      max-height: 60vh; 
      overflow-y: auto; 
    }

    .table-header { 
      display: grid; 
      grid-template-columns: 2fr 2fr 1fr 1.5fr 1fr; 
      gap: 1rem; 
      padding: 0.8rem 1rem; 
      background: rgba(167, 139, 250, 0.1); 
      border-radius: 8px; 
      font-weight: 600; 
      font-size: 0.75rem; 
      text-transform: uppercase; 
      color: #a78bfa; 
      margin-bottom: 0.5rem; 
    }

    .table-body { 
      display: flex; 
      flex-direction: column; 
      gap: 0.5rem; 
    }

    .table-row { 
      display: grid; 
      grid-template-columns: 2fr 2fr 1fr 1.5fr 1fr; 
      gap: 1rem; 
      padding: 1rem; 
      border-radius: 8px; 
      align-items: center; 
      transition: all 0.3s ease; 
    }

    .table-row:hover { 
      background: rgba(167, 139, 250, 0.1); 
      transform: translateX(5px); 
    }

    .col-name { 
      display: flex; 
      align-items: center; 
      gap: 0.8rem; 
    }

    .vehicle-avatar { 
      width: 40px; 
      height: 40px; 
      border-radius: 50%; 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      font-weight: 700; 
      color: white; 
      font-size: 1.2rem; 
    }

    .vehicle-name { 
      font-weight: 600; 
      color: #e2e8f0; 
      font-size: 0.9rem; 
    }

    .col-model { 
      color: #94a3b8; 
      font-size: 0.85rem; 
    }

    .type-badge { 
      padding: 0.3rem 0.8rem; 
      border-radius: 6px; 
      background: rgba(102, 126, 234, 0.2); 
      color: #a78bfa; 
      font-size: 0.75rem; 
      font-weight: 600; 
    }

    .col-reg { 
      color: #94a3b8; 
      font-size: 0.85rem; 
      font-family: 'Courier New', monospace; 
    }

    .col-actions { 
      display: flex; 
      justify-content: flex-end; 
    }

    .empty-state { 
      text-align: center; 
      padding: 3rem; 
      color: #94a3b8; 
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .empty-state p {
      margin: 0.5rem 0;
      font-size: 0.9rem;
    }

    .empty-hint {
      font-size: 0.8rem;
      color: #64748b;
    }

    .modal-overlay { 
      position: fixed; 
      top: 0; 
      left: 0; 
      right: 0; 
      bottom: 0; 
      background: rgba(0, 0, 0, 0.7); 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      z-index: 2000; 
      backdrop-filter: blur(5px);
    }

    .modal-content { 
      max-width: 450px; 
      padding: 2rem; 
      border-radius: 12px; 
      background: rgba(15, 23, 42, 0.95);
      animation: modalSlideIn 0.3s ease;
    }

    @keyframes modalSlideIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }

    .modal-content h3 { 
      font-size: 1.3rem; 
      margin: 0 0 1rem 0; 
      color: #e2e8f0; 
    }

    .modal-content p { 
      margin: 0.5rem 0; 
      color: #94a3b8; 
      font-size: 0.9rem; 
    }

    .warning-text { 
      color: #ef4444; 
      font-weight: 600; 
      font-size: 0.85rem;
    }

    .modal-actions { 
      display: flex; 
      gap: 1rem; 
      margin-top: 1.5rem; 
    }

    .modal-actions button { 
      flex: 1; 
    }

    .loading { 
      position: fixed; 
      top: 50%; 
      left: 50%; 
      transform: translate(-50%, -50%); 
      text-align: center; 
      z-index: 1000; 
    }

    .spinner { 
      width: 50px; 
      height: 50px; 
      border: 4px solid rgba(167, 139, 250, 0.2); 
      border-top-color: #a78bfa; 
      border-radius: 50%; 
      animation: spin 1s linear infinite; 
    }

    @keyframes spin { 
      to { transform: rotate(360deg); } 
    }

    .loading p { 
      margin-top: 1rem; 
      color: #94a3b8; 
      font-size: 0.85rem; 
    }

    @media (max-width: 1200px) {
      .admin-grid { 
        grid-template-columns: 1fr; 
      }
    }

    @media (max-width: 768px) {
      .stats-bar {
        flex-direction: column;
      }

      .table-header, .table-row {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }

      .col-actions {
        justify-content: flex-start;
      }
    }

    .message.error { background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); }

    .search-box { margin-bottom: 0.8rem; }
    .search-box input { width: 100%; }

    .vehicles-table { border-radius: 8px; overflow: hidden; }
    .table-header, .table-row { display: grid; grid-template-columns: 2fr 2fr 1.2fr 1.5fr 0.8fr; gap: 0.6rem; align-items: center; }
    .table-header { background: rgba(167, 139, 250, 0.1); padding: 0.5rem 0.8rem; font-size: 0.6rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.8px; }
    .table-body { display: flex; flex-direction: column; gap: 0.4rem; padding: 0.6rem 0; }
    .table-row { padding: 0.6rem 0.8rem; border-radius: 6px; transition: all 0.3s ease; }
    .table-row:hover { transform: translateX(3px); }

    .col-name { display: flex; align-items: center; gap: 0.5rem; }
    .vehicle-avatar { width: 28px; height: 28px; border-radius: 6px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.7rem; }
    .vehicle-name { font-weight: 600; color: #e2e8f0; font-size: 0.7rem; }
    .col-model { color: #94a3b8; font-size: 0.7rem; }
    .col-type, .col-reg { color: #94a3b8; font-size: 0.7rem; }
    .type-badge { padding: 0.2rem 0.5rem; border-radius: 4px; background: rgba(59, 130, 246, 0.2); color: #3b82f6; font-size: 0.6rem; font-weight: 600; }

    .empty-state { text-align: center; padding: 2rem; color: #94a3b8; font-size: 0.7rem; }

    .modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { padding: 1.2rem; border-radius: 10px; max-width: 350px; width: 90%; }
    .modal-content h3 { font-size: 1rem; font-weight: 700; margin: 0 0 0.6rem 0; color: #e2e8f0; }
    .modal-content p { color: #94a3b8; margin: 0 0 0.5rem 0; font-size: 0.7rem; }
    .modal-content strong { color: #e2e8f0; }
    .warning-text { color: #f59e0b; font-size: 0.65rem; }
    .modal-actions { display: flex; gap: 0.6rem; margin-top: 0.8rem; }
    .modal-actions button { flex: 1; }

    .loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; }
    .spinner { width: 35px; height: 35px; border: 3px solid rgba(167, 139, 250, 0.3); border-top-color: #a78bfa; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AdminComponent implements OnInit {
  vehicles: Vehicle[] = [];
  filteredVehicles: Vehicle[] = [];
  searchQuery: string = '';
  loading = false;
  vehicleToDelete: Vehicle | null = null;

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
    const count = prompt('How many telemetry readings to generate? (1-1000)', '100');
    if (!count || isNaN(Number(count))) {
      this.addMessage = 'Invalid number entered. Please try again.';
      this.addSuccess = false;
      setTimeout(() => this.addMessage = '', 3000);
      return;
    }

    const readingCount = Math.min(Math.max(1, Number(count)), 1000);

    this.loading = true;
    fetch('https://localhost:7217/api/vehiclegenerator/generate-readings/' + vehicle.id + '?count=' + readingCount, {
      method: 'POST'
    })
    .then(response => {
      if (!response.ok) throw new Error('Failed to generate data');
      return response.json();
    })
    .then(() => {
      this.loading = false;
      this.addMessage = 'Successfully generated ' + readingCount + ' readings for ' + vehicle.name + '!';
      this.addSuccess = true;
      setTimeout(() => this.addMessage = '', 5000);
    })
    .catch(error => {
      console.error('Error generating data', error);
      this.loading = false;
      this.addMessage = 'Failed to generate data. Please try again.';
      this.addSuccess = false;
      setTimeout(() => this.addMessage = '', 5000);
    });
  }
}
