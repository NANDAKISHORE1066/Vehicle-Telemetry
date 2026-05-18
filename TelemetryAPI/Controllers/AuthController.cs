using Microsoft.AspNetCore.Mvc;
using TelemetryAPI.Models.DTOs;
using TelemetryAPI.Services;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController(AuthService authService, ILogger<AuthController> logger) : ControllerBase
{
    /// <summary>
    /// Register a new user or admin (stored in SQL Server in separate tables)
    /// </summary>
    [HttpPost("register")]
    public async Task<ActionResult> Register([FromBody] RegisterRequest request)
    {
        try
        {
            logger.LogInformation("Registration attempt for username: {Username}, role: {Role}", 
                request.Username, request.Role);

            // Validate role
            if (request.Role != "Admin" && request.Role != "User")
            {
                return BadRequest(new { message = "Role must be either 'Admin' or 'User'" });
            }

            // Additional validation
            if (request.Role == "User" && string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new { message = "Email is required for User registration" });
            }

            if (request.Role == "Admin" && string.IsNullOrWhiteSpace(request.Department))
            {
                return BadRequest(new { message = "Department is required for Admin registration" });
            }

            var result = await authService.Register(request);

            if (result == null)
            {
                logger.LogWarning("Registration failed: Username already exists - {Username}", request.Username);
                return BadRequest(new { message = "Username already exists" });
            }

            // Cast to BaseUser to access common properties
            var baseUser = result as TelemetryAPI.Models.BaseUser;

            if (result is TelemetryAPI.Models.Admin admin)
            {
                logger.LogInformation("Admin registered successfully: {Username} (ID: {Id})", admin.Username, admin.Id);
                return Ok(new
                {
                    message = "Admin registered successfully and saved to database",
                    userId = admin.Id,
                    username = admin.Username,
                    role = "Admin",
                    department = admin.Department,
                    permissions = admin.Permissions,
                    createdAt = admin.CreatedAt
                });
            }
            else if (result is TelemetryAPI.Models.User user)
            {
                logger.LogInformation("User registered successfully: {Username} (ID: {Id})", user.Username, user.Id);
                return Ok(new
                {
                    message = "User registered successfully and saved to database",
                    userId = user.Id,
                    username = user.Username,
                    role = "User",
                    email = user.Email,
                    isActive = user.IsActive,
                    createdAt = user.CreatedAt
                });
            }

            return StatusCode(500, new { message = "Registration failed" });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error during registration for username: {Username}", request.Username);
            return StatusCode(500, new { message = "An error occurred during registration", error = ex.Message });
        }
    }

    /// <summary>
    /// Login - validates credentials from SQL Server Users table
    /// </summary>
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        try
        {
            logger.LogInformation("Login attempt for username: {Username}", request.Username);

            var response = await authService.Login(request);

            if (response == null)
            {
                logger.LogWarning("Login failed: Invalid credentials for username: {Username}", request.Username);
                return Unauthorized(new { message = "Invalid username or password" });
            }

            logger.LogInformation("Login successful for username: {Username}, role: {Role}", 
                request.Username, response.Role);

            return Ok(new
            {
                message = "Login successful",
                userId = response.UserId,
                username = response.Username,
                role = response.Role,
                note = "Remember this UserId - you'll need it to access data based on your role"
            });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error during login for username: {Username}", request.Username);
            return StatusCode(500, new { message = "An error occurred during login", error = ex.Message });
        }
    }

    /// <summary>
    /// Get user or admin details from database
    /// </summary>
    [HttpGet("user/{userId}")]
    public async Task<ActionResult> GetUser(int userId)
    {
        var user = await authService.GetUserById(userId);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        if (user is TelemetryAPI.Models.Admin admin)
        {
            return Ok(new
            {
                userId = admin.Id,
                username = admin.Username,
                role = "Admin",
                department = admin.Department,
                permissions = admin.Permissions,
                createdAt = admin.CreatedAt
            });
        }
        else if (user is TelemetryAPI.Models.User regularUser)
        {
            return Ok(new
            {
                userId = regularUser.Id,
                username = regularUser.Username,
                role = "User",
                email = regularUser.Email,
                isActive = regularUser.IsActive,
                createdAt = regularUser.CreatedAt
            });
        }

        return StatusCode(500, new { message = "Unable to determine user type" });
    }
}
