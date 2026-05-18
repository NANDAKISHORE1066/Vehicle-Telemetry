export interface Vehicle {
  id: number;
  name: string;
  model: string;
}

export interface VehicleCreateDto {
  name: string;
  model: string;
}

export interface VehicleReading {
  id: number;
  vehicleId: number;
  timestamp: Date;
  speed: number | null;
  engineTemp: number | null;
  latitude: number | null;
  longitude: number | null;
  vehicle?: Vehicle;
}

export interface VehicleReadingCreateDto {
  vehicleId: number;
  timestamp: Date;
  speed: number | null;
  engineTemp: number | null;
  latitude: number | null;
  longitude: number | null;
}
