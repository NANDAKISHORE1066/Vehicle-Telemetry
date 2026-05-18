using Microsoft.AspNetCore.Mvc;
using TelemetryAPI.Services;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class VehicleGeneratorController : ControllerBase
{
    private readonly VehicleGeneratorService _generatorService;
    private readonly ILogger<VehicleGeneratorController> _logger;

    public VehicleGeneratorController(
        VehicleGeneratorService generatorService, 
        ILogger<VehicleGeneratorController> logger)
    {
        _generatorService = generatorService;
        _logger = logger;
    }

    /// <summary>
    /// Generate random vehicles (5-10 at a time). Max limit: 50 vehicles total.
    /// </summary>
    [HttpPost("generate")]
    public async Task<ActionResult> GenerateVehicles([FromQuery] int count = 5)
    {
        if (count < 1 || count > 10)
        {
            return BadRequest(new { message = "Count must be between 1 and 10" });
        }

        try
        {
            var (success, message, currentCount) = await _generatorService.GenerateVehiclesAsync(count);

            _logger.LogInformation("Vehicle generation: {Message}", message);

            return Ok(new
            {
                success,
                message,
                currentCount,
                maxCount = 50,
                canGenerateMore = currentCount < 50
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error generating vehicles");
            return StatusCode(500, new { message = "Error generating vehicles", error = ex.Message });
        }
    }

    /// <summary>
    /// Get current vehicle count and whether more can be generated
    /// </summary>
    [HttpGet("status")]
    public async Task<ActionResult> GetGenerationStatus()
    {
        try
        {
            var currentCount = await _generatorService.GetCurrentVehicleCountAsync();
            var canGenerateMore = await _generatorService.CanGenerateMoreVehiclesAsync();

            return Ok(new
            {
                currentCount,
                maxCount = 50,
                canGenerateMore,
                remainingSlots = Math.Max(0, 50 - currentCount)
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting generation status");
            return StatusCode(500, new { message = "Error getting status", error = ex.Message });
        }
    }
}
