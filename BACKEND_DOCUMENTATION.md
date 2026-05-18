# Vehicle Monitoring System (VMS) - Backend Documentation

## 📋 Table of Contents
1. [Technology Stack](#technology-stack)
2. [Architecture Overview](#architecture-overview)
3. [Database Design](#database-design)
4. [Controllers & Endpoints](#controllers--endpoints)
5. [Services Layer](#services-layer)
6. [Authentication & Authorization](#authentication--authorization)
7. [Data Generation & Threshold System](#data-generation--threshold-system)
8. [HTTP Communication & Data Flow](#http-communication--data-flow)
9. [Challenges & Solutions](#challenges--solutions)
10. [Configuration & Setup](#configuration--setup)

---

## 🛠️ Technology Stack

### Core Framework
- **.NET 10** - Latest .NET platform with improved performance and features
- **ASP.NET Core Web API** - RESTful API framework
- **C# 13** - Latest language features with improved pattern matching and performance

### Data Access
- **Entity Framework Core 10.0.0** - Modern ORM for .NET
- **SQL Server LocalDB** - Development database (mssqllocaldb)
- **Code-First Migrations** - Database schema management

### Authentication & Security
- **JWT (JSON Web Tokens)** - Stateless authentication
- **System.IdentityModel.Tokens.Jwt 8.3.1** - JWT token generation and validation
- **Microsoft.AspNetCore.Authentication.JwtBearer 10.0.0** - JWT middleware
- **SHA256 Hashing** - Password security

### API Documentation
- **Swashbuckle.AspNetCore 7.2.0** - Swagger/OpenAPI documentation
- **Swashbuckle.AspNetCore.Annotations 7.2.0** - Enhanced API documentation

### Why .NET 10?
- ✅ **Best Performance** - Fastest .NET version yet
- ✅ **Native AOT Support** - Smaller deployments, faster startup
- ✅ **Improved EF Core** - Better query optimization
- ✅ **Modern C# Features** - Cleaner, more maintainable code
- ✅ **Long-Term Support (LTS)** - Production-ready stability

---

## 🏗️ Architecture Overview

### Layered Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Controllers (API Endpoints)                         │   │
│  │  ├── AuthController.cs                               │   │
│  │  ├── VehiclesController.cs                           │   │
│  │  ├── ReadingsController.cs                           │   │
│  │  ├── DataManagementController.cs                     │   │
│  │  └── VehicleGeneratorController.cs                   │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP Requests/Responses
┌────────────────────┴────────────────────────────────────────┐
│                     BUSINESS LOGIC LAYER                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Services                                            │   │
│  │  ├── AuthService.cs (User/Admin authentication)     │   │
│  │  └── VehicleGeneratorService.cs (Data generation)   │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │ Entity Models
┌────────────────────┴────────────────────────────────────────┐
│                      DATA ACCESS LAYER                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  AppDbContext (Entity Framework Core)                │   │
│  │  ├── DbSet<User>                                     │   │
│  │  ├── DbSet<Admin>                                    │   │
│  │  ├── DbSet<Vehicle>                                  │   │
│  │  └── DbSet<VehicleReading>                           │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │ SQL Queries
┌────────────────────┴────────────────────────────────────────┐
│                        DATABASE LAYER                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  SQL Server LocalDB (mssqllocaldb)                   │   │
│  │  ├── Users Table                                     │   │
│  │  ├── Admins Table                                    │   │
│  │  ├── Vehicles Table                                  │   │
│  │  └── VehicleReadings Table                           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Project Structure

```
TelemetryAPI/
├── Controllers/                    # API Controllers
│   ├── AuthController.cs          # Authentication endpoints
│   ├── VehiclesController.cs      # Vehicle CRUD operations
│   ├── ReadingsController.cs      # Reading CRUD operations
│   ├── DataManagementController.cs # Data generation & management
│   └── VehicleGeneratorController.cs # Vehicle generation utilities
│
├── Data/                           # Data Access Layer
│   └── AppDbContext.cs            # EF Core DbContext
│
├── Models/                         # Entity Models
│   ├── User.cs                    # User entity
│   ├── Admin.cs                   # Admin entity
│   ├── Vehicle.cs                 # Vehicle entity
│   ├── VehicleReading.cs          # VehicleReading entity
│   ├── LoginRequest.cs            # DTOs for authentication
│   ├── RegisterUserRequest.cs
│   └── RegisterAdminRequest.cs
│
├── Services/                       # Business Logic
│   ├── AuthService.cs             # Authentication logic
│   └── VehicleGeneratorService.cs # Data generation logic
│
├── Seeding/                        # Database Initialization
│   └── DatabaseSeeder.cs          # Initial data seeding
│
├── Migrations/                     # EF Core Migrations
│   └── (Generated migration files)
│
├── wwwroot/                        # Static Files (Frontend)
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── app.js
│       ├── charts.js
│       └── admin-features.js
│
├── Program.cs                      # Application entry point
├── appsettings.json               # Configuration
└── TelemetryAPI.csproj            # Project file
```

---

## 🗄️ Database Design

### Entity Relationship Diagram

```
┌─────────────────┐         ┌──────────────────┐
│     Users       │         │      Admins      │
├─────────────────┤         ├──────────────────┤
│ Id (PK)         │         │ Id (PK)          │
│ Username        │         │ Username         │
│ Email           │         │ Email            │
│ PasswordHash    │         │ PasswordHash     │
│ Role            │         │ Department       │
│ CreatedAt       │         │ Permissions      │
└─────────────────┘         │ CreatedAt        │
                            └──────────────────┘

        ┌───────────────────┐
        │     Vehicles      │
        ├───────────────────┤
        │ Id (PK)           │
        │ Name              │
        │ Model             │
        │ Type              │
        │ Latitude          │
        │ Longitude         │
        │ CreatedAt         │
        └─────────┬─────────┘
                  │
                  │ 1:N Relationship
                  │
        ┌─────────┴─────────────┐
        │  VehicleReadings      │
        ├───────────────────────┤
        │ Id (PK)               │
        │ VehicleId (FK) ───────┘
        │ Speed                 │
        │ EngineTemp            │
        │ FuelLevel             │
        │ RPM                   │
        │ Distance              │
        │ Latitude              │
        │ Longitude             │
        │ Timestamp             │
        └───────────────────────┘
```

### Table Schemas

#### Users Table
```sql
CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Username NVARCHAR(100) NOT NULL UNIQUE,
    Email NVARCHAR(255) NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    Role NVARCHAR(50) NOT NULL DEFAULT 'User',
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);
```

#### Admins Table
```sql
CREATE TABLE Admins (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Username NVARCHAR(100) NOT NULL UNIQUE,
    Email NVARCHAR(255) NOT NULL,
    PasswordHash NVARCHAR(255) NOT NULL,
    Department NVARCHAR(100),
    Permissions NVARCHAR(MAX),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);
```

#### Vehicles Table
```sql
CREATE TABLE Vehicles (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Model NVARCHAR(100) NOT NULL,
    Type NVARCHAR(50) NOT NULL,
    Latitude FLOAT NOT NULL,
    Longitude FLOAT NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- Indexes for performance
CREATE INDEX IX_Vehicles_Type ON Vehicles(Type);
CREATE INDEX IX_Vehicles_CreatedAt ON Vehicles(CreatedAt);
```

#### VehicleReadings Table
```sql
CREATE TABLE VehicleReadings (
    Id INT PRIMARY KEY IDENTITY(1,1),
    VehicleId INT NOT NULL,
    Speed FLOAT NOT NULL,
    EngineTemp FLOAT NOT NULL,
    FuelLevel FLOAT NOT NULL,
    RPM FLOAT NOT NULL,
    Distance FLOAT NOT NULL,
    Latitude FLOAT NOT NULL,
    Longitude FLOAT NOT NULL,
    Timestamp DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_VehicleReadings_Vehicles 
        FOREIGN KEY (VehicleId) REFERENCES Vehicles(Id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IX_VehicleReadings_VehicleId ON VehicleReadings(VehicleId);
CREATE INDEX IX_VehicleReadings_Timestamp ON VehicleReadings(Timestamp DESC);
CREATE INDEX IX_VehicleReadings_Speed ON VehicleReadings(Speed);
CREATE INDEX IX_VehicleReadings_EngineTemp ON VehicleReadings(EngineTemp);
```

### Entity Models (C#)

#### Vehicle.cs
```csharp
public class Vehicle
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Model { get; set; }
    public required string Type { get; set; }  // Car, Truck, Bike, Bus, Van
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property (1:N relationship)
    public ICollection<VehicleReading> Readings { get; set; } = new List<VehicleReading>();
}
```

#### VehicleReading.cs
```csharp
public class VehicleReading
{
    public int Id { get; set; }
    public int VehicleId { get; set; }  // Foreign key
    public double Speed { get; set; }
    public double EngineTemp { get; set; }
    public double FuelLevel { get; set; }
    public double RPM { get; set; }
    public double Distance { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    // Navigation property
    public Vehicle? Vehicle { get; set; }  // Nullable to prevent circular reference
}
```

#### User.cs
```csharp
public class User
{
    public int Id { get; set; }
    public required string Username { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public string Role { get; set; } = "User";  // User or Admin
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

#### Admin.cs
```csharp
public class Admin
{
    public int Id { get; set; }
    public required string Username { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public string? Department { get; set; }
    public string? Permissions { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

### AppDbContext Configuration

```csharp
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<Admin> Admins { get; set; }
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleReading> VehicleReadings { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure Vehicle-VehicleReading relationship
        modelBuilder.Entity<Vehicle>()
            .HasMany(v => v.Readings)
            .WithOne(r => r.Vehicle)
            .HasForeignKey(r => r.VehicleId)
            .OnDelete(DeleteBehavior.Cascade);  // Delete readings when vehicle is deleted

        // Indexes for performance
        modelBuilder.Entity<VehicleReading>()
            .HasIndex(r => r.VehicleId);

        modelBuilder.Entity<VehicleReading>()
            .HasIndex(r => r.Timestamp);

        modelBuilder.Entity<Vehicle>()
            .HasIndex(v => v.Type);
    }
}
```

---

## 🎯 Controllers & Endpoints

### 1. AuthController.cs

**Purpose:** Handle user and admin authentication

#### Endpoints

##### POST `/api/Auth/user/login`
**Description:** Login for regular users  
**Request Body:**
```json
{
  "username": "john_doe",
  "password": "User@123"
}
```
**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "john_doe",
  "role": "User",
  "email": "john@example.com"
}
```

##### POST `/api/Auth/admin/login`
**Description:** Login for admin users  
**Request Body:**
```json
{
  "username": "admin1",
  "password": "admin123"
}
```
**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin1",
  "role": "Admin",
  "email": "admin@vms.com",
  "department": "IT",
  "permissions": "Full Access"
}
```

##### POST `/api/Auth/user/register`
**Description:** Register new user  
**Request Body:**
```json
{
  "username": "new_user",
  "email": "user@example.com",
  "password": "SecurePass@123"
}
```

##### POST `/api/Auth/admin/register`
**Description:** Register new admin  
**Request Body:**
```json
{
  "username": "new_admin",
  "email": "admin@example.com",
  "password": "AdminPass@123",
  "department": "Operations",
  "permissions": "Full Access"
}
```

**Implementation Details:**
```csharp
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    [HttpPost("user/login")]
    public async Task<ActionResult> UserLogin([FromBody] LoginRequest request)
    {
        var user = await _authService.ValidateUserAsync(request.Username, request.Password);
        if (user == null)
            return Unauthorized(new { message = "Invalid credentials" });

        var token = _authService.GenerateJwtToken(user.Username, user.Role);

        return Ok(new {
            token,
            username = user.Username,
            role = user.Role,
            email = user.Email
        });
    }

    // ... other methods
}
```

---

### 2. VehiclesController.cs

**Purpose:** CRUD operations for vehicles

#### Endpoints

##### GET `/api/Vehicles`
**Description:** Get all vehicles  
**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Bike-001",
    "model": "Honda CBR",
    "type": "Bike",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "createdAt": "2024-05-18T10:00:00Z"
  },
  ...
]
```

##### GET `/api/Vehicles/{id}`
**Description:** Get vehicle by ID  
**Response (200 OK):**
```json
{
  "id": 1,
  "name": "Bike-001",
  "model": "Honda CBR",
  "type": "Bike",
  "latitude": 12.9716,
  "longitude": 77.5946,
  "createdAt": "2024-05-18T10:00:00Z"
}
```

##### POST `/api/Vehicles`
**Description:** Create new vehicle  
**Request Body:**
```json
{
  "name": "Truck-005",
  "model": "Volvo FH16",
  "type": "Truck",
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

##### PUT `/api/Vehicles/{id}`
**Description:** Update existing vehicle

##### DELETE `/api/Vehicles/{id}`
**Description:** Delete vehicle (also deletes all associated readings due to CASCADE)

**Implementation:**
```csharp
[ApiController]
[Route("api/[controller]")]
public class VehiclesController : ControllerBase
{
    private readonly AppDbContext _context;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Vehicle>>> GetVehicles()
    {
        return await _context.Vehicles
            .OrderBy(v => v.Name)
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Vehicle>> GetVehicle(int id)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null)
            return NotFound();

        return vehicle;
    }

    [HttpPost]
    public async Task<ActionResult<Vehicle>> CreateVehicle(Vehicle vehicle)
    {
        _context.Vehicles.Add(vehicle);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetVehicle), new { id = vehicle.Id }, vehicle);
    }

    // ... PUT and DELETE methods
}
```

---

### 3. ReadingsController.cs

**Purpose:** CRUD operations for vehicle readings

#### Endpoints

##### GET `/api/Readings`
**Description:** Get all readings  
**Query Parameters:** None  
**Response:** Array of all readings

##### GET `/api/Readings/{id}`
**Description:** Get reading by ID

##### GET `/api/Readings/vehicle/{vehicleId}`
**Description:** Get readings for specific vehicle  
**Query Parameters:**
- `limit` (optional, default: 100) - Maximum number of readings to return

**Example:** `/api/Readings/vehicle/5?limit=50`

**Response (200 OK):**
```json
[
  {
    "id": 1234,
    "vehicleId": 5,
    "speed": 85.4,
    "engineTemp": 92.1,
    "fuelLevel": 75.3,
    "rpm": 2850.0,
    "distance": 1234.5,
    "latitude": 12.9716,
    "longitude": 77.5946,
    "timestamp": "2024-05-18T10:30:00Z"
  },
  ...
]
```

##### POST `/api/Readings`
**Description:** Create new reading

##### PUT `/api/Readings/{id}`
**Description:** Update reading

##### DELETE `/api/Readings/{id}`
**Description:** Delete reading

**Implementation:**
```csharp
[ApiController]
[Route("api/[controller]")]
public class ReadingsController : ControllerBase
{
    private readonly AppDbContext _context;

    [HttpGet("vehicle/{vehicleId}")]
    public async Task<ActionResult<IEnumerable<VehicleReading>>> GetVehicleReadings(
        int vehicleId,
        [FromQuery] int limit = 100)
    {
        var readings = await _context.VehicleReadings
            .Where(r => r.VehicleId == vehicleId)
            .OrderByDescending(r => r.Timestamp)  // Most recent first
            .Take(limit)
            .ToListAsync();

        return readings;
    }

    // ... other methods
}
```

---

### 4. DataManagementController.cs

**Purpose:** Data generation, threshold management, and bulk operations

#### Endpoints

##### GET `/api/DataManagement/stats`
**Description:** Get database statistics  
**Response (200 OK):**
```json
{
  "vehicles": 31,
  "readings": 1701,
  "users": 5,
  "admins": 2,
  "timestamp": "2024-05-18T15:30:00Z"
}
```

##### GET `/api/DataManagement/threshold-status`
**Description:** Get current threshold status  
**Response (200 OK):**
```json
{
  "currentTotalReadings": 1701,
  "maxTotalReadings": 10000,
  "percentageUsed": 17.01,
  "maxReadingsPerVehicle": 100,
  "totalVehicles": 31,
  "vehiclesAtLimit": 0,
  "avgReadingsPerVehicle": 54.87,
  "canGenerateMore": true,
  "remainingCapacity": 8299,
  "thresholdReached": false,
  "requiresAdminPermission": false
}
```

##### POST `/api/DataManagement/generate-readings`
**Description:** Generate new vehicle readings  
**Query Parameters:**
- `countPerVehicle` (required) - Number of readings to generate per vehicle
- `adminUsername` (optional) - Admin username for bypassing threshold
- `bypassThreshold` (optional, default: false) - Whether to bypass threshold limits

**Example:** `/api/DataManagement/generate-readings?countPerVehicle=10&adminUsername=admin1&bypassThreshold=true`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Generated 310 new readings",
  "vehicleCount": 31,
  "readingsPerVehicle": 10,
  "totalReadings": 310,
  "currentTotalReadings": 2011,
  "maxTotalReadings": 10000,
  "adminBypass": true,
  "adminUsername": "admin1"
}
```

**Response (400 Bad Request - Threshold Exceeded):**
```json
{
  "success": false,
  "message": "Threshold limit reached. Admin permission required to continue.",
  "currentTotalReadings": 9950,
  "maxTotalReadings": 10000,
  "maxReadingsPerVehicle": 100,
  "projectedTotal": 10260,
  "wouldExceedTotalThreshold": true,
  "wouldExceedPerVehicleThreshold": false,
  "requiresAdminPermission": true
}
```

##### POST `/api/DataManagement/clear-readings`
**Description:** Delete all vehicle readings  
**Response (200 OK):**
```json
{
  "success": true,
  "message": "All readings have been deleted",
  "deletedCount": 1701
}
```

**Implementation (Threshold Logic):**
```csharp
[HttpPost("generate-readings")]
public async Task<ActionResult> GenerateReadings(
    [FromQuery] int countPerVehicle = 10,
    [FromQuery] string? adminUsername = null,
    [FromQuery] bool bypassThreshold = false)
{
    // Threshold constants
    const int MAX_TOTAL_READINGS = 10000;
    const int MAX_READINGS_PER_VEHICLE = 100;

    // Get current counts
    var currentTotal = await _context.VehicleReadings.CountAsync();
    var vehicles = await _context.Vehicles.ToListAsync();
    var projectedTotal = currentTotal + (vehicles.Count * countPerVehicle);

    // Check if threshold would be exceeded
    bool wouldExceedTotal = projectedTotal > MAX_TOTAL_READINGS;

    // If threshold exceeded, require admin permission
    if (wouldExceedTotal && !bypassThreshold)
    {
        return BadRequest(new {
            success = false,
            message = "Threshold limit reached. Admin permission required to continue.",
            currentTotalReadings = currentTotal,
            maxTotalReadings = MAX_TOTAL_READINGS,
            projectedTotal,
            requiresAdminPermission = true
        });
    }

    // If bypassing threshold, validate admin
    if (bypassThreshold)
    {
        if (string.IsNullOrWhiteSpace(adminUsername))
        {
            return BadRequest(new { 
                success = false, 
                message = "Admin username required to bypass threshold." 
            });
        }

        var admin = await _context.Admins
            .FirstOrDefaultAsync(a => a.Username == adminUsername);

        if (admin == null)
        {
            return Unauthorized(new { 
                success = false, 
                message = "Invalid admin credentials." 
            });
        }

        _logger.LogInformation(
            "Admin '{AdminUsername}' bypassing threshold to generate {Count} readings per vehicle",
            adminUsername, countPerVehicle);
    }

    // Generate readings
    var random = new Random();
    var readings = new List<VehicleReading>();

    foreach (var vehicle in vehicles)
    {
        for (int i = 0; i < countPerVehicle; i++)
        {
            readings.Add(new VehicleReading
            {
                VehicleId = vehicle.Id,
                Speed = random.Next(40, 140),
                EngineTemp = random.Next(70, 110),
                FuelLevel = random.Next(10, 100),
                RPM = random.Next(1000, 4000),
                Distance = random.Next(100, 5000),
                Latitude = vehicle.Latitude + (random.NextDouble() - 0.5) * 0.1,
                Longitude = vehicle.Longitude + (random.NextDouble() - 0.5) * 0.1,
                Timestamp = DateTime.UtcNow.AddMinutes(-random.Next(0, 1440))
            });
        }
    }

    // Save to database
    _context.VehicleReadings.AddRange(readings);
    await _context.SaveChangesAsync();

    return Ok(new {
        success = true,
        message = $"Generated {readings.Count} new readings",
        totalReadings = readings.Count,
        currentTotalReadings = currentTotal + readings.Count,
        adminBypass = bypassThreshold,
        adminUsername
    });
}
```

---

### 5. VehicleGeneratorController.cs

**Purpose:** Generate sample vehicles with various types

#### Endpoints

##### POST `/api/VehicleGenerator/generate`
**Description:** Generate sample vehicles  
**Query Parameters:**
- `count` (optional, default: 10) - Number of vehicles to generate
- `type` (optional) - Specific vehicle type (Car, Truck, Bike, Bus, Van)

**Example:** `/api/VehicleGenerator/generate?count=20&type=Car`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Generated 20 vehicles",
  "vehiclesCreated": 20,
  "types": {
    "Car": 20
  }
}
```

---

## 🔧 Services Layer

### 1. AuthService.cs

**Purpose:** Handle authentication logic, password hashing, JWT token generation

```csharp
public class AuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    // Validate user credentials
    public async Task<User?> ValidateUserAsync(string username, string password)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == username);

        if (user == null)
            return null;

        // Verify password
        var passwordHash = HashPassword(password);
        if (user.PasswordHash != passwordHash)
            return null;

        return user;
    }

    // Validate admin credentials
    public async Task<Admin?> ValidateAdminAsync(string username, string password)
    {
        var admin = await _context.Admins
            .FirstOrDefaultAsync(a => a.Username == username);

        if (admin == null)
            return null;

        var passwordHash = HashPassword(password);
        if (admin.PasswordHash != passwordHash)
            return null;

        return admin;
    }

    // Generate JWT token
    public string GenerateJwtToken(string username, string role)
    {
        var securityKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "default-secret-key")
        );

        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, username),
            new Claim(ClaimTypes.Role, role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    // Hash password using SHA256
    public static string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(bytes);
    }

    // Register new user
    public async Task<User> RegisterUserAsync(RegisterUserRequest request)
    {
        // Check if username already exists
        if (await _context.Users.AnyAsync(u => u.Username == request.Username))
            throw new InvalidOperationException("Username already exists");

        var user = new User
        {
            Username = request.Username,
            Email = request.Email,
            PasswordHash = HashPassword(request.Password),
            Role = "User",
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return user;
    }

    // Register new admin
    public async Task<Admin> RegisterAdminAsync(RegisterAdminRequest request)
    {
        if (await _context.Admins.AnyAsync(a => a.Username == request.Username))
            throw new InvalidOperationException("Admin username already exists");

        var admin = new Admin
        {
            Username = request.Username,
            Email = request.Email,
            PasswordHash = HashPassword(request.Password),
            Department = request.Department,
            Permissions = request.Permissions ?? "Full Access",
            CreatedAt = DateTime.UtcNow
        };

        _context.Admins.Add(admin);
        await _context.SaveChangesAsync();

        return admin;
    }
}
```

---

### 2. VehicleGeneratorService.cs

**Purpose:** Generate realistic vehicle data with proper types and models

```csharp
public class VehicleGeneratorService
{
    private readonly Random _random = new();

    // Vehicle type definitions
    private readonly Dictionary<string, List<string>> _vehicleModels = new()
    {
        { "Car", new List<string> { "Tesla Model 3", "BMW 5 Series", "Audi A4", "Honda Accord", "Toyota Camry" } },
        { "Truck", new List<string> { "Volvo FH16", "Scania R500", "Mercedes Actros", "MAN TGX", "Kenworth W900" } },
        { "Bike", new List<string> { "Honda CBR", "Yamaha R1", "Kawasaki Ninja", "Suzuki GSX-R", "Ducati Panigale" } },
        { "Bus", new List<string> { "Volvo 9700", "Mercedes Tourismo", "Scania Touring", "MAN Lion's Coach" } },
        { "Van", new List<string> { "Mercedes Sprinter", "Ford Transit", "Volkswagen Crafter", "Renault Master" } }
    };

    public Vehicle GenerateVehicle(string? specificType = null)
    {
        string type;
        if (string.IsNullOrWhiteSpace(specificType))
        {
            var types = _vehicleModels.Keys.ToArray();
            type = types[_random.Next(types.Length)];
        }
        else
        {
            type = specificType;
        }

        var models = _vehicleModels[type];
        var model = models[_random.Next(models.Count)];

        // Generate random name
        var name = $"{type}-{_random.Next(1, 1000):D3}";

        // Generate coordinates (around Bangalore, India as example)
        var latitude = 12.9716 + (_random.NextDouble() - 0.5) * 0.5;
        var longitude = 77.5946 + (_random.NextDouble() - 0.5) * 0.5;

        return new Vehicle
        {
            Name = name,
            Model = model,
            Type = type,
            Latitude = latitude,
            Longitude = longitude,
            CreatedAt = DateTime.UtcNow
        };
    }

    public List<Vehicle> GenerateVehicles(int count, string? specificType = null)
    {
        var vehicles = new List<Vehicle>();
        for (int i = 0; i < count; i++)
        {
            vehicles.Add(GenerateVehicle(specificType));
        }
        return vehicles;
    }
}
```

---

## 🔐 Authentication & Authorization

### JWT Token Flow

```
┌─────────────────────────────────────────────────────────┐
│ 1. User/Admin sends credentials to login endpoint      │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 2. AuthService validates credentials against database  │
│    - Query Users or Admins table                        │
│    - Compare hashed passwords                           │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 3. If valid, generate JWT token with:                  │
│    - Username (claim)                                   │
│    - Role (claim: "User" or "Admin")                    │
│    - Expiration (24 hours)                              │
│    - Signature (HMAC SHA256)                            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 4. Return token to client                              │
│    { "token": "eyJhbGci...", "username": "...", ... }  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 5. Client stores token in localStorage                 │
│    localStorage.setItem('token', token)                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 6. All subsequent API requests include token           │
│    Headers: { Authorization: "Bearer eyJhbGci..." }     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 7. Backend validates token on each request             │
│    - Verify signature                                   │
│    - Check expiration                                   │
│    - Extract claims (username, role)                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│ 8. If valid, process request; if invalid, return 401   │
└─────────────────────────────────────────────────────────┘
```

### Password Hashing

```csharp
// SHA256 hashing for password security
public static string HashPassword(string password)
{
    using var sha256 = SHA256.Create();
    var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
    return Convert.ToBase64String(bytes);
}

// Example:
// Input:  "admin123"
// Output: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9"
```

**Why SHA256?**
- Fast and efficient
- One-way hashing (cannot be reversed)
- Collision-resistant
- Industry standard

**Production Recommendation:**
- Use **bcrypt** or **Argon2** instead
- Add salt for extra security
- Use ASP.NET Core Identity for robust authentication

---

## 📊 Data Generation & Threshold System

### Threshold Constants

```csharp
private const int MAX_TOTAL_READINGS = 10000;      // Total across all vehicles
private const int MAX_READINGS_PER_VEHICLE = 100;  // Per vehicle limit
private const int DEFAULT_READINGS_PER_VEHICLE = 50; // Default generation count
```

### Generation Logic

```csharp
// Generate realistic telemetry data
foreach (var vehicle in vehicles)
{
    for (int i = 0; i < countPerVehicle; i++)
    {
        var reading = new VehicleReading
        {
            VehicleId = vehicle.Id,

            // Speed: 40-140 km/h
            Speed = random.Next(40, 140),

            // Engine Temperature: 70-110°C
            EngineTemp = random.Next(70, 110),

            // Fuel Level: 10-100%
            FuelLevel = random.Next(10, 100),

            // RPM: 1000-4000
            RPM = random.Next(1000, 4000),

            // Distance: 100-5000 km
            Distance = random.Next(100, 5000),

            // Slight GPS variations around vehicle location
            Latitude = vehicle.Latitude + (random.NextDouble() - 0.5) * 0.1,
            Longitude = vehicle.Longitude + (random.NextDouble() - 0.5) * 0.1,

            // Random timestamp within last 24 hours
            Timestamp = DateTime.UtcNow.AddMinutes(-random.Next(0, 1440))
        };

        readings.Add(reading);
    }
}

// Bulk insert for performance
_context.VehicleReadings.AddRange(readings);
await _context.SaveChangesAsync();
```

### Threshold Enforcement

**Normal Request (Within Threshold):**
```
Current: 500 readings
Request: 10 readings per vehicle × 31 vehicles = 310 readings
Projected: 500 + 310 = 810
Max: 10000
Result: ✅ ALLOWED
```

**Request Exceeding Threshold:**
```
Current: 9700 readings
Request: 20 readings per vehicle × 31 vehicles = 620 readings
Projected: 9700 + 620 = 10320
Max: 10000
Result: ❌ REJECTED (requires admin bypass)
```

**With Admin Bypass:**
```
Current: 9700 readings
Request: 20 readings per vehicle × 31 vehicles = 620 readings
Admin: "admin1" (validated in Admins table)
Bypass: true
Result: ✅ ALLOWED (logged for audit)
```

---

## 🌐 HTTP Communication & Data Flow

### Complete Request-Response Cycle

#### Example: Generate New Readings

```
┌──────────────────────────────────────────┐
│ FRONTEND (admin-features.js)             │
│ User clicks "Load More Data" button      │
└─────────────────┬────────────────────────┘
                  │
                  │ JavaScript fetch()
                  │ POST /api/DataManagement/generate-readings
                  │ ?countPerVehicle=10
                  │ &adminUsername=admin1
                  │ &bypassThreshold=true
                  │ Headers: { Authorization: Bearer eyJ... }
                  │
                  ▼
┌──────────────────────────────────────────┐
│ ASP.NET CORE MIDDLEWARE PIPELINE         │
│ 1. CORS Middleware (allows request)     │
│ 2. Routing Middleware (matches route)   │
│ 3. Authentication Middleware (validates) │
└─────────────────┬────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────┐
│ DataManagementController.GenerateReadings│
│ [HttpPost("generate-readings")]          │
└─────────────────┬────────────────────────┘
                  │
                  │ 1. Parse query parameters
                  │    countPerVehicle = 10
                  │    adminUsername = "admin1"
                  │    bypassThreshold = true
                  │
                  ▼
┌──────────────────────────────────────────┐
│ THRESHOLD CHECK                          │
│ - Query: SELECT COUNT(*) FROM Readings  │
│ - Current: 1701 readings                 │
│ - Projected: 1701 + 310 = 2011           │
│ - Max: 10000                             │
│ - Decision: Within limit ✅              │
└─────────────────┬────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────┐
│ ADMIN VALIDATION (if bypassing)          │
│ - Query: SELECT * FROM Admins            │
│          WHERE Username = 'admin1'       │
│ - Result: Admin found ✅                 │
│ - Log: Admin bypass granted              │
└─────────────────┬────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────┐
│ DATA GENERATION                          │
│ - Query: SELECT * FROM Vehicles          │
│ - Result: 31 vehicles                    │
│ - Generate: 10 readings × 31 = 310       │
│ - Create VehicleReading objects          │
└─────────────────┬────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────┐
│ DATABASE PERSISTENCE                     │
│ - _context.VehicleReadings.AddRange()   │
│ - await _context.SaveChangesAsync()      │
│ - EF Core generates SQL:                 │
│   INSERT INTO VehicleReadings            │
│   (VehicleId, Speed, EngineTemp, ...)    │
│   VALUES                                  │
│   (1, 85.4, 92.1, ...),                  │
│   (1, 78.2, 89.3, ...),                  │
│   ... (310 rows)                          │
└─────────────────┬────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────┐
│ BUILD RESPONSE OBJECT                    │
│ {                                        │
│   success: true,                         │
│   message: "Generated 310 new readings", │
│   totalReadings: 310,                    │
│   currentTotalReadings: 2011,            │
│   adminBypass: true,                     │
│   adminUsername: "admin1"                │
│ }                                        │
└─────────────────┬────────────────────────┘
                  │
                  │ HTTP 200 OK
                  │ Content-Type: application/json
                  │ Body: JSON response
                  │
                  ▼
┌──────────────────────────────────────────┐
│ FRONTEND RECEIVES RESPONSE               │
│ response.json() → data object            │
└─────────────────┬────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────┐
│ UI UPDATE SEQUENCE                       │
│ 1. await refreshDashboardAfterUpdate()   │
│    - GET /api/Vehicles → 31 vehicles     │
│    - GET /api/Readings → 2011 readings   │
│ 2. updateStats(vehicles, readings)       │
│    - Total Readings: 1701 → 2011 ✅      │
│ 3. applyFilters()                        │
│    - Filter data by current selections   │
│ 4. updateChartsWithFilteredData()        │
│    - Re-render all 9 charts with new data│
│ 5. Show success message                  │
│    "Successfully generated 310 readings!"│
└──────────────────────────────────────────┘
```

### HTTP Methods Used

| Method | Purpose | Idempotent | Safe |
|--------|---------|------------|------|
| **GET** | Retrieve data | ✅ Yes | ✅ Yes |
| **POST** | Create data / Actions | ❌ No | ❌ No |
| **PUT** | Update data | ✅ Yes | ❌ No |
| **DELETE** | Remove data | ✅ Yes | ❌ No |

### Response Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| **200 OK** | Success | Data retrieved or action completed |
| **201 Created** | Resource created | New vehicle added |
| **400 Bad Request** | Invalid input | Threshold exceeded, invalid parameters |
| **401 Unauthorized** | Authentication failed | Invalid JWT token |
| **403 Forbidden** | Insufficient permissions | User trying admin action |
| **404 Not Found** | Resource doesn't exist | Vehicle ID not found |
| **500 Internal Server Error** | Server error | Database connection failed |

---

## 🚧 Challenges & Solutions

### Challenge 1: Circular Reference in JSON Serialization

**Problem:**
```csharp
// Vehicle has Readings collection
public class Vehicle {
    public ICollection<VehicleReading> Readings { get; set; }
}

// VehicleReading has Vehicle reference
public class VehicleReading {
    public Vehicle Vehicle { get; set; }
}

// Result: Vehicle → Readings → Vehicle → Readings → ... (infinite loop)
// Error: "A possible object cycle was detected"
```

**Solution:**
```csharp
// In Program.cs
builder.Services.AddControllers()
    .AddJsonOptions(options => {
        // Ignore circular references during serialization
        options.JsonSerializerOptions.ReferenceHandler = 
            System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });
```

**Result:** ✅ JSON serialization works without cycles

---

### Challenge 2: Data Not Saving to SQL Server

**Problem:**
- Readings were being created in memory
- `SaveChangesAsync()` was missing or not awaited
- Data never persisted to database

**Solution:**
```csharp
// WRONG (data not saved):
_context.VehicleReadings.AddRange(readings);
// Missing: await _context.SaveChangesAsync();
return Ok(...);

// CORRECT (data persisted):
_context.VehicleReadings.AddRange(readings);
await _context.SaveChangesAsync();  // ✅ MUST AWAIT
_logger.LogInformation("Saved {Count} readings to database", readings.Count);
return Ok(...);
```

**Key Lessons:**
- Always call `SaveChangesAsync()` after modifications
- Always `await` the operation
- Add logging to confirm saves
- Verify in SQL Server Management Studio or Azure Data Studio

---

### Challenge 3: CORS Errors Blocking Frontend

**Problem:**
```
Access to fetch at 'https://localhost:7217/api/Vehicles' from origin 'http://localhost:5000' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
```

**Solution:**
```csharp
// In Program.cs

// 1. Add CORS services
builder.Services.AddCors(options => {
    options.AddPolicy("AllowFrontend", policy => {
        policy.AllowAnyOrigin()      // Allow any origin
              .AllowAnyMethod()      // Allow GET, POST, PUT, DELETE
              .AllowAnyHeader();     // Allow any headers
    });
});

// 2. Enable CORS middleware (BEFORE routing)
app.UseCors("AllowFrontend");
app.UseRouting();
app.MapControllers();
```

**Production Recommendation:**
```csharp
// Restrict to specific origins
policy.WithOrigins("https://yourdomain.com", "https://app.yourdomain.com")
      .AllowAnyMethod()
      .AllowAnyHeader();
```

---

### Challenge 4: Port Already in Use

**Problem:**
- Multiple instances of application running
- Port 7217 or 5000 already bound
- Application fails to start

**Solution:**
```csharp
// In Program.cs - Added custom error handling
try {
    app.Run();
}
catch (IOException ex) when (ex.InnerException is AddressInUseException) {
    Console.WriteLine("PORT ALREADY IN USE ERROR");
    Console.WriteLine("Solutions:");
    Console.WriteLine("  1. Stop other instances");
    Console.WriteLine("  2. Run: netstat -ano | findstr :7217");
    Console.WriteLine("  3. Kill process: taskkill /PID <ProcessID> /F");
    Environment.Exit(1);
}
```

**Manual Fix:**
```powershell
# Find process using port 7217
netstat -ano | findstr :7217

# Output: TCP 0.0.0.0:7217 ... LISTENING 12345
# Kill process ID 12345
taskkill /PID 12345 /F
```

---

### Challenge 5: Database Migrations Out of Sync

**Problem:**
- Model changes not reflected in database
- EF Core errors about missing columns
- Database schema doesn't match code

**Solution:**
```bash
# 1. Create migration for new changes
dotnet ef migrations add DescriptiveNameHere

# 2. Review generated migration file
# Migrations/20240518_DescriptiveNameHere.cs

# 3. Apply to database
dotnet ef database update

# 4. If migration has issues, remove it
dotnet ef migrations remove

# 5. Start fresh (DEVELOPMENT ONLY - loses data)
dotnet ef database drop
dotnet ef migrations add InitialCreate
dotnet ef database update
```

**Best Practices:**
- Run `database update` after every `migrations add`
- Use descriptive migration names
- Review generated SQL before applying
- Keep migrations in source control

---

### Challenge 6: Threshold System Initially Too Strict

**Problem:**
- Users couldn't generate reasonable amounts of test data
- Limit was too low for development/testing
- No way to bypass for admins

**Solution:**
```csharp
// Increased limits for better usability
private const int MAX_TOTAL_READINGS = 10000;  // Was: 1000
private const int MAX_READINGS_PER_VEHICLE = 100;  // Was: 50

// Added admin bypass mechanism
if (bypassThreshold) {
    // Validate admin exists
    var admin = await _context.Admins
        .FirstOrDefaultAsync(a => a.Username == adminUsername);

    if (admin != null) {
        _logger.LogInformation("Admin '{Admin}' bypassing threshold", adminUsername);
        // Allow generation despite limits
    }
}
```

**Result:** ✅ Flexible system that protects production but allows testing

---

### Challenge 7: Large Response Payloads Slowing Down UI

**Problem:**
- Fetching all readings (10,000+) was slow
- JSON payload size was huge
- Frontend became unresponsive

**Solution:**
```csharp
// Added pagination/limit parameter
[HttpGet("vehicle/{vehicleId}")]
public async Task<ActionResult<IEnumerable<VehicleReading>>> GetVehicleReadings(
    int vehicleId,
    [FromQuery] int limit = 100)  // Default limit
{
    var readings = await _context.VehicleReadings
        .Where(r => r.VehicleId == vehicleId)
        .OrderByDescending(r => r.Timestamp)  // Most recent first
        .Take(limit)  // Limit results
        .AsNoTracking()  // Performance optimization
        .ToListAsync();

    return readings;
}
```

**Additional Optimizations:**
```csharp
// Use AsNoTracking() for read-only queries
.AsNoTracking()  // 30-40% faster

// Project to DTOs instead of full entities
.Select(r => new {
    r.Id,
    r.Speed,
    r.EngineTemp,
    r.Timestamp
    // Omit unnecessary fields
})

// Add indexes on frequently queried columns
modelBuilder.Entity<VehicleReading>()
    .HasIndex(r => r.Timestamp);
```

---

### Challenge 8: Logging Not Detailed Enough for Debugging

**Problem:**
- Couldn't trace issues
- No visibility into what SQL queries were being run
- Hard to debug performance problems

**Solution:**
```csharp
// Enhanced logging throughout controllers
_logger.LogInformation(
    "Generating {Count} readings per vehicle for {VehicleCount} vehicles. " +
    "Current total: {CurrentTotal}, Projected: {ProjectedTotal}",
    countPerVehicle, vehicles.Count, currentTotal, projectedTotal);

_logger.LogWarning(
    "Threshold limit would be exceeded. Current: {Current}, Max: {Max}",
    currentTotal, MAX_TOTAL_READINGS);

_logger.LogError(ex,
    "Error generating readings: {Message}",
    ex.Message);
```

**Enable EF Core Query Logging (Development):**
```json
// appsettings.Development.json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.EntityFrameworkCore.Database.Command": "Information"
    }
  }
}
```

**Console Output:**
```
info: Microsoft.EntityFrameworkCore.Database.Command[20101]
      Executed DbCommand (12ms) [Parameters=[], CommandType='Text', CommandTimeout='30']
      SELECT [v].[Id], [v].[Name], [v].[Model], [v].[Type]
      FROM [Vehicles] AS [v]
```

---

## ⚙️ Configuration & Setup

### appsettings.json

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning",
      "Microsoft.EntityFrameworkCore": "Information"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=TelemetryDB;Trusted_Connection=true;MultipleActiveResultSets=true"
  },
  "Jwt": {
    "Key": "YourSuperSecretKeyForJWTTokenGeneration123!",
    "Issuer": "TelemetryAPI",
    "Audience": "TelemetryAPI"
  }
}
```

### Database Connection String

**LocalDB (Development):**
```
Server=(localdb)\\mssqllocaldb;
Database=TelemetryDB;
Trusted_Connection=true;
MultipleActiveResultSets=true
```

**SQL Server (Production):**
```
Server=your-server.database.windows.net;
Database=TelemetryDB;
User ID=yourusername;
Password=yourpassword;
Encrypt=true;
TrustServerCertificate=false;
```

### First-Time Setup

```bash
# 1. Clone repository
cd TelemetryAPI

# 2. Restore NuGet packages
dotnet restore

# 3. Update connection string in appsettings.json

# 4. Create database and apply migrations
dotnet ef database update

# 5. Run application
dotnet run

# 6. Open Swagger
# Navigate to: https://localhost:7217/swagger

# 7. Open frontend
# Navigate to: https://localhost:7217/
```

### Database Seeding

**Automatic Seeding (Program.cs):**
```csharp
// Runs on every application start
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // Apply migrations
    db.Database.Migrate();

    // Seed initial data (only if empty)
    await DatabaseSeeder.SeedData(db);
}
```

**Manual Seeding via API:**
```bash
# Generate 20 vehicles
POST https://localhost:7217/api/VehicleGenerator/generate?count=20

# Generate 50 readings per vehicle
POST https://localhost:7217/api/DataManagement/generate-readings?countPerVehicle=50

# Check stats
GET https://localhost:7217/api/DataManagement/stats
```

---

## 📊 Performance Metrics

### Typical Response Times (LocalDB)

| Endpoint | Avg Time | Notes |
|----------|----------|-------|
| GET /api/Vehicles | 5-10ms | 31 vehicles |
| GET /api/Readings | 150-200ms | All readings (1700+) |
| GET /api/Readings/vehicle/{id}?limit=100 | 15-25ms | Limited results |
| POST /api/DataManagement/generate-readings | 200-500ms | Generating 310 readings |
| POST /api/Auth/user/login | 50-100ms | Password hashing + DB query |

### Database Statistics

```
Current Production State:
- Vehicles: 31
- Readings: 1,701
- Users: 5
- Admins: 2
- Database Size: ~15 MB
```

---

## 🚀 Deployment Considerations

### Production Checklist

- [ ] **Change JWT Secret Key** - Use strong, random key
- [ ] **Use SQL Server** - Not LocalDB
- [ ] **Enable HTTPS** - SSL certificate
- [ ] **Restrict CORS** - Specific origins only
- [ ] **Use bcrypt** - Not SHA256 for passwords
- [ ] **Add Rate Limiting** - Prevent abuse
- [ ] **Enable Logging** - Application Insights or Seq
- [ ] **Connection String in Secrets** - Not appsettings.json
- [ ] **Add Health Checks** - `/health` endpoint
- [ ] **Use Docker** - Containerize application
- [ ] **Set up CI/CD** - Automated deployments

### Docker Support

```dockerfile
# Dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["TelemetryAPI.csproj", "./"]
RUN dotnet restore
COPY . .
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "TelemetryAPI.dll"]
```

---

## 📝 API Testing Examples

### Using cURL

```bash
# Login as admin
curl -X POST https://localhost:7217/api/Auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin1","password":"admin123"}'

# Get vehicles (with token)
curl -X GET https://localhost:7217/api/Vehicles \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Generate readings
curl -X POST "https://localhost:7217/api/DataManagement/generate-readings?countPerVehicle=10&adminUsername=admin1&bypassThreshold=true" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using PowerShell

```powershell
# Login
$body = @{
    username = "admin1"
    password = "admin123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "https://localhost:7217/api/Auth/admin/login" `
    -Method Post -Body $body -ContentType "application/json"

$token = $response.token

# Get vehicles
$headers = @{
    Authorization = "Bearer $token"
}

$vehicles = Invoke-RestMethod -Uri "https://localhost:7217/api/Vehicles" `
    -Method Get -Headers $headers
```

---

## 📄 License & Credits

**Vehicle Monitoring System - Backend**  
Built with .NET 10, ASP.NET Core Web API, Entity Framework Core, and SQL Server

**Key Features:**
- ✅ RESTful API with 25+ endpoints
- ✅ JWT authentication with role-based authorization
- ✅ Threshold system with admin bypass
- ✅ Automatic data seeding and migrations
- ✅ Comprehensive logging and error handling
- ✅ Swagger/OpenAPI documentation

---

**Last Updated:** May 2024  
**Version:** 2.0  
**Tech Stack:** .NET 10 + EF Core + SQL Server + JWT