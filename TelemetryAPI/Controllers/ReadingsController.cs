using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ReadingsController(AppDbContext context) : ControllerBase
{
    /// <summary>
    /// Get all readings - Users see only their vehicles' readings
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<VehicleReading>>> GetReadings(
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        IQueryable<VehicleReading> query = context.VehicleReadings.AsNoTracking();

        if (role == "User" && userId.HasValue)
        {
            // Get user's vehicle IDs
            var userVehicleIds = await context.Vehicles
                .Where(v => v.UserId == userId.Value)
                .Select(v => v.Id)
                .ToListAsync();

            // Filter readings to only user's vehicles
            query = query.Where(r => userVehicleIds.Contains(r.VehicleId));
        }

        return await query.ToListAsync();
    }

    /// <summary>
    /// Get reading by ID (Admin and User can view)
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<VehicleReading>> GetReading(int id)
    {
        var reading = await context.VehicleReadings
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id);

        if (reading == null)
        {
            return NotFound();
        }

        return reading;
    }

    /// <summary>
    /// Get readings by vehicle ID - Users can only access their own vehicles' readings
    /// </summary>
    [HttpGet("vehicle/{vehicleId}")]
    public async Task<ActionResult<IEnumerable<VehicleReading>>> GetReadingsByVehicle(
        int vehicleId,
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        // Check vehicle ownership for users
        if (role == "User" && userId.HasValue)
        {
            var vehicle = await context.Vehicles.FindAsync(vehicleId);
            if (vehicle == null || vehicle.UserId != userId.Value)
            {
                return Forbid();
            }
        }

        return await context.VehicleReadings
            .Where(r => r.VehicleId == vehicleId)
            .AsNoTracking()
            .ToListAsync();
    }

    /// <summary>
    /// Create a new reading (Admin only)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<VehicleReading>> CreateReading(VehicleReading reading)
    {
        // Validate that vehicle exists
        var vehicleExists = await context.Vehicles.AnyAsync(v => v.Id == reading.VehicleId);
        if (!vehicleExists)
        {
            return BadRequest("Vehicle does not exist");
        }

        reading.Id = 0; // Ensure Id is 0 for identity column
        context.VehicleReadings.Add(reading);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetReading), new { id = reading.Id }, reading);
    }

    /// <summary>
    /// Update a reading (Admin only)
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateReading(int id, VehicleReading reading)
    {
        if (id != reading.Id)
        {
            return BadRequest();
        }

        // Validate that vehicle exists
        var vehicleExists = await context.Vehicles.AnyAsync(v => v.Id == reading.VehicleId);
        if (!vehicleExists)
        {
            return BadRequest("Vehicle does not exist");
        }

        context.Entry(reading).State = EntityState.Modified;

        try
        {
            await context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!ReadingExists(id))
            {
                return NotFound();
            }
            else
            {
                throw;
            }
        }

        return NoContent();
    }

    /// <summary>
    /// Delete a reading (Admin only)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteReading(int id)
    {
        var reading = await context.VehicleReadings.FindAsync(id);
        if (reading == null)
        {
            return NotFound();
        }

        context.VehicleReadings.Remove(reading);
        await context.SaveChangesAsync();

        return NoContent();
    }

    private bool ReadingExists(int id)
    {
        return context.VehicleReadings.Any(e => e.Id == id);
    }
}
