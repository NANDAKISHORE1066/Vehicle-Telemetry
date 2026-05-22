export interface Vehicle {
  id: number;
  name: string;
  model: string;
  type?: string;
  registrationNumber?: string;
  isApproved?: boolean;
  userId?: number;
  createdAt?: Date;
  owner?: {
    id: number;
    username: string;
    email?: string;
  };
}

export interface VehicleCreateDto {
  name: string;
  model: string;
  type?: string;
  registrationNumber?: string;
}

export interface VehicleReading {
  id: number;
  vehicleId: number;
  timestamp: Date;
  speed: number | null;
  engineTemp: number | null;
  latitude: number | null;
  longitude: number | null;
  fuelLevel?: number | null;
  rpm?: number | null;
  distance?: number | null;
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

export interface TopSpeedVehicle {
  vehicleId: number;
  vehicleName: string;
  vehicleModel: string;
  peakSpeed: number;
}

export interface HourlyTemp {
  hour: number;
  averageTemp: number;
}

export interface HighPerformanceVehicle {
  vehicleId: number;
  vehicleName: string;
  vehicleModel: string;
  vehicleType: string;
  avgSpeed: number;
  maxSpeed: number;
  avgTemp: number;
  maxTemp: number;
  performanceScore: number;
  readingCount: number;
}

export interface JourneyPoint {
  timestamp: Date;
  latitude: number;
  longitude: number;
  speed: number | null;
  engineTemp: number | null;
  fuelLevel?: number | null;
  rpm?: number | null;
}

export interface VehicleJourney {
  vehicleId: number;
  vehicleName: string;
  vehicleModel: string;
  vehicleType: string;
  readings: JourneyPoint[];
}
