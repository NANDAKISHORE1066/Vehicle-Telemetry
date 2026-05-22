using Microsoft.AspNetCore.Mvc;
using TelemetryAPI.Models.DTOs;
using TelemetryAPI.Services;

namespace TelemetryAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController(AuthService authService, ILogger<AuthController> logger) : ControllerBase
{
    
    [HttpPost("register")]
    public async Task<ActionResult> Register([FromBody] RegisterRequest request)
    {
        try
        {
            logger.LogInformation("Registration attempt for username: {Username}, role: {Role}", 
                request.Username, request.Role);

            // Validate Role
            if (request.Role != "Admin" && request.Role != "User")
            {
                return BadRequest(new { message = "Role must be either 'Admin' or 'User'" });
            }

            // Validate Password
            var passwordValidation = ValidatePassword(request.Password);
            if (!passwordValidation.IsValid)
            {
                return BadRequest(new { message = passwordValidation.ErrorMessage });
            }

            // Validate Email for User role
            if (request.Role == "User")
            {
                if (string.IsNullOrWhiteSpace(request.Email))
                {
                    return BadRequest(new { message = "Email is required for User registration" });
                }

                var emailValidation = ValidateEmail(request.Email);
                if (!emailValidation.IsValid)
                {
                    return BadRequest(new { message = emailValidation.ErrorMessage });
                }

                // Check if email already exists
                var emailExists = await authService.IsEmailExists(request.Email);
                if (emailExists)
                {
                    return BadRequest(new { message = "Email already registered. Please use a different email." });
                }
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

    // Email Validation Helper
    private (bool IsValid, string ErrorMessage) ValidateEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
        {
            return (false, "Email is required");
        }

        // Check for @ symbol
        if (!email.Contains('@'))
        {
            return (false, "Email must contain '@' symbol");
        }

        // Check for valid extensions
        var validExtensions = new[] { ".com", ".in", ".org", ".net", ".edu", ".gov" };
        var hasValidExtension = validExtensions.Any(ext => email.EndsWith(ext, StringComparison.OrdinalIgnoreCase));

        if (!hasValidExtension)
        {
            return (false, "Email must end with a valid extension (.com, .in, .org, .net, .edu, .gov)");
        }

        // Basic format check
        var emailParts = email.Split('@');
        if (emailParts.Length != 2 || string.IsNullOrWhiteSpace(emailParts[0]) || string.IsNullOrWhiteSpace(emailParts[1]))
        {
            return (false, "Email format is invalid");
        }

        // Check domain has a dot
        if (!emailParts[1].Contains('.'))
        {
            return (false, "Email domain must contain a '.'");
        }

        return (true, string.Empty);
    }

    // Password Validation Helper
    private (bool IsValid, string ErrorMessage) ValidatePassword(string password)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            return (false, "Password is required");
        }

        if (password.Length < 8)
        {
            return (false, "Password must be at least 8 characters long");
        }

        if (!password.Any(char.IsUpper))
        {
            return (false, "Password must contain at least one uppercase letter");
        }

        if (!password.Any(char.IsLower))
        {
            return (false, "Password must contain at least one lowercase letter");
        }

        if (!password.Any(char.IsDigit))
        {
            return (false, "Password must contain at least one number");
        }

        // Check for special characters
        var specialChars = "!@#$%^&*()_+-=[]{}|;:,.<>?/~`";
        if (!password.Any(c => specialChars.Contains(c)))
        {
            return (false, "Password must contain at least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?/~`)");
        }

        return (true, string.Empty);
    }
}
