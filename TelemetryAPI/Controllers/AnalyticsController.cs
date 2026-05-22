using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AnalyticsController(AppDbContext context) : ControllerBase
{
    /// <summary>
    /// Get top 5 vehicles by peak speed today
    /// </summary>
    [HttpGet("top-speed-today")]
    public async Task<ActionResult<IEnumerable<object>>> GetTopSpeedToday()
    {
        var today = DateTime.Today;
        var tomorrow = today.AddDays(1);

        var topVehicles = await context.VehicleReadings
            .Where(r => r.Timestamp >= today && r.Timestamp < tomorrow && r.Speed.HasValue)
            .GroupBy(r => r.VehicleId)
            .Select(g => new
            {
                VehicleId = g.Key,
                PeakSpeed = g.Max(r => r.Speed),
                Vehicle = context.Vehicles.FirstOrDefault(v => v.Id == g.Key)
            })
            .OrderByDescending(x => x.PeakSpeed)
            .Take(5)
            .ToListAsync();

        return Ok(topVehicles.Select(v => new
        {
            v.VehicleId,
            VehicleName = v.Vehicle?.Name ?? "Unknown",
            VehicleModel = v.Vehicle?.Model ?? "N/A",
            v.PeakSpeed
        }));
    }

    /// <summary>
    /// Get average engine temperature per hour for today
    /// </summary>
    [HttpGet("avg-temp-per-hour")]
    public async Task<ActionResult<IEnumerable<object>>> GetAvgTempPerHour()
    {
        var today = DateTime.Today;
        var tomorrow = today.AddDays(1);

        var hourlyTemps = await context.VehicleReadings
            .Where(r => r.Timestamp >= today && r.Timestamp < tomorrow && r.EngineTemp.HasValue)
            .GroupBy(r => r.Timestamp.Hour)
            .Select(g => new
            {
                Hour = g.Key,
                AverageTemp = g.Average(r => r.EngineTemp)
            })
            .OrderBy(x => x.Hour)
            .ToListAsync();

        return Ok(hourlyTemps);
    }

    /// <summary>
    /// Get vehicle journey data (coordinates over time) for a specific vehicle
    /// </summary>
    [HttpGet("vehicle-journey/{vehicleId}")]
    public async Task<ActionResult<IEnumerable<object>>> GetVehicleJourney(
        int vehicleId,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.Today;
        var end = endDate ?? DateTime.Now;

        var journey = await context.VehicleReadings
            .Where(r => r.VehicleId == vehicleId &&
                       r.Timestamp >= start &&
                       r.Timestamp <= end &&
                       r.Latitude.HasValue &&
                       r.Longitude.HasValue)
            .OrderBy(r => r.Timestamp)
            .Select(r => new
            {
                r.Timestamp,
                r.Latitude,
                r.Longitude,
                r.Speed,
                r.EngineTemp,
                r.FuelLevel,
                r.RPM
            })
            .ToListAsync();

        return Ok(journey);
    }

    /// <summary>
    /// Get vehicles with high speed and high temperature (for journey visualization)
    /// </summary>
    [HttpGet("high-performance-vehicles")]
    public async Task<ActionResult<IEnumerable<object>>> GetHighPerformanceVehicles(
        [FromQuery] int count = 3,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.Today;
        var end = endDate ?? DateTime.Now;

        var vehicleMetrics = await context.VehicleReadings
            .Where(r => r.Timestamp >= start &&
                       r.Timestamp <= end &&
                       r.Speed.HasValue &&
                       r.EngineTemp.HasValue &&
                       r.Latitude.HasValue &&
                       r.Longitude.HasValue)
            .GroupBy(r => r.VehicleId)
            .Select(g => new
            {
                VehicleId = g.Key,
                AvgSpeed = g.Average(r => r.Speed),
                MaxSpeed = g.Max(r => r.Speed),
                AvgTemp = g.Average(r => r.EngineTemp),
                MaxTemp = g.Max(r => r.EngineTemp),
                ReadingCount = g.Count(),
                Vehicle = context.Vehicles.FirstOrDefault(v => v.Id == g.Key),
                // Calculate performance score (combination of speed and temperature)
                PerformanceScore = (g.Average(r => r.Speed) ?? 0) * 0.6 + (g.Average(r => r.EngineTemp) ?? 0) * 0.4
            })
            .Where(x => x.ReadingCount > 5) // Ensure enough data points
            .OrderByDescending(x => x.PerformanceScore)
            .Take(count)
            .ToListAsync();

        return Ok(vehicleMetrics.Select(v => new
        {
            v.VehicleId,
            VehicleName = v.Vehicle?.Name ?? "Unknown",
            VehicleModel = v.Vehicle?.Model ?? "N/A",
            VehicleType = v.Vehicle?.Type ?? "Unknown",
            v.AvgSpeed,
            v.MaxSpeed,
            v.AvgTemp,
            v.MaxTemp,
            v.PerformanceScore,
            v.ReadingCount
        }));
    }

    /// <summary>
    /// Get console replay data for multiple vehicles (for replay visualization)
    /// </summary>
    [HttpGet("console-replay")]
    public async Task<ActionResult<object>> GetConsoleReplay(
        [FromQuery] int[] vehicleIds,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        if (vehicleIds == null || vehicleIds.Length == 0)
        {
            return BadRequest("Vehicle IDs are required");
        }

        var start = startDate ?? DateTime.Today;
        var end = endDate ?? DateTime.Now;

        var replayData = new Dictionary<int, object>();

        foreach (var vehicleId in vehicleIds)
        {
            var vehicle = await context.Vehicles.FindAsync(vehicleId);
            var readings = await context.VehicleReadings
                .Where(r => r.VehicleId == vehicleId &&
                           r.Timestamp >= start &&
                           r.Timestamp <= end)
                .OrderBy(r => r.Timestamp)
                .Select(r => new
                {
                    r.Timestamp,
                    r.Speed,
                    r.EngineTemp,
                    r.Latitude,
                    r.Longitude,
                    r.FuelLevel,
                    r.RPM,
                    r.Distance
                })
                .ToListAsync();

            replayData[vehicleId] = new
            {
                VehicleId = vehicleId,
                VehicleName = vehicle?.Name ?? "Unknown",
                VehicleModel = vehicle?.Model ?? "N/A",
                VehicleType = vehicle?.Type ?? "Unknown",
                Readings = readings
            };
        }

        return Ok(replayData);
    }

    /// <summary>
    /// Get summary statistics for dashboard
    /// </summary>
    [HttpGet("dashboard-summary")]
    public async Task<ActionResult<object>> GetDashboardSummary(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.Today;
        var end = endDate ?? DateTime.Now;

        var summary = await context.VehicleReadings
            .Where(r => r.Timestamp >= start && r.Timestamp <= end)
            .GroupBy(r => 1)
            .Select(g => new
            {
                TotalReadings = g.Count(),
                AvgSpeed = g.Average(r => r.Speed),
                MaxSpeed = g.Max(r => r.Speed),
                AvgTemp = g.Average(r => r.EngineTemp),
                MaxTemp = g.Max(r => r.EngineTemp),
                AvgFuelLevel = g.Average(r => r.FuelLevel),
                TotalDistance = g.Sum(r => r.Distance)
            })
            .FirstOrDefaultAsync();

        var vehicleCount = await context.Vehicles.CountAsync();
        var activeVehicles = await context.VehicleReadings
            .Where(r => r.Timestamp >= DateTime.Now.AddHours(-1))
            .Select(r => r.VehicleId)
            .Distinct()
            .CountAsync();

        return Ok(new
        {
            VehicleCount = vehicleCount,
            ActiveVehicles = activeVehicles,
            Summary = summary != null ? new
            {
                TotalReadings = summary.TotalReadings,
                AvgSpeed = summary.AvgSpeed ?? 0.0,
                MaxSpeed = summary.MaxSpeed ?? 0.0,
                AvgTemp = summary.AvgTemp ?? 0.0,
                MaxTemp = summary.MaxTemp ?? 0.0,
                AvgFuelLevel = summary.AvgFuelLevel ?? 0.0,
                TotalDistance = summary.TotalDistance ?? 0.0
            } : new
            {
                TotalReadings = 0,
                AvgSpeed = 0.0,
                MaxSpeed = 0.0,
                AvgTemp = 0.0,
                MaxTemp = 0.0,
                AvgFuelLevel = 0.0,
                TotalDistance = 0.0
            }
        });
    }
}
