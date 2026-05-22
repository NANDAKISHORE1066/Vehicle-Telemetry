using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using System.IO;
using TelemetryAPI.Data;
using TelemetryAPI.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Ignore circular references
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        // Optional: make property names camelCase
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddEndpointsApiExplorer();

// Configure Swagger
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Telemetry API",
        Version = "v1",
        Description = "Vehicle Telemetry API with Simple Database Authentication\n\n" +
                      "**Roles:**\n" +
                      "- **Admin**: Full access (Create, Read, Update, Delete)\n" +
                      "- **User**: Read-only access (View data only)\n\n" +
                      "**Getting Started:**\n" +
                      "1. Use POST /api/auth/register to create users (stored in SQL Server)\n" +
                      "2. Use POST /api/auth/login to validate credentials\n" +
                      "3. Remember the UserId returned from login\n" +
                      "4. Pass UserId as parameter to access protected endpoints"
    });
});

// Add DbContext
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add Authentication Service
builder.Services.AddScoped<AuthService>();

// Add Vehicle Generator Service
builder.Services.AddScoped<VehicleGeneratorService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "Telemetry API v1");
        options.DocumentTitle = "Telemetry API - Simple Auth";
        options.DefaultModelsExpandDepth(2);
        options.DefaultModelExpandDepth(2);
        options.DocExpansion(Swashbuckle.AspNetCore.SwaggerUI.DocExpansion.List);
        options.DisplayRequestDuration();
    });
}

// Enable CORS
app.UseCors("AllowFrontend");

// Enable serving static files from wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Fallback to index.html for client-side routing (Angular/React/Vue)
app.MapFallbackToFile("index.html");

// Apply migrations and seed data automatically on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();

    // Seed sample data
    await TelemetryAPI.Seeding.DatabaseSeeder.SeedData(db);
}

// Run the application with better error handling for port conflicts
try
{
    app.Run();
}
catch (IOException ex) when (ex.InnerException is Microsoft.AspNetCore.Connections.AddressInUseException)
{
    Console.WriteLine("\n╔════════════════════════════════════════════════════════════════════════════════╗");
    Console.WriteLine("║                         PORT ALREADY IN USE ERROR                              ║");
    Console.WriteLine("╚════════════════════════════════════════════════════════════════════════════════╝");
    Console.WriteLine($"\nThe application failed to start because the configured port is already in use.");
    Console.WriteLine($"Error: {ex.Message}");
    Console.WriteLine($"\nTo resolve this issue, try one of the following:");
    Console.WriteLine($"  1. Stop any other instances of TelemetryAPI that may be running");
    Console.WriteLine($"  2. Check Task Manager for 'TelemetryAPI.exe' processes and end them");
    Console.WriteLine($"  3. Run this command to find the process using the port:");
    Console.WriteLine($"     netstat -ano | findstr :7217");
    Console.WriteLine($"  4. Kill the process with: taskkill /PID <ProcessID> /F");
    Console.WriteLine($"  5. Change the port in Properties/launchSettings.json");
    Console.WriteLine($"\nPress any key to exit...");
    Console.ReadKey();
    Environment.Exit(1);
}
