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
        vehicle.Id = 0; 

        if (role == "User" && userId.HasValue)
        {
            
            var userVehicleCount = await context.Vehicles
                .CountAsync(v => v.UserId == userId.Value);

            if (userVehicleCount >= 3)
            {
                return BadRequest(new { message = "You can only register up to 3 vehicles." });
            }

            
            vehicle.UserId = userId.Value;
            vehicle.IsApproved = false;
        }
        else if (role == "Admin")
        {
            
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


    [HttpGet("pending")]
    public async Task<ActionResult<IEnumerable<Vehicle>>> GetPendingVehicles(
        [FromQuery] string? role = null)
    {
        
        if (role != "Admin")
        {
            return Forbid();
        }

        var pendingVehicles = await context.Vehicles
            .AsNoTracking()
            .Where(v => !v.IsApproved && v.UserId != null) 
            .Include(v => v.Owner) 
            .OrderByDescending(v => v.CreatedAt)
            .ToListAsync();

        return Ok(pendingVehicles);
    }

    
    [HttpPut("{id}/approve")]
    public async Task<IActionResult> ApproveVehicle(
        int id,
        [FromQuery] string? role = null)
    {
   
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
