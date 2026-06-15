import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError, Subject } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { 
  Vehicle, 
  VehicleCreateDto, 
  VehicleReading, 
  VehicleReadingCreateDto,
  TopSpeedVehicle,
  HourlyTemp,
  HighPerformanceVehicle,
  VehicleJourney
} from '../models/telemetry.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TelemetryService {
  private apiUrl = 'https://localhost:7217/api';

  
  private vehicleApprovedSource = new Subject<number>();
  vehicleApproved$ = this.vehicleApprovedSource.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  private getUserParams(): HttpParams {
    let params = new HttpParams();
    const userId = this.authService.userId;
    const role = this.authService.role;

    if (userId) {
      params = params.set('userId', userId.toString());
    }
    if (role) {
      params = params.set('role', role);
    }

    return params;
  }

  // Vehicle endpoints
  getVehicles(): Observable<Vehicle[]> {
    const params = this.getUserParams();
    console.log('TelemetryService.getVehicles - Params:', params.toString());
    console.log('TelemetryService.getVehicles - Role:', this.authService.role, 'UserId:', this.authService.userId);
    return this.http.get<Vehicle[]>(`${this.apiUrl}/vehicles`, { params })
      .pipe(catchError(this.handleError));
  }

  getVehicle(id: number): Observable<Vehicle> {
    const params = this.getUserParams();
    return this.http.get<Vehicle>(`${this.apiUrl}/vehicles/${id}`, { params })
      .pipe(catchError(this.handleError));
  }

  createVehicle(vehicle: VehicleCreateDto): Observable<Vehicle> {
    const params = this.getUserParams();
    return this.http.post<Vehicle>(`${this.apiUrl}/vehicles`, vehicle, { params })
      .pipe(catchError(this.handleError));
  }

  updateVehicle(id: number, vehicle: VehicleCreateDto): Observable<Vehicle> {
    const params = this.getUserParams();
    return this.http.put<Vehicle>(`${this.apiUrl}/vehicles/${id}`, vehicle, { params })
      .pipe(catchError(this.handleError));
  }

  deleteVehicle(id: number): Observable<void> {
    const params = this.getUserParams();
    return this.http.delete<void>(`${this.apiUrl}/vehicles/${id}`, { params })
      .pipe(catchError(this.handleError));
  }

  // Approval endpoints (Admin only)
  getPendingVehicles(): Observable<Vehicle[]> {
    const params = this.getUserParams();
    return this.http.get<Vehicle[]>(`${this.apiUrl}/vehicles/pending`, { params })
      .pipe(catchError(this.handleError));
  }

  approveVehicle(id: number): Observable<any> {
    const params = this.getUserParams();
    return this.http.put(`${this.apiUrl}/vehicles/${id}/approve`, {}, { params })
      .pipe(catchError(this.handleError));
  }

  // Notify components that a vehicle was approved
  notifyVehicleApproved(vehicleId: number): void {
    this.vehicleApprovedSource.next(vehicleId);
  }

  // Reading endpoints
  getReadings(): Observable<VehicleReading[]> {
    const params = this.getUserParams();
    return this.http.get<VehicleReading[]>(`${this.apiUrl}/readings`, { params })
      .pipe(catchError(this.handleError));
  }

  getReading(id: number): Observable<VehicleReading> {
    return this.http.get<VehicleReading>(`${this.apiUrl}/readings/${id}`)
      .pipe(catchError(this.handleError));
  }

  getReadingsByVehicle(vehicleId: number): Observable<VehicleReading[]> {
    const params = this.getUserParams();
    return this.http.get<VehicleReading[]>(`${this.apiUrl}/readings/vehicle/${vehicleId}`, { params })
      .pipe(catchError(this.handleError));
  }

  createReading(reading: VehicleReadingCreateDto): Observable<VehicleReading> {
    return this.http.post<VehicleReading>(`${this.apiUrl}/readings`, reading)
      .pipe(catchError(this.handleError));
  }

  deleteReading(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/readings/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Analytics endpoints
  getTopSpeedToday(): Observable<TopSpeedVehicle[]> {
    return this.http.get<TopSpeedVehicle[]>(`${this.apiUrl}/analytics/top-speed-today`)
      .pipe(catchError(this.handleError));
  }

  getAvgTempPerHour(): Observable<HourlyTemp[]> {
    return this.http.get<HourlyTemp[]>(`${this.apiUrl}/analytics/avg-temp-per-hour`)
      .pipe(catchError(this.handleError));
  }

  getHighPerformanceVehicles(count: number = 3, startDate?: Date, endDate?: Date): Observable<HighPerformanceVehicle[]> {
    let params = new HttpParams().set('count', count.toString());
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
    return this.http.get<HighPerformanceVehicle[]>(`${this.apiUrl}/analytics/high-performance-vehicles`, { params })
      .pipe(catchError(this.handleError));
  }

  getConsoleReplay(vehicleIds: number[], startDate?: Date, endDate?: Date): Observable<{ [key: number]: VehicleJourney }> {
    let params = new HttpParams();
    vehicleIds.forEach(id => {
      params = params.append('vehicleIds', id.toString());
    });
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
    return this.http.get<{ [key: number]: VehicleJourney }>(`${this.apiUrl}/analytics/console-replay`, { params })
      .pipe(catchError(this.handleError));
  }

  getVehicleJourney(vehicleId: number, startDate?: Date, endDate?: Date): Observable<any[]> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
    return this.http.get<any[]>(`${this.apiUrl}/analytics/vehicle-journey/${vehicleId}`, { params })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
