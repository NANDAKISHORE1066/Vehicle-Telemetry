# 🔧 Vehicle Monitoring System - Backend Documentation

## 📋 Overview

The VMS backend is a **RESTful API** built with **.NET 10** that provides vehicle telemetry data management, user authentication, and real-time monitoring capabilities.

---

## 🛠️ Technology Stack

### Core Framework
- **.NET 10** - Latest .NET platform
- **ASP.NET Core Web API** - RESTful API framework
- **C# 13** - Latest language features

### Data Access
- **Entity Framework Core 10** - Modern ORM
- **SQL Server** - Production database
- **Code-First Migrations** - Schema management

### Authentication
- **JWT (JSON Web Tokens)** - Stateless authentication
- **SHA256 Hashing** - Password security

### API Documentation
- **Swagger/OpenAPI** - Interactive API documentation
- **Swashbuckle** - Swagger implementation for .NET

---

## 🏗️ Architecture

### Layered Architecture

```
┌─────────────────────────────────────────────┐
│        PRESENTATION LAYER                   │
│  ┌──────────────────────────────────────┐   │
│  │  Controllers (API Endpoints)         │   │
│  │  ├── AuthController                  │   │
│  │  ├── VehiclesController              │   │
│  │  ├── ReadingsController              │   │
│  │  └── VehicleGeneratorController      │   │
│  └──────────────────────────────────────┘   │
└────────────┬────────────────────────────────┘
             │ HTTP/JSON
┌────────────┴────────────────────────────────┐
│        BUSINESS LOGIC LAYER                 │
│  ┌──────────────────────────────────────┐   │
│  │  Services                            │   │
│  │  ├── AuthService                     │   │
│  │  └── VehicleGeneratorService         │   │
│  └──────────────────────────────────────┘   │
└────────────┬────────────────────────────────┘
             │ Entity Models
┌────────────┴────────────────────────────────┐
│        DATA ACCESS LAYER                    │
│  ┌──────────────────────────────────────┐   │
│  │  AppDbContext (EF Core)              │   │
│  │  ├── DbSet<User>                     │   │
│  │  ├── DbSet<Admin>                    │   │
│  │  ├── DbSet<Vehicle>                  │   │
│  │  └── DbSet<VehicleReading>           │   │
│  └──────────────────────────────────────┘   │
└────────────┬────────────────────────────────┘
             │ SQL
┌────────────┴────────────────────────────────┐
│        DATABASE LAYER                       │
│  SQL Server                                 │
│  ├── Users                                  │
│  ├── Admins                                 │
│  ├── Vehicles                               │
│  └── VehicleReadings                        │
└─────────────────────────────────────────────┘
```

### Project Structure

```
TelemetryAPI/
├── Controllers/
│   ├── AuthController.cs              # Authentication endpoints
│   ├── VehiclesController.cs          # Vehicle CRUD
│   ├── ReadingsController.cs          # Telemetry readings
│   └── VehicleGeneratorController.cs  # Test data generation
├── Data/
│   └── AppDbContext.cs                # EF Core context
├── Models/
│   ├── User.cs                        # User entity
│   ├── Admin.cs                       # Admin entity
│   ├── Vehicle.cs                     # Vehicle entity
│   └── VehicleReading.cs              # Telemetry reading entity
├── Services/
│   ├── AuthService.cs                 # Authentication logic
│   └── VehicleGeneratorService.cs     # Data generation
├── Migrations/                        # EF Core migrations
├── Seeding/
│   └── DatabaseSeeder.cs              # Seed initial data
├── Program.cs                         # Application entry point
└── appsettings.json                   # Configuration
```

---

## 📊 Database Design

### Entity Relationship Diagram

```
┌──────────────┐
│    User      │
├──────────────┤
│ Id (PK)      │
│ Username     │
│ Password     │
│ Role         │
└──────────────┘

┌──────────────┐
│    Admin     │
├──────────────┤
│ Id (PK)      │
│ Username     │
│ Password     │
│ Role         │
└──────────────┘

┌──────────────────┐
│    Vehicle       │
├──────────────────┤
│ Id (PK)          │
│ Name             │
│ Model            │
│ Type             │
│ RegistrationNum  │
└────────┬─────────┘
         │ 1
         │ has many
         │ N
         ▼
┌──────────────────────┐
│  VehicleReading      │
├──────────────────────┤
│ Id (PK)              │
│ VehicleId (FK)       │
│ Timestamp            │
│ Speed                │
│ EngineTemp           │
│ FuelLevel            │
│ RPM                  │
│ Latitude             │
│ Longitude            │
│ PerformanceScore     │
└──────────────────────┘
```

### Table Details

#### **Users Table**
```sql
CREATE TABLE Users (
    Id INT PRIMARY KEY IDENTITY,
    Username NVARCHAR(50) NOT NULL UNIQUE,
    Password NVARCHAR(256) NOT NULL, -- SHA256 hashed
    Role NVARCHAR(20) NOT NULL       -- "User"
)
```

#### **Admins Table**
```sql
CREATE TABLE Admins (
    Id INT PRIMARY KEY IDENTITY,
    Username NVARCHAR(50) NOT NULL UNIQUE,
    Password NVARCHAR(256) NOT NULL, -- SHA256 hashed
    Role NVARCHAR(20) NOT NULL       -- "Admin"
)
```

#### **Vehicles Table**
```sql
CREATE TABLE Vehicles (
    Id INT PRIMARY KEY IDENTITY,
    Name NVARCHAR(100) NOT NULL,
    Model NVARCHAR(100) NOT NULL,
    Type NVARCHAR(50) NOT NULL,      -- "Sedan", "SUV", "Truck"
    RegistrationNumber NVARCHAR(20) UNIQUE
)
```

#### **VehicleReadings Table**
```sql
CREATE TABLE VehicleReadings (
    Id INT PRIMARY KEY IDENTITY,
    VehicleId INT FOREIGN KEY REFERENCES Vehicles(Id) ON DELETE CASCADE,
    Timestamp DATETIME2 NOT NULL,
    Speed DECIMAL(5,2) NOT NULL,
    EngineTemperature DECIMAL(5,2) NOT NULL,
    FuelLevel DECIMAL(5,2) NOT NULL,
    RPM INT NOT NULL,
    Latitude DECIMAL(9,6),
    Longitude DECIMAL(9,6),
    PerformanceScore DECIMAL(3,1)
)
```

---

## 🔌 API Endpoints

### Base URL
```
https://localhost:7217/api
```

---

### 🔐 Authentication Endpoints

#### **POST** `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "username": "string",
  "password": "string",
  "role": "User" | "Admin"
}
```

**Response:** `200 OK`
```json
{
  "userId": 1,
  "username": "john_doe",
  "role": "User",
  "message": "User registered successfully"
}
```

#### **POST** `/api/auth/login`
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": 1,
  "username": "john_doe",
  "role": "User"
}
```

---

### 🚗 Vehicle Endpoints

#### **GET** `/api/vehicles`
Get all vehicles.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Tesla Model S",
    "model": "Model S",
    "type": "Sedan",
    "registrationNumber": "ABC123"
  }
]
```

#### **GET** `/api/vehicles/{id}`
Get vehicle by ID.

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Tesla Model S",
  "model": "Model S",
  "type": "Sedan",
  "registrationNumber": "ABC123"
}
```

#### **POST** `/api/vehicles`
Create a new vehicle.

**Request Body:**
```json
{
  "name": "Tesla Model S",
  "model": "Model S",
  "type": "Sedan",
  "registrationNumber": "ABC123"
}
```

**Response:** `201 Created`

#### **PUT** `/api/vehicles/{id}`
Update a vehicle.

**Request Body:**
```json
{
  "name": "Tesla Model S",
  "model": "Model S Plaid",
  "type": "Sedan",
  "registrationNumber": "ABC123"
}
```

**Response:** `204 No Content`

#### **DELETE** `/api/vehicles/{id}`
Delete a vehicle.

**Response:** `204 No Content`

---

### 📊 Readings Endpoints

#### **GET** `/api/readings`
Get all telemetry readings.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "vehicleId": 1,
    "timestamp": "2024-01-15T10:30:00Z",
    "speed": 80.5,
    "engineTemperature": 92.3,
    "fuelLevel": 65.0,
    "rpm": 2500,
    "latitude": 40.7128,
    "longitude": -74.0060,
    "performanceScore": 8.5
  }
]
```

#### **GET** `/api/readings/{id}`
Get reading by ID.

**Response:** `200 OK`

#### **GET** `/api/readings/vehicle/{vehicleId}`
Get all readings for a specific vehicle.

**Response:** `200 OK`

#### **GET** `/api/readings/latest`
Get latest reading for each vehicle.

**Response:** `200 OK`

#### **POST** `/api/readings`
Create a new reading.

**Request Body:**
```json
{
  "vehicleId": 1,
  "speed": 80.5,
  "engineTemperature": 92.3,
  "fuelLevel": 65.0,
  "rpm": 2500,
  "latitude": 40.7128,
  "longitude": -74.0060
}
```

**Response:** `201 Created`

---

### 🎲 Generator Endpoints

#### **POST** `/api/vehiclegenerator/generate`
Generate test vehicles and readings.

**Request Body:**
```json
{
  "vehicleCount": 10,
  "readingsPerVehicle": 100
}
```

**Response:** `200 OK`
```json
{
  "vehiclesCreated": 10,
  "readingsCreated": 1000,
  "message": "Data generated successfully"
}
```

---

## 🔒 Authentication & Security

### JWT Token Structure

```json
{
  "sub": "1",              // User ID
  "unique_name": "john",   // Username
  "role": "User",          // Role
  "nbf": 1705320000,       // Not Before
  "exp": 1705406400,       // Expiration (24 hours)
  "iat": 1705320000        // Issued At
}
```

### Password Hashing

```csharp
using System.Security.Cryptography;
using System.Text;

public static string HashPassword(string password)
{
    using var sha256 = SHA256.Create();
    var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
    return Convert.ToBase64String(bytes);
}
```

### CORS Policy

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});
```

---

## ⚙️ Configuration

### Connection String (`appsettings.json`)

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=TelemetryDB;Trusted_Connection=true;TrustServerCertificate=true"
  },
  "Jwt": {
    "Key": "YourSuperSecretKeyForJwtTokenGeneration123!",
    "Issuer": "TelemetryAPI",
    "Audience": "TelemetryUsers"
  }
}
```

### Database Context (`AppDbContext.cs`)

```csharp
public class AppDbContext : DbContext
{
    public DbSet<User> Users { get; set; }
    public DbSet<Admin> Admins { get; set; }
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleReading> VehicleReadings { get; set; }

    public AppDbContext(DbContextOptions<AppDbContext> options) 
        : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Configure relationships
        modelBuilder.Entity<VehicleReading>()
            .HasOne<Vehicle>()
            .WithMany()
            .HasForeignKey(r => r.VehicleId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

---

## 🚀 Getting Started

### Prerequisites
- .NET 10 SDK
- SQL Server or SQL Server LocalDB
- Visual Studio 2026 or VS Code

### Installation

1. **Restore packages:**
   ```bash
   dotnet restore
   ```

2. **Apply migrations:**
   ```bash
   dotnet ef database update
   ```

3. **Run the application:**
   ```bash
   dotnet run
   ```

4. **Access Swagger:**
   ```
   https://localhost:7217/swagger
   ```

### Database Migrations

**Create a new migration:**
```bash
dotnet ef migrations add MigrationName
```

**Apply migrations:**
```bash
dotnet ef database update
```

**Remove last migration:**
```bash
dotnet ef migrations remove
```

---

## 🧪 Testing

### Testing with Swagger
1. Navigate to https://localhost:7217/swagger
2. Expand endpoint
3. Click "Try it out"
4. Fill in request body
5. Execute

### Testing with Postman

**1. Register User:**
```
POST https://localhost:7217/api/auth/register
Body: { "username": "test", "password": "test123", "role": "User" }
```

**2. Login:**
```
POST https://localhost:7217/api/auth/login
Body: { "username": "test", "password": "test123" }
```

**3. Use Token:**
```
GET https://localhost:7217/api/vehicles
Headers: Authorization: Bearer <token>
```

---

## 📊 Data Generation

### VehicleGeneratorService

Generates realistic telemetry data for testing:

```csharp
public class VehicleGeneratorService
{
    // Generates vehicles with realistic models
    public async Task GenerateVehicles(int count)

    // Generates readings with realistic patterns
    public async Task GenerateReadings(int vehicleId, int count)
}
```

**Features:**
- Realistic vehicle names and models
- Speed variations (50-150 km/h)
- Engine temperature (70-110°C)
- Fuel consumption simulation
- RPM correlation with speed
- GPS coordinates with slight variations
- Performance score calculation

---

## 🔧 Services Layer

### AuthService

```csharp
public class AuthService
{
    public async Task<User?> ValidateUser(string username, string password)
    public async Task<Admin?> ValidateAdmin(string username, string password)
    public string GenerateJwtToken(string userId, string username, string role)
}
```

### VehicleGeneratorService

```csharp
public class VehicleGeneratorService
{
    public async Task<int> GenerateVehicles(int count)
    public async Task<int> GenerateReadings(int vehicleId, int count)
    public async Task<(int vehicles, int readings)> GenerateTestData(int vehicleCount, int readingsPerVehicle)
}
```

---

## 🐛 Error Handling

### Standard Error Response

```json
{
  "statusCode": 400,
  "message": "Invalid request",
  "details": "Vehicle with ID 999 not found"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Success |
| 201 | Created - Resource created |
| 204 | No Content - Success (no body) |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 404 | Not Found - Resource not found |
| 500 | Server Error - Internal error |

---

## 📈 Performance Optimization

### EF Core Optimizations

```csharp
// Use AsNoTracking for read-only queries
var vehicles = await _context.Vehicles
    .AsNoTracking()
    .ToListAsync();

// Include related data in single query
var vehicle = await _context.Vehicles
    .Include(v => v.Readings)
    .FirstOrDefaultAsync(v => v.Id == id);
```

### Caching Strategy
- Consider adding response caching for frequently accessed data
- Implement Redis for distributed caching in production

---

## 🔒 Security Best Practices

1. **Password Storage:** SHA256 hashing (consider bcrypt for production)
2. **JWT Tokens:** Secure secret key, short expiration times
3. **HTTPS Only:** Force HTTPS in production
4. **Input Validation:** Validate all user inputs
5. **SQL Injection:** Use parameterized queries (EF Core handles this)
6. **CORS:** Restrict origins in production

---

## 📦 Deployment

### Production Checklist

- [ ] Update connection string
- [ ] Set JWT secret key from environment variables
- [ ] Enable HTTPS enforcement
- [ ] Configure CORS for specific origins
- [ ] Set up logging (Serilog, Application Insights)
- [ ] Apply database migrations
- [ ] Configure health checks
- [ ] Set up monitoring and alerting

### Publish

```bash
dotnet publish -c Release -o ./publish
```

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
netstat -ano | findstr :7217
taskkill /PID <ProcessID> /F
```

### Database Connection Issues
1. Check connection string
2. Verify SQL Server is running
3. Run `dotnet ef database update`

### CORS Errors
1. Verify CORS policy in Program.cs
2. Check frontend URL matches allowed origins
3. Ensure `app.UseCors()` is called before `app.UseAuthorization()`

---

## 📝 API Best Practices

### Followed in This Project

✅ **RESTful Conventions** - Standard HTTP methods  
✅ **Consistent Naming** - Plural nouns for collections  
✅ **Proper Status Codes** - Meaningful HTTP codes  
✅ **JSON Responses** - Standard format  
✅ **API Versioning** - Ready for v2 (/api/v1/)  
✅ **Documentation** - Swagger/OpenAPI  
✅ **Error Handling** - Consistent error responses  

---

**Built with .NET 10 and ASP.NET Core** 🔧
