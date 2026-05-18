using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class VehiclesController(AppDbContext context) : ControllerBase
{
    /// <summary>
    /// Get all vehicles with optional pagination (Admin and User can view)
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<object>> GetVehicles(
        [FromQuery] int page = 1, 
        [FromQuery] int pageSize = 10,
        [FromQuery] bool paginate = false)
    {
        if (!paginate)
        {
            // Return all vehicles (backward compatibility) - no navigation properties to avoid cycles
            var allVehicles = await context.Vehicles
                .AsNoTracking()
                .OrderByDescending(v => v.CreatedAt)
                .ToListAsync();
            return Ok(allVehicles);
        }

        // Paginated response
        var totalCount = await context.Vehicles.CountAsync();
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        var vehicles = await context.Vehicles
            .AsNoTracking()
            .OrderByDescending(v => v.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new
        {
            vehicles,
            pagination = new
            {
                currentPage = page,
                pageSize,
                totalCount,
                totalPages,
                hasNextPage = page < totalPages,
                hasPreviousPage = page > 1
            }
        });
    }

    /// <summary>
    /// Get vehicle by ID (Admin and User can view)
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<Vehicle>> GetVehicle(int id)
    {
        var vehicle = await context.Vehicles
            .AsNoTracking()
            .FirstOrDefaultAsync(v => v.Id == id);

        if (vehicle == null)
        {
            return NotFound();
        }

        return vehicle;
    }

    /// <summary>
    /// Create a new vehicle (Admin only)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<Vehicle>> CreateVehicle(Vehicle vehicle)
    {
        vehicle.Id = 0; // Ensure Id is 0 for identity column
        context.Vehicles.Add(vehicle);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetVehicle), new { id = vehicle.Id }, vehicle);
    }

    /// <summary>
    /// Update a vehicle (Admin only)
    /// </summary>
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateVehicle(int id, Vehicle vehicle)
    {
        if (id != vehicle.Id)
        {
            return BadRequest();
        }

        context.Entry(vehicle).State = EntityState.Modified;

        try
        {
            await context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!VehicleExists(id))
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
    /// Delete a vehicle (Admin only)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteVehicle(int id)
    {
        var vehicle = await context.Vehicles.FindAsync(id);
        if (vehicle == null)
        {
            return NotFound();
        }

        context.Vehicles.Remove(vehicle);
        await context.SaveChangesAsync();

        return NoContent();
    }

    private bool VehicleExists(int id)
    {
        return context.Vehicles.Any(e => e.Id == id);
    }
}
