using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using TelemetryAPI.Data;
using TelemetryAPI.Models;
using TelemetryAPI.Models.DTOs;

namespace TelemetryAPI.Services;

public class AuthService(AppDbContext context)
{
    public async Task<LoginResponse?> Login(LoginRequest request)
    {
        // Check in Users table
        var user = await context.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user != null && VerifyPassword(request.Password, user.PasswordHash))
        {
            return new LoginResponse
            {
                UserId = user.Id,
                Username = user.Username,
                Role = "User",
                Message = "Login successful"
            };
        }

        // Check in Admins table
        var admin = await context.Admins
            .FirstOrDefaultAsync(a => a.Username == request.Username);

        if (admin != null && VerifyPassword(request.Password, admin.PasswordHash))
        {
            return new LoginResponse
            {
                UserId = admin.Id,
                Username = admin.Username,
                Role = "Admin",
                Message = "Login successful"
            };
        }

        return null;
    }

    public async Task<object?> Register(RegisterRequest request)
    {
        // Check if username exists in either table
        if (await context.Users.AnyAsync(u => u.Username == request.Username) ||
            await context.Admins.AnyAsync(a => a.Username == request.Username))
        {
            return null;
        }

        if (request.Role == "Admin")
        {
            var admin = new Admin
            {
                Username = request.Username,
                PasswordHash = HashPassword(request.Password),
                Department = request.Department ?? "General",
                CreatedAt = DateTime.UtcNow
            };

            context.Admins.Add(admin);
            await context.SaveChangesAsync();
            return admin;
        }
        else
        {
            var user = new User
            {
                Username = request.Username,
                PasswordHash = HashPassword(request.Password),
                Email = request.Email ?? string.Empty,
                CreatedAt = DateTime.UtcNow
            };

            context.Users.Add(user);
            await context.SaveChangesAsync();
            return user;
        }
    }

    public async Task<BaseUser?> GetUserById(int userId)
    {
        var user = await context.Users.FindAsync(userId);
        if (user != null) return user;

        var admin = await context.Admins.FindAsync(userId);
        return admin;
    }

    public async Task<bool> IsUserAdmin(int userId)
    {
        return await context.Admins.AnyAsync(a => a.Id == userId);
    }

    public async Task<bool> IsEmailExists(string email)
    {
        return await context.Users.AnyAsync(u => u.Email == email);
    }

    private static string HashPassword(string password)
    {
        var hashedBytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }

    private static bool VerifyPassword(string password, string hash)
    {
        var hashOfInput = HashPassword(password);
        return hashOfInput == hash;
    }
}
