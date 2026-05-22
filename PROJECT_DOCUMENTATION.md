# 🚗 Vehicle Telemetry Monitoring System
## Complete Project Documentation & Presentation Guide

---

## 📋 TABLE OF CONTENTS
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Backend Structure](#backend-structure)
4. [Frontend Structure](#frontend-structure)
5. [Database Schema](#database-schema)
6. [Key Features](#key-features)
7. [Technology Stack](#technology-stack)
8. [API Endpoints](#api-endpoints)

---

## 🎯 PROJECT OVERVIEW

### What is the Vehicle Telemetry Monitoring System?

The **Vehicle Telemetry Monitoring System** is a comprehensive full-stack web application designed to monitor, track, and analyze real-time vehicle data. The system collects telemetry data from vehicles including speed, engine temperature, GPS coordinates, fuel level, RPM, and distance traveled.

### Purpose & Use Cases

**Primary Objectives:**
- Real-time vehicle performance monitoring
- Fleet management and analytics
- Driver behavior analysis
- Vehicle health diagnostics
- GPS tracking and route visualization

**Target Users:**
- **Fleet Managers**: Monitor entire vehicle fleets
- **Vehicle Owners**: Track their personal vehicles (up to 3)
- **System Administrators**: Manage users and approve vehicle registrations

### Key Capabilities

✅ **Real-time Telemetry**: Live monitoring of vehicle metrics  
✅ **User Management**: Role-based access (Admin/User)  
✅ **Vehicle Registration**: User-driven vehicle registration with admin approval  
✅ **Analytics Dashboard**: Performance metrics, top performers, journey tracking  
✅ **Data Visualization**: Charts and graphs for telemetry data  
✅ **Responsive UI**: Works on desktop, tablet, and mobile devices  

---

## 🏗️ SYSTEM ARCHITECTURE

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Angular 19 Frontend (SPA)                    │   │
│  │  - Dashboard  - Journey View  - Analytics            │   │
│  │  - Login/Register  - Admin Panel  - Vehicle Mgmt     │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
					 │ HTTPS/HTTP (REST API)
					 ▼
┌─────────────────────────────────────────────────────────────┐
│                     API LAYER                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         ASP.NET Core 10 Web API                      │   │
│  │  - Controllers  - Services  - DTOs                   │   │
│  │  - Swagger Documentation  - CORS Enabled             │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
					 │ Entity Framework Core 10
					 ▼
┌─────────────────────────────────────────────────────────────┐
│                  DATABASE LAYER                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │      SQL Server (LTIN683122\SQLEXPRESS)              │   │
│  │  - Users  - Admins  - Vehicles  - VehicleReadings    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Request Flow

1. **User Interaction** → User interacts with Angular frontend
2. **HTTP Request** → Frontend sends REST API request to backend
3. **Authentication** → Backend validates user credentials (role-based)
4. **Business Logic** → Service layer processes the request
5. **Database Query** → Entity Framework queries SQL Server
6. **Response** → JSON data returned to frontend
7. **UI Update** → Angular updates the view with new data

---

## 🔧 BACKEND STRUCTURE

### Technology: ASP.NET Core 10.0 Web API

### 📁 Project Structure

```
TelemetryAPI/
├── Controllers/          # API endpoint handlers
├── Models/              # Data models & entities
├── Services/            # Business logic layer
├── Data/                # Database context
├── Migrations/          # Database migrations
├── Seeding/             # Sample data seeding
├── wwwroot/             # Static files (Frontend build)
└── Program.cs           # Application entry point
```

---

### 🎮 CONTROLLERS (API Endpoints)

#### 1. **AuthController.cs** - Authentication & Authorization
**Purpose**: Handles user registration and login

**Key Endpoints:**
- `POST /api/auth/register` - Register new User or Admin
- `POST /api/auth/login` - Authenticate and login

**Features:**
- Password hashing using SHA256
- Separate tables for Users and Admins
- Role-based authentication (User/Admin)

**Example Usage:**
```csharp
[HttpPost("login")]
public async Task<ActionResult> Login([FromBody] LoginRequest request)
{
	var result = await authService.Login(request);
	// Returns UserId, Username, Role
}
```

---

#### 2. **VehiclesController.cs** - Vehicle Management
**Purpose**: CRUD operations for vehicles

**Key Endpoints:**
- `GET /api/vehicles` - Get all vehicles (filtered by role)
- `GET /api/vehicles/{id}` - Get specific vehicle
- `POST /api/vehicles` - Create new vehicle
- `PUT /api/vehicles/{id}` - Update vehicle
- `DELETE /api/vehicles/{id}` - Delete vehicle
- `GET /api/vehicles/pending` - Get pending approval vehicles (Admin)
- `PATCH /api/vehicles/{id}/approve` - Approve vehicle (Admin)

**Business Rules:**
- Users can register up to 3 vehicles
- New vehicles require admin approval
- Users can only view/edit their own vehicles
- Admins have full access to all vehicles

---

#### 3. **ReadingsController.cs** - Telemetry Data
**Purpose**: Manage vehicle sensor readings

**Key Endpoints:**
- `GET /api/readings` - Get all readings
- `GET /api/readings/{vehicleId}` - Get readings for specific vehicle
- `POST /api/readings` - Add new reading
- `DELETE /api/readings/{id}` - Delete reading

**Data Collected:**
- Speed (km/h)
- Engine Temperature (°C)
- GPS Coordinates (Latitude/Longitude)
- Fuel Level (%)
- RPM (Revolutions per minute)
- Distance (meters)

---

#### 4. **AnalyticsController.cs** - Data Analytics
**Purpose**: Generate insights and statistics

**Key Endpoints:**
- `GET /api/analytics/top-speed` - Top 5 fastest vehicles
- `GET /api/analytics/hourly-temperature` - Temperature trends
- `GET /api/analytics/high-performance` - Performance rankings
- `GET /api/analytics/journeys/{vehicleId}` - Vehicle journey data

**Analytics Provided:**
- Performance scores
- Peak speed analysis
- Engine temperature patterns
- Journey tracking with GPS coordinates

---

#### 5. **DataManagementController.cs** - System Management
**Purpose**: Database administration

**Key Endpoints:**
- `DELETE /api/datamanagement/clear-all` - Clear all data
- `POST /api/datamanagement/seed` - Seed sample data

---

#### 6. **VehicleGeneratorController.cs** - Test Data
**Purpose**: Generate realistic test data

**Key Endpoints:**
- `POST /api/vehiclegenerator/generate` - Generate sample vehicles with readings

---

### 🔧 SERVICES (Business Logic)

#### 1. **AuthService.cs** - Authentication Logic
**Responsibilities:**
- User/Admin registration
- Password hashing and verification
- Login validation
- Username uniqueness check

**Key Methods:**
```csharp
Task<LoginResponse?> Login(LoginRequest request)
Task<object?> Register(RegisterRequest request)
string HashPassword(string password)
bool VerifyPassword(string password, string hash)
```

---

#### 2. **VehicleGeneratorService.cs** - Data Generation
**Responsibilities:**
- Generate realistic vehicle data
- Create sample telemetry readings
- Simulate GPS coordinates and routes

---

### 📊 MODELS (Data Entities)

#### 1. **User.cs** - User Entity
```csharp
public class User : BaseUser
{
	public string Email { get; set; }
	public bool IsActive { get; set; }
	public ICollection<Vehicle>? Vehicles { get; set; }
}
```
**Constraints:**
- Maximum 3 vehicles per user
- Unique username
- Email required

---

#### 2. **Admin.cs** - Administrator Entity
```csharp
public class Admin : BaseUser
{
	public string Department { get; set; }
	public string Permissions { get; set; }
}
```
**Capabilities:**
- Full system access
- Vehicle approval authority
- User management

---

#### 3. **Vehicle.cs** - Vehicle Entity
```csharp
public class Vehicle
{
	public int Id { get; set; }
	public string Name { get; set; }
	public string Model { get; set; }
	public string Type { get; set; } // Car, Bike, Truck, Bus, Van
	public bool IsApproved { get; set; }
	public int? UserId { get; set; } // Owner
	public ICollection<VehicleReading> VehicleReadings { get; set; }
}
```

---

#### 4. **VehicleReading.cs** - Telemetry Data Entity
```csharp
public class VehicleReading
{
	public int Id { get; set; }
	public int VehicleId { get; set; }
	public DateTime Timestamp { get; set; }
	public double? Speed { get; set; }
	public double? EngineTemp { get; set; }
	public double? Latitude { get; set; }
	public double? Longitude { get; set; }
	public double? FuelLevel { get; set; }
	public double? RPM { get; set; }
	public double? Distance { get; set; }
	public Vehicle Vehicle { get; set; }
}
```

---

### 💾 DATA LAYER

#### **AppDbContext.cs** - Database Context
**Purpose**: Entity Framework Core database context

**DbSets (Tables):**
```csharp
public DbSet<User> Users { get; set; }
public DbSet<Admin> Admins { get; set; }
public DbSet<Vehicle> Vehicles { get; set; }
public DbSet<VehicleReading> VehicleReadings { get; set; }
```

**Relationships:**
- User → Vehicle (One-to-Many)
- Vehicle → VehicleReading (One-to-Many)

**Configurations:**
- Unique username indexes
- Cascade delete on vehicle readings
- Default values for permissions and status

---

## 🎨 FRONTEND STRUCTURE

### Technology: Angular 19 (Standalone Components)

### 📁 Project Structure

```
Frontend/TelemetryUI/src/
├── app/
│   ├── components/          # Reusable components
│   │   ├── dashboard/       # Main dashboard
│   │   └── layout/          # Navbar, Sidebar, Theme Toggle
│   ├── pages/               # Page components
│   │   ├── landing/         # Landing page
│   │   ├── login/           # Login page
│   │   ├── overview/        # Overview dashboard
│   │   ├── journey/         # Journey tracking
│   │   ├── analytics/       # Analytics view
│   │   ├── top-vehicles/    # Top performers
│   │   ├── admin/           # Admin panel
│   │   └── console/         # Developer console
│   ├── services/            # HTTP & business services
│   │   ├── auth.service.ts      # Authentication
│   │   ├── telemetry.service.ts # API calls
│   │   └── theme.service.ts     # Theme management
│   ├── models/              # TypeScript interfaces
│   │   └── telemetry.models.ts
│   └── app.routes.ts        # Routing configuration
└── styles.css               # Global styles
```

---

### 🧩 COMPONENTS

#### 1. **Landing Component** (`landing.component.ts`)
**Purpose**: First page users see

**Features:**
- Project introduction
- Feature highlights
- Call-to-action buttons (Login/Register)
- Responsive hero section

---

#### 2. **Login Component** (`login.component.ts`)
**Purpose**: User authentication

**Features:**
- Username/password form
- Role selection (User/Admin)
- Registration link
- Error handling and validation

**Functionality:**
```typescript
async onLogin() {
  const result = await this.authService.login(credentials);
  if (result.role === 'Admin') {
	this.router.navigate(['/admin']);
  } else {
	this.router.navigate(['/dashboard']);
  }
}
```

---

#### 3. **Dashboard Component** (`dashboard.component.ts`)
**Purpose**: Main application dashboard

**Features:**
- Vehicle list view
- Quick stats (total vehicles, active readings)
- Add new vehicle button
- Recent telemetry data

**Data Display:**
- Vehicle cards with status indicators
- Approval status badges
- Quick action buttons (View, Edit, Delete)

---

#### 4. **Overview Component** (`overview.component.ts`)
**Purpose**: System-wide statistics

**Features:**
- Total vehicles count
- Total readings count
- Active vehicles
- Performance metrics

---

#### 5. **Journey Component** (`journey.component.ts`)
**Purpose**: Vehicle journey tracking

**Features:**
- Route visualization
- GPS coordinate display
- Performance score calculation
- Distance traveled
- Max speed and temperature

**Calculations:**
```typescript
calculatePerformanceScore(journey: VehicleJourney): number {
  const speedScore = (journey.maxSpeed / 200) * 40;
  const tempScore = (journey.maxTemp < 100) ? 30 : 20;
  const pointsScore = (journey.totalPoints / 100) * 30;
  return speedScore + tempScore + pointsScore;
}
```

---

#### 6. **Analytics Component** (`analytics.component.ts`)
**Purpose**: Data visualization and insights

**Features:**
- Top speed chart
- Hourly temperature trends
- Performance rankings
- Interactive charts using Chart.js

---

#### 7. **Top Vehicles Component** (`top-vehicles.component.ts`)
**Purpose**: Display best performing vehicles

**Features:**
- Ranking system
- Peak speed display
- Average speed metrics
- Medal icons (🥇🥈🥉)

---

#### 8. **Admin Component** (`admin.component.ts`)
**Purpose**: Admin control panel

**Features:**
- Pending vehicle approvals
- User management
- System statistics
- Approve/reject vehicle registration

---

#### 9. **Navbar & Sidebar** (`layout/`)
**Purpose**: Navigation and branding

**Features:**
- Logo and branding
- Navigation menu
- Theme toggle (Light/Dark mode)
- User profile dropdown
- Logout functionality

---

### 🔌 SERVICES

#### 1. **AuthService** (`auth.service.ts`)
**Purpose**: Handle authentication state

**Key Properties:**
```typescript
userId: number | null
username: string | null
role: 'Admin' | 'User' | null
isAuthenticated: boolean
```

**Methods:**
- `login()` - Authenticate user
- `register()` - Create new account
- `logout()` - Clear session
- `isLoggedIn()` - Check auth status

---

#### 2. **TelemetryService** (`telemetry.service.ts`)
**Purpose**: Communicate with backend API

**HTTP Methods:**
- `getVehicles()` - Fetch vehicles
- `createVehicle()` - Add vehicle
- `updateVehicle()` - Edit vehicle
- `deleteVehicle()` - Remove vehicle
- `getReadings()` - Fetch telemetry
- `createReading()` - Add reading
- `getTopSpeed()` - Analytics data
- `getJourneys()` - Journey data

**API Configuration:**
```typescript
private apiUrl = 'https://localhost:7217/api';
```

---

#### 3. **ThemeService** (`theme.service.ts`)
**Purpose**: Dark/Light mode toggle

**Features:**
- Theme persistence (localStorage)
- Dynamic CSS class toggle
- Observable theme state

---

### 🎨 MODELS (TypeScript Interfaces)

```typescript
export interface Vehicle {
  id: number;
  name: string;
  model: string;
  type: string;
  isApproved: boolean;
  userId?: number;
}

export interface VehicleReading {
  id: number;
  vehicleId: number;
  timestamp: Date;
  speed: number | null;
  engineTemp: number | null;
  latitude: number | null;
  longitude: number | null;
  fuelLevel: number | null;
  rpm: number | null;
  distance: number | null;
}
```

---

## 🗄️ DATABASE SCHEMA

### Server: SQL Server (LTIN683122\SQLEXPRESS)
### Database Name: TelemetryDB

### Tables Structure

#### 1. **Users Table**
```sql
CREATE TABLE Users (
	Id INT PRIMARY KEY IDENTITY(1,1),
	Username NVARCHAR(50) NOT NULL UNIQUE,
	PasswordHash NVARCHAR(MAX) NOT NULL,
	Email NVARCHAR(100) NOT NULL,
	IsActive BIT DEFAULT 1,
	CreatedAt DATETIME2 NOT NULL
);
```

#### 2. **Admins Table**
```sql
CREATE TABLE Admins (
	Id INT PRIMARY KEY IDENTITY(1,1),
	Username NVARCHAR(50) NOT NULL UNIQUE,
	PasswordHash NVARCHAR(MAX) NOT NULL,
	Department NVARCHAR(100) NOT NULL,
	Permissions NVARCHAR(MAX) DEFAULT 'FullAccess',
	CreatedAt DATETIME2 NOT NULL
);
```

#### 3. **Vehicles Table**
```sql
CREATE TABLE Vehicles (
	Id INT PRIMARY KEY IDENTITY(1,1),
	Name NVARCHAR(100) NOT NULL,
	Model NVARCHAR(MAX),
	Type NVARCHAR(MAX) NOT NULL DEFAULT 'Car',
	IsApproved BIT DEFAULT 0,
	UserId INT NULL,
	CreatedAt DATETIME2 NOT NULL,
	FOREIGN KEY (UserId) REFERENCES Users(Id)
);
```

#### 4. **VehicleReadings Table**
```sql
CREATE TABLE VehicleReadings (
	Id INT PRIMARY KEY IDENTITY(1,1),
	VehicleId INT NOT NULL,
	Timestamp DATETIME2 NOT NULL,
	Speed FLOAT NULL,
	EngineTemp FLOAT NULL,
	Latitude FLOAT NULL,
	Longitude FLOAT NULL,
	FuelLevel FLOAT NULL,
	RPM FLOAT NULL,
	Distance FLOAT NULL,
	FOREIGN KEY (VehicleId) REFERENCES Vehicles(Id) ON DELETE CASCADE
);
```

### Entity Relationships

```
Users (1) ←→ (Many) Vehicles
Vehicles (1) ←→ (Many) VehicleReadings
```

**Key Constraints:**
- Cascade delete on VehicleReadings when Vehicle is deleted
- Unique username for Users and Admins
- Identity columns for auto-incrementing IDs

---

## ⚙️ KEY FEATURES

### 1. **Role-Based Access Control**
- **Admin**: Full system access, vehicle approval, user management
- **User**: View own vehicles (max 3), add readings, limited dashboard

### 2. **Vehicle Approval Workflow**
1. User registers a vehicle
2. Vehicle marked as "Pending Approval" (`IsApproved = false`)
3. Admin reviews pending vehicles
4. Admin approves/rejects
5. Approved vehicles appear in monitoring system

### 3. **Real-Time Telemetry Monitoring**
- Live sensor data collection
- Timestamp-based tracking
- Multi-parameter monitoring (Speed, Temp, GPS, Fuel, RPM, Distance)

### 4. **Analytics & Insights**
- Top performing vehicles
- Speed analysis
- Temperature trends
- Journey reconstruction
- Performance scoring

### 5. **Responsive Design**
- Mobile-first approach
- Adaptive layouts
- Touch-friendly interfaces
- Dark/Light theme toggle

### 6. **Data Seeding**
- Automatic sample data generation
- 5 pre-configured vehicles
- 250 realistic telemetry readings
- GPS coordinate simulation

---

## 🛠️ TECHNOLOGY STACK

### Backend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **.NET Core** | 10.0 | Backend framework |
| **ASP.NET Core Web API** | 10.0 | REST API |
| **Entity Framework Core** | 10.0 | ORM |
| **SQL Server** | Express | Database |
| **Swagger/OpenAPI** | 7.2.0 | API documentation |
| **BCrypt/SHA256** | Built-in | Password hashing |

### Frontend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Angular** | 19.0 | Frontend framework |
| **TypeScript** | 5.x | Programming language |
| **RxJS** | 7.8 | Reactive programming |
| **Chart.js** | 4.4 | Data visualization |
| **ng2-charts** | 6.0 | Angular Chart.js wrapper |
| **Angular Router** | 19.0 | Navigation |
| **HttpClient** | 19.0 | HTTP requests |

### Development Tools

- **Visual Studio 2026** - Backend IDE
- **Visual Studio Code** - Frontend IDE
- **SQL Server Management Studio** - Database management
- **Postman** - API testing
- **Git** - Version control

---

## 📡 API ENDPOINTS SUMMARY

### Authentication
- `POST /api/auth/register` - Register new user/admin
- `POST /api/auth/login` - Login

### Vehicles
- `GET /api/vehicles` - Get all vehicles
- `GET /api/vehicles/{id}` - Get single vehicle
- `POST /api/vehicles` - Create vehicle
- `PUT /api/vehicles/{id}` - Update vehicle
- `DELETE /api/vehicles/{id}` - Delete vehicle
- `GET /api/vehicles/pending` - Pending approvals (Admin)
- `PATCH /api/vehicles/{id}/approve` - Approve vehicle (Admin)

### Readings
- `GET /api/readings` - Get all readings
- `GET /api/readings/{vehicleId}` - Get readings for vehicle
- `POST /api/readings` - Add reading
- `DELETE /api/readings/{id}` - Delete reading

### Analytics
- `GET /api/analytics/top-speed` - Top 5 fastest vehicles
- `GET /api/analytics/hourly-temperature` - Temperature trends
- `GET /api/analytics/high-performance` - Performance rankings
- `GET /api/analytics/journeys/{vehicleId}` - Journey data

### Data Management
- `DELETE /api/datamanagement/clear-all` - Clear all data (Admin)
- `POST /api/datamanagement/seed` - Seed sample data (Admin)

### Vehicle Generator
- `POST /api/vehiclegenerator/generate` - Generate test vehicles

---

## 🚀 HOW TO RUN THE PROJECT

### Prerequisites
1. .NET 10 SDK
2. Node.js (for Angular)
3. SQL Server
4. Visual Studio 2026

### Backend Setup
```bash
cd TelemetryAPI/TelemetryAPI
dotnet restore
dotnet ef database update
dotnet run
```
**Backend runs on**: https://localhost:7217

### Frontend Setup
```bash
cd Frontend/TelemetryUI
npm install
npm run build
```
**Frontend is served from**: wwwroot folder

### Integrated Run
```bash
cd TelemetryAPI/TelemetryAPI
dotnet run
```
Opens browser automatically to frontend page!

---

## 📊 SAMPLE DATA

### Default Seeded Data

**Vehicles**: 5 pre-configured vehicles
- Toyota Camry 2022
- Honda Civic 2021
- Ford F-150 2023
- Chevrolet Bolt EV
- Tesla Model 3

**Readings**: 250 telemetry records
- Timestamps over 7 days
- Realistic speed ranges (0-180 km/h)
- Engine temps (70-110°C)
- GPS coordinates (simulated routes)
- Fuel levels (20-100%)
- RPM values (800-6000)
- Distance traveled (calculated)

---

## 🎓 PRESENTATION TIPS

### Key Points to Highlight

1. **Full-Stack Integration**: Seamless Angular + .NET Core architecture
2. **Real-World Application**: Practical fleet management solution
3. **Security**: Role-based access, password hashing, authentication
4. **Scalability**: RESTful API design, Entity Framework Core
5. **Modern UI**: Responsive, dark mode, interactive charts
6. **Database Design**: Normalized schema, relationships, constraints
7. **Code Quality**: Separation of concerns, service layer, DTOs

### Demo Flow Suggestion

1. Show **Landing Page** - Professional first impression
2. **Login** as Admin - Demonstrate authentication
3. **Admin Dashboard** - Show pending approvals
4. **Approve a Vehicle** - Workflow demonstration
5. **View Analytics** - Charts and insights
6. **Journey Tracking** - GPS and performance data
7. **Switch to User Role** - Show role-based restrictions
8. **Swagger Documentation** - API explorer

---

## 📈 FUTURE ENHANCEMENTS

- Real-time WebSocket notifications
- Mobile app (React Native/Flutter)
- Machine learning for predictive maintenance
- Advanced reporting (PDF export)
- Multi-language support
- Vehicle diagnostic alerts
- Driver behavior scoring
- Route optimization algorithms

---

## 👨‍💻 PROJECT STATISTICS

- **Total Files**: ~100+
- **Backend Lines of Code**: ~3000+
- **Frontend Lines of Code**: ~2500+
- **Database Tables**: 4
- **API Endpoints**: 25+
- **Frontend Components**: 15+
- **Services**: 5+
- **Models/DTOs**: 20+

---

## ✅ PROJECT COMPLETION CHECKLIST

✅ Database schema designed and migrated  
✅ Backend API with all CRUD operations  
✅ Authentication & authorization implemented  
✅ Frontend UI with all pages  
✅ Role-based access control  
✅ Vehicle approval workflow  
✅ Analytics and data visualization  
✅ Responsive design  
✅ Dark/Light theme  
✅ Sample data seeding  
✅ API documentation (Swagger)  
✅ Error handling  
✅ Database integrated (SQL Server)  
✅ Frontend-Backend integration complete  

---

## 📝 CONCLUSION

The Vehicle Telemetry Monitoring System is a production-ready, full-stack application demonstrating modern web development practices. It combines:

- **Robust Backend**: ASP.NET Core with clean architecture
- **Modern Frontend**: Angular with TypeScript
- **Reliable Database**: SQL Server with Entity Framework
- **Professional UI/UX**: Responsive and intuitive design
- **Security**: Authentication and authorization
- **Scalability**: RESTful API design

This project showcases proficiency in:
- Full-stack development
- Database design and management
- API development and documentation
- Frontend frameworks and reactive programming
- Software architecture patterns
- Version control and deployment

---

**Project Status**: ✅ COMPLETED & PRODUCTION READY

**Documentation Version**: 1.0  
**Last Updated**: May 21, 2026  
**Author**: Development Team

---

