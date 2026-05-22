using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Seeding;

public static class DatabaseSeeder
{
    public static async Task SeedData(AppDbContext context)
    {
        try
        {
            // Fix for backward compatibility: Set existing system vehicles (UserId = null) to approved
            var unapprovedSystemVehicles = await context.Vehicles
                .Where(v => v.UserId == null && !v.IsApproved)
                .ToListAsync();

            if (unapprovedSystemVehicles.Any())
            {
                Console.WriteLine($"Setting {unapprovedSystemVehicles.Count} existing system vehicles to approved...");
                foreach (var vehicle in unapprovedSystemVehicles)
                {
                    vehicle.IsApproved = true;
                }
                await context.SaveChangesAsync();
                Console.WriteLine("✓ System vehicles approved for backward compatibility");
            }

            // Check if data already exists
            var existingVehicleCount = await context.Vehicles.CountAsync();
            var existingReadingCount = await context.VehicleReadings.CountAsync();

            Console.WriteLine($"Current database state - Vehicles: {existingVehicleCount}, Readings: {existingReadingCount}");

            if (existingVehicleCount > 0)
            {
                Console.WriteLine("Database already contains vehicles. Skipping initial seed...");

                // Check if readings exist for vehicles, if not, generate them
                if (existingReadingCount == 0)
                {
                    Console.WriteLine("No readings found. Generating readings for existing vehicles...");
                    await GenerateReadingsForExistingVehicles(context);
                }
                return;
            }

            Console.WriteLine("Seeding database with initial sample data...");

            // Create 5 initial sample vehicles with types
            var vehicles = new List<Vehicle>
            {
                new Vehicle
                {
                    Name = "Bike-001",
                    Model = "Honda CBR",
                    Type = "Bike",
                    CreatedAt = DateTime.UtcNow,
                    IsApproved = true // System vehicles auto-approved
                },
                new Vehicle
                {
                    Name = "Car-001",
                    Model = "Tesla Model 3",
                    Type = "Car",
                    CreatedAt = DateTime.UtcNow,
                    IsApproved = true
                },
                new Vehicle
                {
                    Name = "Truck-001",
                    Model = "Ford F-150",
                    Type = "Truck",
                    CreatedAt = DateTime.UtcNow,
                    IsApproved = true
                },
                new Vehicle
                {
                    Name = "Bus-001",
                    Model = "Volvo 9700",
                    Type = "Bus",
                    CreatedAt = DateTime.UtcNow,
                    IsApproved = true
                },
                new Vehicle
                {
                    Name = "Van-001",
                    Model = "Ford Transit",
                    Type = "Van",
                    CreatedAt = DateTime.UtcNow,
                    IsApproved = true
                }
            };

            context.Vehicles.AddRange(vehicles);
            await context.SaveChangesAsync();

            Console.WriteLine($"✓ Created {vehicles.Count} vehicles (IDs: {string.Join(", ", vehicles.Select(v => v.Id))})");

            // Create sample readings for each vehicle
            var random = new Random();
            var readings = new List<VehicleReading>();

            foreach (var vehicle in vehicles)
            {
                Console.WriteLine($"  Generating readings for {vehicle.Name} (ID: {vehicle.Id})...");

                double cumulativeDistance = 0;

                // Create 50 readings per vehicle with timestamps over the last 24 hours
                for (int i = 0; i < 50; i++)
                {
                    var timestamp = DateTime.UtcNow.AddHours(-24).AddMinutes(i * 30);
                    var speed = random.Next(40, 140); // Speed between 40-140 km/h

                    // Calculate distance increment (speed in km/h, time in minutes)
                    var distanceIncrement = (speed / 60.0) * 1000 * 30; // meters in 30 minutes
                    cumulativeDistance += distanceIncrement;

                    readings.Add(new VehicleReading
                    {
                        VehicleId = vehicle.Id,
                        Speed = speed,
                        EngineTemp = random.Next(70, 110), // Temperature between 70-110°C
                        FuelLevel = random.Next(20, 100),  // Fuel level 20-100%
                        RPM = (int)(speed * 35 + random.Next(-200, 200)),  // RPM based on speed
                        Distance = Math.Round(cumulativeDistance, 2),
                        Latitude = 37.7749 + (random.NextDouble() - 0.5) * 0.1, // Around San Francisco
                        Longitude = -122.4194 + (random.NextDouble() - 0.5) * 0.1,
                        Timestamp = timestamp
                    });
                }
            }

            Console.WriteLine($"  Adding {readings.Count} readings to database...");
            context.VehicleReadings.AddRange(readings);

            var savedCount = await context.SaveChangesAsync();
            Console.WriteLine($"✓ Saved {savedCount} entities to database");

            // Verify the data was saved
            var finalVehicleCount = await context.Vehicles.CountAsync();
            var finalReadingCount = await context.VehicleReadings.CountAsync();

            Console.WriteLine($"✓ Database seeding completed successfully!");
            Console.WriteLine($"  Final counts - Vehicles: {finalVehicleCount}, Readings: {finalReadingCount}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"✗ Error during database seeding: {ex.Message}");
            Console.WriteLine($"  Stack trace: {ex.StackTrace}");
            throw;
        }
    }

    private static async Task GenerateReadingsForExistingVehicles(AppDbContext context)
    {
        var vehicles = await context.Vehicles.ToListAsync();
        var random = new Random();
        var readings = new List<VehicleReading>();

        foreach (var vehicle in vehicles)
        {
            Console.WriteLine($"  Generating readings for {vehicle.Name} (ID: {vehicle.Id})...");

            double cumulativeDistance = 0;

            for (int i = 0; i < 50; i++)
            {
                var timestamp = DateTime.UtcNow.AddHours(-24).AddMinutes(i * 30);
                var speed = random.Next(40, 140);

                // Calculate distance increment
                var distanceIncrement = (speed / 60.0) * 1000 * 30; // meters in 30 minutes
                cumulativeDistance += distanceIncrement;

                readings.Add(new VehicleReading
                {
                    VehicleId = vehicle.Id,
                    Speed = speed,
                    EngineTemp = random.Next(70, 110),
                    FuelLevel = random.Next(20, 100),
                    RPM = (int)(speed * 35 + random.Next(-200, 200)),
                    Distance = Math.Round(cumulativeDistance, 2),
                    Latitude = 37.7749 + (random.NextDouble() - 0.5) * 0.1,
                    Longitude = -122.4194 + (random.NextDouble() - 0.5) * 0.1,
                    Timestamp = timestamp
                });
            }
        }

        context.VehicleReadings.AddRange(readings);
        var savedCount = await context.SaveChangesAsync();
        Console.WriteLine($"✓ Generated {savedCount} readings for existing vehicles");
    }
}
