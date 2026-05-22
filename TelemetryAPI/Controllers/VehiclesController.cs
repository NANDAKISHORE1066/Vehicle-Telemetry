using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class VehiclesController(AppDbContext context) : ControllerBase
{
   
    [HttpGet]
    public async Task<ActionResult<object>> GetVehicles(
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        IQueryable<Vehicle> query = context.Vehicles.AsNoTracking();

        
        if (role == "User" && userId.HasValue)
        {
          
            query = query.Where(v => v.UserId == userId.Value);
        }
       

        var vehicles = await query
            .OrderByDescending(v => v.CreatedAt)
            .ToListAsync();

        return Ok(vehicles);
    }

    
    [HttpGet("{id}")]
    public async Task<ActionResult<Vehicle>> GetVehicle(
        int id, 
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        var vehicle = await context.Vehicles
            .AsNoTracking()
            .FirstOrDefaultAsync(v => v.Id == id);

        if (vehicle == null)
        {
            return NotFound();
        }

        // Check ownership for users
        if (role == "User" && vehicle.UserId != userId)
        {
            return Forbid();
        }

        return vehicle;
    }

   
    [HttpPost]
    public async Task<ActionResult<Vehicle>> CreateVehicle(
        Vehicle vehicle,
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        vehicle.Id = 0; // Ensure Id is 0 for identity column

        if (role == "User" && userId.HasValue)
        {
            // Check user's vehicle count limit (3 max)
            var userVehicleCount = await context.Vehicles
                .CountAsync(v => v.UserId == userId.Value);

            if (userVehicleCount >= 3)
            {
                return BadRequest(new { message = "You can only register up to 3 vehicles." });
            }

            // Set the owner and mark as pending approval
            vehicle.UserId = userId.Value;
            vehicle.IsApproved = false;
        }
        else if (role == "Admin")
        {
            // Admin vehicles have no owner (system vehicles) and are auto-approved
            vehicle.UserId = null;
            vehicle.IsApproved = true;
        }

        context.Vehicles.Add(vehicle);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetVehicle), new { id = vehicle.Id, userId, role }, vehicle);
    }

    
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateVehicle(
        int id, 
        Vehicle vehicle,
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        if (id != vehicle.Id)
        {
            return BadRequest();
        }

        var existingVehicle = await context.Vehicles.FindAsync(id);
        if (existingVehicle == null)
        {
            return NotFound();
        }

        // Check ownership for users
        if (role == "User" && existingVehicle.UserId != userId)
        {
            return Forbid();
        }

        existingVehicle.Name = vehicle.Name;
        existingVehicle.Model = vehicle.Model;
        existingVehicle.Type = vehicle.Type;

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
    /// Get pending vehicles awaiting admin approval (Admin only)
    /// </summary>
    [HttpGet("pending")]
    public async Task<ActionResult<IEnumerable<Vehicle>>> GetPendingVehicles(
        [FromQuery] string? role = null)
    {
        // Only admins can see pending vehicles
        if (role != "Admin")
        {
            return Forbid();
        }

        var pendingVehicles = await context.Vehicles
            .AsNoTracking()
            .Where(v => !v.IsApproved && v.UserId != null) // Only user-owned vehicles need approval
            .Include(v => v.Owner) // Include owner info
            .OrderByDescending(v => v.CreatedAt)
            .ToListAsync();

        return Ok(pendingVehicles);
    }

    /// <summary>
    /// Approve a vehicle (Admin only)
    /// </summary>
    [HttpPut("{id}/approve")]
    public async Task<IActionResult> ApproveVehicle(
        int id,
        [FromQuery] string? role = null)
    {
        // Only admins can approve vehicles
        if (role != "Admin")
        {
            return Forbid();
        }

        var vehicle = await context.Vehicles.FindAsync(id);
        if (vehicle == null)
        {
            return NotFound(new { message = "Vehicle not found" });
        }

        if (vehicle.IsApproved)
        {
            return BadRequest(new { message = "Vehicle is already approved" });
        }

        vehicle.IsApproved = true;
        await context.SaveChangesAsync();

        return Ok(new { message = "Vehicle approved successfully", vehicle });
    }

    /// <summary>
    /// Delete a vehicle - Users can delete their own, Admins can delete any
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteVehicle(
        int id,
        [FromQuery] int? userId = null,
        [FromQuery] string? role = null)
    {
        var vehicle = await context.Vehicles.FindAsync(id);
        if (vehicle == null)
        {
            return NotFound();
        }

        // Check ownership for users
        if (role == "User" && vehicle.UserId != userId)
        {
            return Forbid();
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
