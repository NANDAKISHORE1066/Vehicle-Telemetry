using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DataManagementController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<DataManagementController> _logger;

    // Threshold limits
    private const int MAX_TOTAL_READINGS = 1000;
    private const int MAX_READINGS_PER_VEHICLE = 100;
    private const int DEFAULT_READINGS_PER_VEHICLE = 50;

    public DataManagementController(AppDbContext context, ILogger<DataManagementController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Get database statistics
    /// </summary>
    [HttpGet("stats")]
    public async Task<ActionResult> GetDatabaseStats()
    {
        try
        {
            var vehicleCount = await _context.Vehicles.CountAsync();
            var readingCount = await _context.VehicleReadings.CountAsync();
            var userCount = await _context.Users.CountAsync();
            var adminCount = await _context.Admins.CountAsync();

            var stats = new
            {
                vehicles = vehicleCount,
                readings = readingCount,
                users = userCount,
                admins = adminCount,
                timestamp = DateTime.UtcNow
            };

            _logger.LogInformation("Database stats: {@Stats}", stats);
            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting database stats");
            return StatusCode(500, new { message = "Error getting stats", error = ex.Message });
        }
    }

    /// <summary>
    /// Force re-seed the database with sample data
    /// </summary>
    [HttpPost("reseed")]
    public async Task<ActionResult> ReseedDatabase([FromQuery] bool clearExisting = false)
    {
        try
        {
            if (clearExisting)
            {
                _logger.LogInformation("Clearing existing data...");
                _context.VehicleReadings.RemoveRange(_context.VehicleReadings);
                _context.Vehicles.RemoveRange(_context.Vehicles);
                await _context.SaveChangesAsync();
                _logger.LogInformation("Existing data cleared");
            }

            // Check if vehicles already exist
            var existingVehicleCount = await _context.Vehicles.CountAsync();
            if (existingVehicleCount > 0 && !clearExisting)
            {
                return BadRequest(new 
                { 
                    message = $"Database already contains {existingVehicleCount} vehicles. Use clearExisting=true to clear and reseed.",
                    existingVehicles = existingVehicleCount
                });
            }

            _logger.LogInformation("Starting database seeding...");

            // Create 5 initial sample vehicles
            var vehicles = new List<Vehicle>
            {
                new Vehicle
                {
                    Name = "Bike-001",
                    Model = "Honda CBR",
                    Type = "Bike",
                    CreatedAt = DateTime.UtcNow
                },
                new Vehicle
                {
                    Name = "Car-001",
                    Model = "Tesla Model 3",
                    Type = "Car",
                    CreatedAt = DateTime.UtcNow
                },
                new Vehicle
                {
                    Name = "Truck-001",
                    Model = "Ford F-150",
                    Type = "Truck",
                    CreatedAt = DateTime.UtcNow
                },
                new Vehicle
                {
                    Name = "Bus-001",
                    Model = "Volvo 9700",
                    Type = "Bus",
                    CreatedAt = DateTime.UtcNow
                },
                new Vehicle
                {
                    Name = "Van-001",
                    Model = "Ford Transit",
                    Type = "Van",
                    CreatedAt = DateTime.UtcNow
                }
            };

            _context.Vehicles.AddRange(vehicles);
            await _context.SaveChangesAsync();
            _logger.LogInformation("Created {Count} vehicles", vehicles.Count);

            // Create sample readings for each vehicle
            var random = new Random();
            var readings = new List<VehicleReading>();

            foreach (var vehicle in vehicles)
            {
                // Create 50 readings per vehicle over the last 24 hours
                for (int i = 0; i < 50; i++)
                {
                    var timestamp = DateTime.UtcNow.AddHours(-24).AddMinutes(i * 30);

                    readings.Add(new VehicleReading
                    {
                        VehicleId = vehicle.Id,
                        Speed = random.Next(40, 140),
                        EngineTemp = random.Next(70, 110),
                        Latitude = 37.7749 + (random.NextDouble() - 0.5) * 0.1,
                        Longitude = -122.4194 + (random.NextDouble() - 0.5) * 0.1,
                        Timestamp = timestamp
                    });
                }
            }

            _context.VehicleReadings.AddRange(readings);
            await _context.SaveChangesAsync();
            _logger.LogInformation("Created {Count} vehicle readings", readings.Count);

            return Ok(new
            {
                success = true,
                message = "Database seeded successfully",
                vehiclesCreated = vehicles.Count,
                readingsCreated = readings.Count
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reseeding database");
            return StatusCode(500, new { message = "Error reseeding database", error = ex.Message });
        }
    }

    /// <summary>
    /// Generate additional readings for existing vehicles (with threshold limits)
    /// </summary>
    /// <param name="countPerVehicle">Number of readings to generate per vehicle</param>
    /// <param name="adminUsername">Admin username for permission check (required to exceed threshold)</param>
    /// <param name="bypassThreshold">Set to true to bypass threshold (requires admin permission)</param>
    [HttpPost("generate-readings")]
    public async Task<ActionResult> GenerateReadings(
        [FromQuery] int countPerVehicle = 10,
        [FromQuery] string? adminUsername = null,
        [FromQuery] bool bypassThreshold = false)
    {
        try
        {
            _logger.LogInformation("GenerateReadings called - countPerVehicle: {Count}, adminUsername: {Username}, bypassThreshold: {Bypass}", 
                countPerVehicle, adminUsername ?? "null", bypassThreshold);

            var vehicles = await _context.Vehicles.ToListAsync();

            if (vehicles.Count == 0)
            {
                _logger.LogWarning("No vehicles found in database");
                return BadRequest(new { message = "No vehicles found. Please seed vehicles first." });
            }

            _logger.LogInformation("Found {VehicleCount} vehicles", vehicles.Count);

            // Check current reading counts
            var currentTotalReadings = await _context.VehicleReadings.CountAsync();
            var readingsPerVehicle = await _context.VehicleReadings
                .GroupBy(r => r.VehicleId)
                .Select(g => new { VehicleId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.VehicleId, x => x.Count);

            _logger.LogInformation("Current total readings: {Count}", currentTotalReadings);

            // Calculate new totals
            var newReadingsTotal = vehicles.Count * countPerVehicle;
            var projectedTotal = currentTotalReadings + newReadingsTotal;

            // Check if threshold would be exceeded
            var wouldExceedTotalThreshold = projectedTotal > MAX_TOTAL_READINGS;
            var wouldExceedPerVehicleThreshold = readingsPerVehicle.Values.Any(count => 
                count + countPerVehicle > MAX_READINGS_PER_VEHICLE);

            // If threshold would be exceeded and no admin permission
            if ((wouldExceedTotalThreshold || wouldExceedPerVehicleThreshold) && !bypassThreshold)
            {
                _logger.LogWarning("Threshold would be exceeded - Total: {Projected}/{Max}, NeedsBypass: true", 
                    projectedTotal, MAX_TOTAL_READINGS);

                return BadRequest(new
                {
                    success = false,
                    message = "Threshold limit reached. Admin permission required to continue.",
                    currentTotalReadings,
                    maxTotalReadings = MAX_TOTAL_READINGS,
                    maxReadingsPerVehicle = MAX_READINGS_PER_VEHICLE,
                    projectedTotal,
                    wouldExceedTotalThreshold,
                    wouldExceedPerVehicleThreshold,
                    requiresAdminPermission = true
                });
            }

            // If bypass requested, verify admin permission
            if (bypassThreshold)
            {
                if (string.IsNullOrEmpty(adminUsername))
                {
                    _logger.LogWarning("Bypass requested but no admin username provided");
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Admin username required to bypass threshold."
                    });
                }

                var admin = await _context.Admins
                    .FirstOrDefaultAsync(a => a.Username == adminUsername);

                if (admin == null)
                {
                    _logger.LogWarning("Admin user '{Username}' not found", adminUsername);
                    return Unauthorized(new
                    {
                        success = false,
                        message = "Admin user not found or invalid permissions."
                    });
                }

                _logger.LogInformation("Admin {AdminUsername} bypassed threshold limits", adminUsername);
            }

            // Generate readings
            var random = new Random();
            var readings = new List<VehicleReading>();

            foreach (var vehicle in vehicles)
            {
                var currentCount = readingsPerVehicle.GetValueOrDefault(vehicle.Id, 0);

                // Limit readings per vehicle even with admin bypass
                var allowedCount = bypassThreshold 
                    ? countPerVehicle 
                    : Math.Min(countPerVehicle, MAX_READINGS_PER_VEHICLE - currentCount);

                if (allowedCount <= 0)
                {
                    _logger.LogWarning("Vehicle {VehicleId} already at max readings", vehicle.Id);
                    continue;
                }

                // Get last distance for this vehicle
                var lastReading = await _context.VehicleReadings
                    .Where(r => r.VehicleId == vehicle.Id)
                    .OrderByDescending(r => r.Timestamp)
                    .FirstOrDefaultAsync();

                double cumulativeDistance = lastReading?.Distance ?? 0;

                for (int i = 0; i < allowedCount; i++)
                {
                    var timestamp = DateTime.UtcNow.AddMinutes(-allowedCount + i);
                    var speed = random.Next(40, 140);

                    // Calculate distance increment
                    var distanceIncrement = (speed / 60.0) * 1000; // meters per minute
                    cumulativeDistance += distanceIncrement;

                    readings.Add(new VehicleReading
                    {
                        VehicleId = vehicle.Id,
                        Speed = speed,
                        EngineTemp = random.Next(70, 110),
                        FuelLevel = random.Next(20, 100),
                        RPM = CalculateRPM(speed, random),
                        Distance = Math.Round(cumulativeDistance, 2),
                        Latitude = 37.7749 + (random.NextDouble() - 0.5) * 0.1,
                        Longitude = -122.4194 + (random.NextDouble() - 0.5) * 0.1,
                        Timestamp = timestamp
                    });
                }
            }

            if (readings.Count == 0)
            {
                _logger.LogWarning("No readings generated - all vehicles at capacity");
                return BadRequest(new
                {
                    success = false,
                    message = "No readings could be generated. All vehicles may be at maximum capacity.",
                    currentTotalReadings,
                    maxTotalReadings = MAX_TOTAL_READINGS
                });
            }

            _logger.LogInformation("Generated {Count} readings, adding to database...", readings.Count);

            _context.VehicleReadings.AddRange(readings);
            var saveResult = await _context.SaveChangesAsync();

            _logger.LogInformation("SaveChanges completed - {SavedCount} entities saved", saveResult);

            var finalTotal = await _context.VehicleReadings.CountAsync();

            _logger.LogInformation("Final total readings in database: {Total}", finalTotal);

            return Ok(new
            {
                success = true,
                message = $"Generated {readings.Count} new readings",
                vehicleCount = vehicles.Count,
                readingsPerVehicle = countPerVehicle,
                totalReadings = readings.Count,
                currentTotalReadings = finalTotal,
                maxTotalReadings = MAX_TOTAL_READINGS,
                adminBypass = bypassThreshold,
                adminUsername = bypassThreshold ? adminUsername : null
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating readings");
            return StatusCode(500, new { message = "Error generating readings", error = ex.Message });
        }
    }

    /// <summary>
    /// Get threshold limits and current status
    /// </summary>
    [HttpGet("threshold-status")]
    public async Task<ActionResult> GetThresholdStatus()
    {
        try
        {
            var totalReadings = await _context.VehicleReadings.CountAsync();
            var totalVehicles = await _context.Vehicles.CountAsync();

            var readingsPerVehicle = await _context.VehicleReadings
                .GroupBy(r => r.VehicleId)
                .Select(g => new { 
                    VehicleId = g.Key, 
                    Count = g.Count(),
                    AtLimit = g.Count() >= MAX_READINGS_PER_VEHICLE
                })
                .ToListAsync();

            var vehiclesAtLimit = readingsPerVehicle.Count(v => v.AtLimit);
            var avgReadingsPerVehicle = totalVehicles > 0 
                ? (double)totalReadings / totalVehicles 
                : 0;

            var canGenerateMore = totalReadings < MAX_TOTAL_READINGS 
                && vehiclesAtLimit < totalVehicles;

            return Ok(new
            {
                currentTotalReadings = totalReadings,
                maxTotalReadings = MAX_TOTAL_READINGS,
                percentageUsed = totalReadings * 100.0 / MAX_TOTAL_READINGS,
                maxReadingsPerVehicle = MAX_READINGS_PER_VEHICLE,
                totalVehicles,
                vehiclesAtLimit,
                avgReadingsPerVehicle = Math.Round(avgReadingsPerVehicle, 2),
                canGenerateMore,
                remainingCapacity = Math.Max(0, MAX_TOTAL_READINGS - totalReadings),
                thresholdReached = totalReadings >= MAX_TOTAL_READINGS,
                requiresAdminPermission = !canGenerateMore
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting threshold status");
            return StatusCode(500, new { message = "Error getting threshold status", error = ex.Message });
        }
    }

    /// <summary>
    /// Delete all vehicle readings (Admin only)
    /// </summary>
    [HttpDelete("clear-readings")]
    public async Task<ActionResult> ClearReadings()
    {
        try
        {
            var count = await _context.VehicleReadings.CountAsync();

            _logger.LogWarning("Clearing all {Count} vehicle readings", count);

            _context.VehicleReadings.RemoveRange(_context.VehicleReadings);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Successfully cleared all vehicle readings");

            return Ok(new
            {
                success = true,
                message = $"Successfully deleted {count} vehicle readings",
                deletedCount = count
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error clearing readings");
            return StatusCode(500, new { message = "Error clearing readings", error = ex.Message });
        }
    }

    /// <summary>
    /// Helper method to calculate realistic RPM based on speed
    /// </summary>
    private static int CalculateRPM(double speed, Random random)
    {
        // RPM correlates with speed
        int baseRPM = (int)(speed * 35 + random.Next(-200, 200));
        return Math.Max(800, Math.Min(baseRPM, 7000));
    }
}
