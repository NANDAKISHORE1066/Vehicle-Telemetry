import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Vehicle, VehicleCreateDto, VehicleReading, VehicleReadingCreateDto } from '../models/telemetry.models';

@Injectable({
  providedIn: 'root'
})
export class TelemetryService {
  private apiUrl = 'https://localhost:7217/api';

  constructor(private http: HttpClient) { }

  // Vehicle endpoints
  getVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.apiUrl}/vehicles`)
      .pipe(catchError(this.handleError));
  }

  getVehicle(id: number): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${this.apiUrl}/vehicles/${id}`)
      .pipe(catchError(this.handleError));
  }

  createVehicle(vehicle: VehicleCreateDto): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${this.apiUrl}/vehicles`, vehicle)
      .pipe(catchError(this.handleError));
  }

  updateVehicle(id: number, vehicle: VehicleCreateDto): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.apiUrl}/vehicles/${id}`, vehicle)
      .pipe(catchError(this.handleError));
  }

  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/vehicles/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Reading endpoints
  getReadings(): Observable<VehicleReading[]> {
    return this.http.get<VehicleReading[]>(`${this.apiUrl}/readings`)
      .pipe(catchError(this.handleError));
  }

  getReading(id: number): Observable<VehicleReading> {
    return this.http.get<VehicleReading>(`${this.apiUrl}/readings/${id}`)
      .pipe(catchError(this.handleError));
  }

  getReadingsByVehicle(vehicleId: number): Observable<VehicleReading[]> {
    return this.http.get<VehicleReading[]>(`${this.apiUrl}/readings/vehicle/${vehicleId}`)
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
