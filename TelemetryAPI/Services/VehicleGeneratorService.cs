using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Services;

public class VehicleGeneratorService
{
    private readonly AppDbContext _context;
    private readonly Random _random;
    private const int MAX_VEHICLES = 50;

    private static readonly string[] BikeModels = { "Honda CBR", "Yamaha R15", "Kawasaki Ninja", "Suzuki GSX", "Royal Enfield" };
    private static readonly string[] CarModels = { "Toyota Camry", "Honda Civic", "Tesla Model 3", "BMW 3 Series", "Mercedes C-Class" };
    private static readonly string[] TruckModels = { "Ford F-150", "Chevrolet Silverado", "Ram 1500", "Toyota Tundra", "GMC Sierra" };
    private static readonly string[] BusModels = { "Volvo 9700", "Mercedes Tourismo", "Scania Touring", "MAN Lion's Coach", "Setra S516" };
    private static readonly string[] VanModels = { "Ford Transit", "Mercedes Sprinter", "Ram ProMaster", "Nissan NV", "Chevrolet Express" };

    public VehicleGeneratorService(AppDbContext context)
    {
        _context = context;
        _random = new Random();
    }

    public async Task<(bool success, string message, int currentCount)> GenerateVehiclesAsync(int count = 5)
    {
        var currentVehicleCount = await _context.Vehicles.CountAsync();

        if (currentVehicleCount >= MAX_VEHICLES)
        {
            return (false, $"Maximum vehicle limit of {MAX_VEHICLES} reached. No new vehicles generated.", currentVehicleCount);
        }

        var vehiclesToGenerate = Math.Min(count, MAX_VEHICLES - currentVehicleCount);
        var vehicles = new List<Vehicle>();

        for (int i = 0; i < vehiclesToGenerate; i++)
        {
            var vehicleType = GetRandomVehicleType();
            var vehicle = new Vehicle
            {
                Name = GenerateVehicleName(vehicleType, currentVehicleCount + i + 1),
                Model = GetRandomModel(vehicleType),
                Type = vehicleType,
                CreatedAt = DateTime.UtcNow
            };

            vehicles.Add(vehicle);
        }

        _context.Vehicles.AddRange(vehicles);
        await _context.SaveChangesAsync();

        // Generate initial readings for new vehicles
        await GenerateInitialReadingsForVehicles(vehicles);

        var newCount = currentVehicleCount + vehiclesToGenerate;
        var message = $"Generated {vehiclesToGenerate} vehicles. Total: {newCount}/{MAX_VEHICLES}";

        if (newCount >= MAX_VEHICLES)
        {
            message += " - Maximum limit reached!";
        }

        return (true, message, newCount);
    }

    private async Task GenerateInitialReadingsForVehicles(List<Vehicle> vehicles)
    {
        var readings = new List<VehicleReading>();

        foreach (var vehicle in vehicles)
        {
            // Generate 10-20 initial readings per vehicle
            int readingCount = _random.Next(10, 21);
            double cumulativeDistance = 0;

            for (int i = 0; i < readingCount; i++)
            {
                var timestamp = DateTime.UtcNow.AddMinutes(-readingCount + i);
                var speed = GenerateRealisticSpeed(vehicle.Type);

                // Calculate distance based on speed (speed in km/h, time in minutes)
                // Distance = speed * time / 60 * 1000 (convert to meters)
                var distanceIncrement = (speed / 60.0) * 1000; // meters traveled in 1 minute
                cumulativeDistance += distanceIncrement;

                readings.Add(new VehicleReading
                {
                    VehicleId = vehicle.Id,
                    Speed = speed,
                    EngineTemp = _random.Next(70, 110),
                    FuelLevel = _random.Next(20, 100),  // Random fuel level 20-100%
                    RPM = GenerateRealisticRPM(vehicle.Type, speed),
                    Distance = Math.Round(cumulativeDistance, 2),
                    Latitude = 37.7749 + (_random.NextDouble() - 0.5) * 0.5,
                    Longitude = -122.4194 + (_random.NextDouble() - 0.5) * 0.5,
                    Timestamp = timestamp
                });
            }
        }

        _context.VehicleReadings.AddRange(readings);
        await _context.SaveChangesAsync();
    }

    private string GetRandomVehicleType()
    {
        var types = new[] { "Bike", "Car", "Truck", "Bus", "Van" };
        return types[_random.Next(types.Length)];
    }

    private string GenerateVehicleName(string type, int number)
    {
        return $"{type}-{number:D3}";
    }

    private string GetRandomModel(string type)
    {
        return type switch
        {
            "Bike" => BikeModels[_random.Next(BikeModels.Length)],
            "Car" => CarModels[_random.Next(CarModels.Length)],
            "Truck" => TruckModels[_random.Next(TruckModels.Length)],
            "Bus" => BusModels[_random.Next(BusModels.Length)],
            "Van" => VanModels[_random.Next(VanModels.Length)],
            _ => "Unknown Model"
        };
    }

    private int GenerateRealisticSpeed(string type)
    {
        return type switch
        {
            "Bike" => _random.Next(40, 160),  // Bikes can be fast
            "Car" => _random.Next(50, 140),   // Cars moderate speed
            "Truck" => _random.Next(60, 110), // Trucks slower
            "Bus" => _random.Next(50, 100),   // Buses slower
            "Van" => _random.Next(60, 120),   // Vans moderate
            _ => _random.Next(60, 120)
        };
    }

    private int GenerateRealisticRPM(string type, double speed)
    {
        // RPM generally correlates with speed
        // Higher speed = higher RPM (with some randomness)
        int baseRPM = type switch
        {
            "Bike" => (int)(speed * 45 + _random.Next(-300, 300)),     // 1800-7200 RPM
            "Car" => (int)(speed * 35 + _random.Next(-200, 200)),      // 1750-4900 RPM
            "Truck" => (int)(speed * 25 + _random.Next(-150, 150)),    // 1500-2750 RPM
            "Bus" => (int)(speed * 28 + _random.Next(-150, 150)),      // 1400-2800 RPM
            "Van" => (int)(speed * 30 + _random.Next(-200, 200)),      // 1800-3600 RPM
            _ => (int)(speed * 30 + _random.Next(-200, 200))
        };

        // Ensure RPM is within realistic bounds
        return Math.Max(800, Math.Min(baseRPM, 7000));
    }

    public async Task<int> GetCurrentVehicleCountAsync()
    {
        return await _context.Vehicles.CountAsync();
    }

    public async Task<bool> CanGenerateMoreVehiclesAsync()
    {
        var count = await GetCurrentVehicleCountAsync();
        return count < MAX_VEHICLES;
    }

    /// <summary>
    /// Generate telemetry readings for a specific vehicle
    /// </summary>
    public async Task<(bool success, string message)> GenerateReadingsForVehicleAsync(int vehicleId, int count)
    {
        // Check if vehicle exists
        var vehicle = await _context.Vehicles.FindAsync(vehicleId);
        if (vehicle == null)
        {
            return (false, $"Vehicle with ID {vehicleId} not found");
        }

        var readings = new List<VehicleReading>();
        double cumulativeDistance = 0;

        // Get last reading distance if exists
        var lastReading = await _context.VehicleReadings
            .Where(r => r.VehicleId == vehicleId)
            .OrderByDescending(r => r.Timestamp)
            .FirstOrDefaultAsync();

        if (lastReading != null && lastReading.Distance.HasValue)
        {
            cumulativeDistance = lastReading.Distance.Value;
        }

        for (int i = 0; i < count; i++)
        {
            var timestamp = DateTime.UtcNow.AddMinutes(-count + i);
            var speed = GenerateRealisticSpeed(vehicle.Type);

            // Calculate distance increment
            var distanceIncrement = (speed / 60.0) * 1000; // meters in 1 minute
            cumulativeDistance += distanceIncrement;

            readings.Add(new VehicleReading
            {
                VehicleId = vehicleId,
                Speed = speed,
                EngineTemp = _random.Next(70, 110),
                FuelLevel = _random.Next(20, 100),
                RPM = GenerateRealisticRPM(vehicle.Type, speed),
                Distance = Math.Round(cumulativeDistance, 2),
                Latitude = 37.7749 + (_random.NextDouble() - 0.5) * 0.5,
                Longitude = -122.4194 + (_random.NextDouble() - 0.5) * 0.5,
                Timestamp = timestamp
            });
        }

        _context.VehicleReadings.AddRange(readings);
        await _context.SaveChangesAsync();

        return (true, $"Generated {count} readings for vehicle {vehicle.Name}");
    }
}
