using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
using System.IO;
using TelemetryAPI.Data;
using TelemetryAPI.Services;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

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


builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));


builder.Services.AddScoped<AuthService>();


builder.Services.AddScoped<VehicleGeneratorService>();

var app = builder.Build();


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


app.UseCors("AllowFrontend");


app.UseDefaultFiles();
app.UseStaticFiles();

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();


app.MapFallbackToFile("index.html");


using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    try
    {
        
        db.Database.Migrate();
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Migration warning: {ex.Message}");
        Console.WriteLine("Attempting to ensure database is created...");

       
        try
        {
            db.Database.EnsureCreated();
        }
        catch
        {
            Console.WriteLine("Database already exists. Continuing with existing schema...");
        }
    }

   
    await TelemetryAPI.Seeding.DatabaseSeeder.SeedData(db);
}


try
{
    app.Run();
}
catch (IOException ex) when (ex.InnerException is Microsoft.AspNetCore.Connections.AddressInUseException)
{
    Console.WriteLine($"Error: {ex.Message}");
    Console.ReadKey();
    Environment.Exit(1);
}
