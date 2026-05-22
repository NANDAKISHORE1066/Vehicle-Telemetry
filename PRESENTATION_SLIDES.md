# 🚗 VEHICLE TELEMETRY MONITORING SYSTEM
## Presentation Slides (2-4 Pages)

---

## SLIDE 1: PROJECT OVERVIEW 🎯

### What is this project?

A **Full-Stack Web Application** for monitoring and analyzing vehicle telemetry data in real-time.

### Problem Statement
- Fleet managers need real-time vehicle monitoring
- Vehicle owners want performance tracking
- Need centralized system for vehicle health diagnostics

### Solution
**Vehicle Telemetry Monitoring System** - A comprehensive platform that:
- ✅ Tracks vehicle performance metrics
- ✅ Provides real-time telemetry data
- ✅ Generates analytics and insights
- ✅ Manages users and vehicles with role-based access

---

### Key Metrics

| Metric | Value |
|--------|-------|
| **Total Code Lines** | 5,500+ |
| **API Endpoints** | 25+ |
| **Database Tables** | 4 |
| **Frontend Components** | 15+ |
| **Technology Stack** | Angular + .NET Core + SQL Server |

---

### System Architecture (High-Level)

```
┌─────────────────────────────────────────────┐
│         FRONTEND (Angular 19)               │
│  📱 Responsive UI | 🎨 Dark/Light Theme     │
│  📊 Charts & Analytics | 🗺️ GPS Tracking    │
└──────────────┬──────────────────────────────┘
			   │ REST API (HTTPS)
			   ▼
┌─────────────────────────────────────────────┐
│      BACKEND (ASP.NET Core 10 Web API)      │
│  🔐 Authentication | 📡 REST Endpoints      │
│  ⚙️ Business Logic | 🛡️ Authorization       │
└──────────────┬──────────────────────────────┘
			   │ Entity Framework Core
			   ▼
┌─────────────────────────────────────────────┐
│        DATABASE (SQL Server Express)        │
│  👥 Users/Admins | 🚗 Vehicles              │
│  📊 Telemetry Readings | 🔗 Relationships   │
└─────────────────────────────────────────────┘
```

[**IMAGE PLACEHOLDER**: Screenshot of Landing Page]

---

## SLIDE 2: BACKEND ARCHITECTURE 🔧

### Technology Stack

**Core Framework**: ASP.NET Core 10.0 Web API  
**Database**: SQL Server (LTIN683122\SQLEXPRESS)  
**ORM**: Entity Framework Core 10.0  
**Documentation**: Swagger/OpenAPI 7.2

---

### Database Schema

#### **4 Main Tables:**

**1. Users Table** 👤
```
- Id (Primary Key)
- Username (Unique)
- PasswordHash
- Email
- IsActive
- CreatedAt
```

**2. Admins Table** 👨‍💼
```
- Id (Primary Key)
- Username (Unique)
- PasswordHash
- Department
- Permissions
- CreatedAt
```

**3. Vehicles Table** 🚗
```
- Id (Primary Key)
- Name
- Model
- Type (Car/Bike/Truck/Bus/Van)
- IsApproved
- UserId (Foreign Key → Users)
- CreatedAt
```

**4. VehicleReadings Table** 📊
```
- Id (Primary Key)
- VehicleId (Foreign Key → Vehicles)
- Timestamp
- Speed, EngineTemp
- Latitude, Longitude
- FuelLevel, RPM, Distance
```

---

### Entity Relationships

```
┌─────────┐          ┌──────────┐          ┌──────────────────┐
│  Users  │──(1:N)──→│ Vehicles │──(1:N)──→│ VehicleReadings  │
└─────────┘          └──────────┘          └──────────────────┘
	 ↑
	 │ Max 3 vehicles per user
	 │ Cascade delete on readings
```

[**IMAGE PLACEHOLDER**: ER Diagram of Database]

---

### Backend Controllers & Services

#### **6 Controllers (API Endpoints):**

**1. AuthController** 🔐
- POST `/api/auth/register` - User/Admin registration
- POST `/api/auth/login` - Authentication
- **Features**: Password hashing (SHA256), role-based auth

**2. VehiclesController** 🚗
- GET `/api/vehicles` - List all vehicles
- POST `/api/vehicles` - Create vehicle
- PUT/DELETE `/api/vehicles/{id}` - Update/Delete
- PATCH `/api/vehicles/{id}/approve` - Admin approval
- **Business Rules**: 
  - Users limited to 3 vehicles
  - New vehicles need admin approval
  - Role-based filtering

**3. ReadingsController** 📊
- GET `/api/readings` - Fetch telemetry data
- POST `/api/readings` - Add new reading
- **Data Captured**: Speed, Engine Temp, GPS, Fuel, RPM, Distance

**4. AnalyticsController** 📈
- GET `/api/analytics/top-speed` - Fastest vehicles
- GET `/api/analytics/hourly-temperature` - Temp trends
- GET `/api/analytics/high-performance` - Rankings
- GET `/api/analytics/journeys/{id}` - Journey tracking

**5. DataManagementController** ⚙️
- DELETE `/api/datamanagement/clear-all` - Clear database
- POST `/api/datamanagement/seed` - Seed sample data

**6. VehicleGeneratorController** 🎲
- POST `/api/vehiclegenerator/generate` - Generate test data

---

#### **3 Key Services (Business Logic):**

**1. AuthService** 🔐
```csharp
- Task<LoginResponse?> Login(LoginRequest)
- Task<object?> Register(RegisterRequest)
- string HashPassword(string password)
- bool VerifyPassword(string password, string hash)
```
**Purpose**: Handles authentication, password security

**2. VehicleGeneratorService** 🎲
```csharp
- Task GenerateVehiclesAndReadings(int count)
- VehicleReading GenerateRealisticReading(...)
```
**Purpose**: Creates realistic test data with GPS routes

**3. VehicleService** (Implicit via Controller)
**Purpose**: CRUD operations, approval workflow

[**IMAGE PLACEHOLDER**: Swagger API Documentation Screenshot]

---

### API Response Example

**POST /api/auth/login**
```json
Request:
{
  "username": "john_doe",
  "password": "securepass123"
}

Response:
{
  "userId": 5,
  "username": "john_doe",
  "role": "User",
  "message": "Login successful"
}
```

**GET /api/vehicles**
```json
Response:
[
  {
	"id": 1,
	"name": "Toyota Camry",
	"model": "2022",
	"type": "Car",
	"isApproved": true,
	"userId": 5,
	"createdAt": "2026-05-21T10:30:00Z"
  }
]
```

---

## SLIDE 3: FRONTEND ARCHITECTURE 🎨

### Technology Stack

**Framework**: Angular 19 (Standalone Components)  
**Language**: TypeScript 5.x  
**Charts**: Chart.js 4.4 + ng2-charts 6.0  
**Reactive**: RxJS 7.8  
**Styling**: CSS3 with responsive design

---

### Frontend Structure

```
Frontend/TelemetryUI/
├── components/
│   ├── dashboard/           # Main dashboard view
│   └── layout/
│       ├── navbar/          # Top navigation bar
│       ├── sidebar/         # Side menu
│       └── theme-toggle/    # Dark/Light switch
├── pages/
│   ├── landing/             # Landing page
│   ├── login/               # Authentication
│   ├── overview/            # System overview
│   ├── journey/             # Vehicle journey view
│   ├── analytics/           # Charts & graphs
│   ├── top-vehicles/        # Performance rankings
│   ├── admin/               # Admin control panel
│   └── console/             # Developer console
├── services/
│   ├── auth.service.ts      # Authentication logic
│   ├── telemetry.service.ts # API communication
│   └── theme.service.ts     # Theme management
└── models/
	└── telemetry.models.ts  # TypeScript interfaces
```

---

### 15+ Components Overview

#### **Page Components:**

**1. Landing Page** 🏠
- Hero section with project intro
- Feature highlights
- Call-to-action buttons
- Responsive design

**2. Login Page** 🔐
- Username/Password form
- Role selection
- Register link
- Error handling

**3. Dashboard** 📊
- Vehicle cards grid
- Quick statistics
- Add vehicle button
- Status indicators (Approved/Pending)

**4. Overview** 📈
- Total vehicles count
- Total readings count
- Active vehicles status
- System health metrics

**5. Journey View** 🗺️
- Vehicle route display
- GPS coordinates list
- Performance score
- Max speed & temperature
- Distance traveled

**6. Analytics** 📊
- Top speed chart (Bar chart)
- Temperature trends (Line chart)
- Performance rankings
- Interactive tooltips

**7. Top Vehicles** 🏆
- Ranking list (1-5)
- Medal icons (🥇🥈🥉)
- Peak speed display
- Average speed metrics

**8. Admin Panel** 👨‍💼
- Pending approvals list
- Approve/Reject buttons
- User management
- System controls

[**IMAGE PLACEHOLDER**: Dashboard Screenshot]
[**IMAGE PLACEHOLDER**: Analytics Page with Charts]

---

### Key Services (Frontend)

#### **1. AuthService** 🔐
```typescript
export class AuthService {
  userId: number | null;
  username: string | null;
  role: 'Admin' | 'User' | null;

  async login(credentials): Promise<LoginResponse>
  async register(userData): Promise<any>
  logout(): void
  isLoggedIn(): boolean
}
```
**Purpose**: Manages authentication state, session storage

---

#### **2. TelemetryService** 📡
```typescript
export class TelemetryService {
  private apiUrl = 'https://localhost:7217/api';

  // Vehicle operations
  getVehicles(): Observable<Vehicle[]>
  createVehicle(vehicle: VehicleCreateDto): Observable<Vehicle>
  updateVehicle(id, vehicle): Observable<Vehicle>
  deleteVehicle(id): Observable<void>

  // Readings operations
  getReadings(vehicleId): Observable<VehicleReading[]>
  createReading(reading): Observable<VehicleReading>

  // Analytics
  getTopSpeed(): Observable<TopSpeedVehicle[]>
  getJourneys(vehicleId): Observable<VehicleJourney>
}
```
**Purpose**: HTTP communication with backend API

---

#### **3. ThemeService** 🎨
```typescript
export class ThemeService {
  private currentTheme = 'light';

  toggleTheme(): void
  isDarkMode(): boolean
  saveTheme(): void
  loadTheme(): void
}
```
**Purpose**: Dark/Light mode toggle with localStorage persistence

[**IMAGE PLACEHOLDER**: Dark Mode vs Light Mode Comparison]

---

### TypeScript Models (Data Structures)

```typescript
export interface Vehicle {
  id: number;
  name: string;
  model: string;
  type: string; // 'Car' | 'Bike' | 'Truck' | 'Bus' | 'Van'
  isApproved: boolean;
  userId?: number;
  createdAt?: Date;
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

export interface VehicleJourney {
  vehicleId: number;
  vehicleName: string;
  points: VehicleReading[];
  totalPoints: number;
  maxSpeed: number;
  maxTemp: number;
  totalDistance: number;
  performanceScore?: number;
}
```

---

### Routing Configuration

```typescript
export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'overview', component: OverviewComponent },
  { path: 'journey', component: JourneyComponent },
  { path: 'analytics', component: AnalyticsComponent },
  { path: 'top-vehicles', component: TopVehiclesComponent },
  { path: 'admin', component: AdminComponent },
  { path: '**', redirectTo: '' }
];
```

**Navigation Flow:**
1. Landing → Login
2. Login (User) → Dashboard
3. Login (Admin) → Admin Panel
4. Dashboard → Overview/Journey/Analytics/Top Vehicles

---

### UI Features

✅ **Responsive Design** - Mobile, Tablet, Desktop  
✅ **Dark/Light Theme** - User preference saved  
✅ **Real-time Updates** - RxJS Observables  
✅ **Form Validation** - Angular Forms  
✅ **Error Handling** - User-friendly messages  
✅ **Loading States** - Spinners and indicators  
✅ **Interactive Charts** - Hover tooltips, legends  
✅ **Role-Based UI** - Different views for Admin/User  

[**IMAGE PLACEHOLDER**: Mobile Responsive View]

---

## SLIDE 4: KEY FEATURES & WORKFLOW 🚀

### Role-Based Access Control 🔐

#### **Admin Role** 👨‍💼
**Full System Access:**
- ✅ View all vehicles (any user)
- ✅ Approve/Reject vehicle registrations
- ✅ Access all telemetry readings
- ✅ System management (clear data, seed data)
- ✅ User management capabilities
- ✅ Full CRUD operations

**Admin Workflow:**
```
Login → Admin Panel → View Pending Approvals 
	 → Approve Vehicle → Access Analytics
```

---

#### **User Role** 👤
**Limited Access:**
- ✅ Register up to 3 vehicles
- ✅ View only owned vehicles
- ✅ Add telemetry readings for owned vehicles
- ✅ View analytics for owned vehicles
- ❌ Cannot approve vehicles
- ❌ Cannot view other users' vehicles

**User Workflow:**
```
Login → Dashboard → Add Vehicle (Pending) 
	 → Wait for Admin Approval 
	 → View Approved Vehicle → Add Readings
```

[**IMAGE PLACEHOLDER**: Admin vs User UI Comparison]

---

### Vehicle Approval Workflow 📋

**Step-by-Step Process:**

```
┌──────────────────────────────────────────────────────┐
│ 1. USER: Register New Vehicle                       │
│    - Fill form (Name, Model, Type)                  │
│    - Submit → Status: "Pending Approval"            │
└────────────────┬─────────────────────────────────────┘
				 │
				 ▼
┌──────────────────────────────────────────────────────┐
│ 2. SYSTEM: Store in Database                        │
│    - Vehicle saved with IsApproved = false          │
│    - UserId linked to owner                         │
└────────────────┬─────────────────────────────────────┘
				 │
				 ▼
┌──────────────────────────────────────────────────────┐
│ 3. ADMIN: Review Pending Vehicles                   │
│    - View pending list in Admin Panel               │
│    - Check vehicle details                          │
└────────────────┬─────────────────────────────────────┘
				 │
		┌────────┴────────┐
		▼                 ▼
┌──────────────┐   ┌──────────────┐
│ 4a. APPROVE  │   │ 4b. REJECT   │
│ IsApproved=  │   │ Delete from  │
│ true         │   │ database     │
└──────┬───────┘   └──────────────┘
	   │
	   ▼
┌──────────────────────────────────────────────────────┐
│ 5. USER: Access Approved Vehicle                    │
│    - Vehicle visible in dashboard                   │
│    - Can add telemetry readings                     │
│    - Monitoring begins                              │
└──────────────────────────────────────────────────────┘
```

**Business Rules:**
- ✅ Users can register max 3 vehicles
- ✅ All new vehicles start as "Pending"
- ✅ Only admins can approve
- ✅ Approved vehicles enter monitoring system

---

### Telemetry Data Collection 📊

**Data Points Captured:**

| Parameter | Unit | Range | Example |
|-----------|------|-------|---------|
| **Speed** | km/h | 0-220 | 85.5 |
| **Engine Temp** | °C | 70-120 | 92.3 |
| **Latitude** | Decimal | -90 to 90 | 40.7128 |
| **Longitude** | Decimal | -180 to 180 | -74.0060 |
| **Fuel Level** | % | 0-100 | 65.2 |
| **RPM** | rev/min | 0-7000 | 3200 |
| **Distance** | meters | 0-∞ | 15420.5 |
| **Timestamp** | DateTime | - | 2026-05-21 10:30:15 |

**Collection Frequency:**
- Real-time streaming (continuous)
- Sample rate: ~1 reading per second
- Stored with microsecond precision timestamps

---

### Analytics & Insights 📈

#### **1. Top Speed Analysis** 🏁
**Purpose**: Identify fastest vehicles

**Calculation:**
```sql
SELECT TOP 5 
	VehicleId, 
	VehicleName, 
	MAX(Speed) as PeakSpeed,
	AVG(Speed) as AvgSpeed
FROM VehicleReadings
GROUP BY VehicleId
ORDER BY PeakSpeed DESC
```

**Visualization**: Bar chart with speed comparisons

---

#### **2. Temperature Trends** 🌡️
**Purpose**: Monitor engine health

**Calculation:**
```sql
SELECT 
	DATEPART(HOUR, Timestamp) as Hour,
	AVG(EngineTemp) as AvgTemp,
	MAX(EngineTemp) as MaxTemp
FROM VehicleReadings
GROUP BY DATEPART(HOUR, Timestamp)
ORDER BY Hour
```

**Visualization**: Line chart (24-hour view)

**Alerts:**
- ⚠️ Yellow alert: Temp > 100°C
- 🔴 Red alert: Temp > 110°C

---

#### **3. Performance Scoring** ⭐
**Purpose**: Rank vehicle performance

**Formula:**
```typescript
performanceScore = 
	(maxSpeed / 200) * 40       // Speed component (40%)
  + (maxTemp < 100 ? 30 : 20)   // Temp component (30%)
  + (totalPoints / 100) * 30    // Data points component (30%)
```

**Rating Scale:**
- 🟢 Excellent: 80-100
- 🟡 Good: 60-79
- 🟠 Average: 40-59
- 🔴 Poor: 0-39

---

#### **4. Journey Tracking** 🗺️
**Purpose**: Reconstruct vehicle routes

**Data Visualization:**
- GPS coordinates list
- Route points with timestamps
- Distance calculation between points
- Speed changes along route
- Temperature variations

**Calculations:**
```typescript
// Distance between two GPS points (Haversine formula)
distance = 2 * R * asin(sqrt(
	sin²((lat2-lat1)/2) + 
	cos(lat1) * cos(lat2) * sin²((lon2-lon1)/2)
))

// Total journey distance
totalDistance = Σ(distance between consecutive points)
```

[**IMAGE PLACEHOLDER**: Journey Map with GPS Points]

---

### Sample Data (Seeded on Startup) 🎲

**5 Pre-configured Vehicles:**
1. **Toyota Camry 2022** (Car)
2. **Honda Civic 2021** (Car)
3. **Ford F-150 2023** (Truck)
4. **Chevrolet Bolt EV** (Car)
5. **Tesla Model 3** (Car)

**250 Telemetry Readings:**
- 50 readings per vehicle
- Timestamp range: Last 7 days
- Realistic data patterns:
  - Speed: Highway (80-120 km/h), City (20-60 km/h)
  - Engine Temp: Normal range (85-105°C)
  - GPS: Simulated routes (New York area)
  - Fuel: Decreasing trend (100% → 20%)
  - RPM: Correlated with speed

---

### Security Features 🛡️

**1. Password Security**
- SHA256 hashing algorithm
- Salted passwords
- No plaintext storage

**2. Authentication**
- Session-based authentication
- UserId + Role stored in localStorage
- Token validation on each request

**3. Authorization**
- Role-based endpoint protection
- User ownership verification
- Admin-only operations

**4. Input Validation**
- Server-side validation
- Client-side validation (Angular Forms)
- SQL injection prevention (EF Core parameterized queries)

**5. CORS Configuration**
- Allowed origins: Frontend domain
- Secure headers
- HTTPS enforcement

[**IMAGE PLACEHOLDER**: Security Flow Diagram]

---

### Technology Highlights 💡

#### **Backend Excellence:**
✅ Clean Architecture (Controllers → Services → Data)  
✅ Entity Framework Core (Code-First approach)  
✅ Async/Await pattern for performance  
✅ Swagger for API documentation  
✅ Dependency Injection  
✅ RESTful API design principles  

#### **Frontend Excellence:**
✅ Standalone Components (Angular 19 best practice)  
✅ Reactive Programming (RxJS)  
✅ TypeScript strict mode  
✅ Responsive CSS (Mobile-first)  
✅ Component reusability  
✅ Lazy loading for performance  

#### **Database Excellence:**
✅ Normalized schema (3NF)  
✅ Proper indexing (Username unique indexes)  
✅ Foreign key constraints  
✅ Cascade delete policies  
✅ Entity Framework Migrations  

---

## PROJECT METRICS & ACHIEVEMENTS 🏆

### Development Statistics

| Metric | Count |
|--------|-------|
| **Total Project Files** | 100+ |
| **Backend C# Code** | ~3,000 lines |
| **Frontend TS Code** | ~2,500 lines |
| **API Endpoints** | 25+ |
| **Database Tables** | 4 |
| **Entity Relationships** | 3 |
| **Frontend Components** | 15+ |
| **Services** | 5+ |
| **Models/DTOs** | 20+ |
| **Migrations** | 1 (consolidated) |

---

### Features Implemented ✅

✅ User registration & authentication  
✅ Admin panel with approval workflow  
✅ Vehicle CRUD operations  
✅ Telemetry data collection  
✅ Real-time dashboard  
✅ Analytics & charts  
✅ Journey tracking with GPS  
✅ Performance scoring  
✅ Dark/Light theme  
✅ Responsive design  
✅ Role-based access control  
✅ API documentation (Swagger)  
✅ Database seeding  
✅ Error handling  
✅ Frontend-Backend integration  

---

### Testing & Quality Assurance

**Backend Testing:**
- ✅ Database connection test
- ✅ API endpoint testing (Swagger)
- ✅ Authentication flow verified
- ✅ CRUD operations validated

**Frontend Testing:**
- ✅ Component rendering verified
- ✅ Service integration tested
- ✅ Routing functionality confirmed
- ✅ Responsive design validated

**Integration Testing:**
- ✅ End-to-end user flow tested
- ✅ Admin workflow validated
- ✅ Data flow verified (Frontend → Backend → Database)

---

## DEMO WALKTHROUGH 🎬

### Suggested Presentation Flow:

**1. Introduction (30 seconds)**
- Show landing page
- Explain project purpose

**2. User Journey (2 minutes)**
- Register as User
- Add vehicle (pending status)
- Show limitation (max 3 vehicles)

**3. Admin Journey (2 minutes)**
- Login as Admin
- View pending vehicles
- Approve vehicle
- Show admin dashboard

**4. Data Visualization (2 minutes)**
- Navigate to Analytics
- Show charts (Top Speed, Temperature)
- Display Journey tracking
- Performance rankings

**5. Technical Architecture (1 minute)**
- Show Swagger API documentation
- Quick overview of database tables
- Mention technology stack

**6. Key Features Highlight (1 minute)**
- Role-based access
- Real-time telemetry
- Dark/Light theme
- Responsive design

**7. Q&A**

---

### Sample Demo Scripts

**User Registration:**
```
"Let me show you how a vehicle owner registers their car.
First, they create an account... [fill form]
Now they can add their vehicle... [enter details]
Notice the vehicle is marked as 'Pending Approval' - 
this is because all vehicles need admin verification."
```

**Admin Approval:**
```
"Now switching to the admin view... [login as admin]
Here we see pending vehicle approvals... [show list]
The admin reviews the details and clicks 'Approve'...
[approve action] Now the vehicle is active in the system!"
```

**Analytics:**
```
"The system generates powerful insights... [navigate to analytics]
This chart shows our top 5 fastest vehicles...
This line graph displays temperature trends over 24 hours...
And here we can see performance rankings with scores."
```

[**IMAGE PLACEHOLDER**: Video Demo Thumbnail]

---

## CONCLUSION & FUTURE SCOPE 🚀

### Project Achievements

✅ **Full-Stack Development**: Complete Angular + .NET Core application  
✅ **Database Design**: Well-structured SQL Server schema  
✅ **Modern UI/UX**: Responsive, intuitive interface  
✅ **Security**: Authentication & authorization implemented  
✅ **Scalability**: RESTful API with clean architecture  
✅ **Documentation**: Comprehensive API docs with Swagger  

---

### Future Enhancements

**Phase 2 Features:**
1. 🔔 **Real-time Notifications** - WebSocket for live alerts
2. 📱 **Mobile App** - React Native or Flutter companion app
3. 🤖 **Machine Learning** - Predictive maintenance using ML models
4. 📄 **PDF Reports** - Export analytics as PDF documents
5. 🌍 **Map Integration** - Google Maps API for route visualization
6. 📧 **Email Alerts** - Automated notifications for critical events
7. 🔊 **Voice Commands** - Voice-activated vehicle queries
8. 🧮 **Advanced Analytics** - Fuel efficiency, cost analysis

**Phase 3 Features:**
1. 🚦 **Traffic Integration** - Real-time traffic data
2. 🏢 **Multi-tenant Support** - Enterprise fleet management
3. 🔌 **IoT Integration** - Direct vehicle sensor connection
4. 📊 **Business Intelligence** - Power BI dashboards
5. 🌐 **Multi-language Support** - Internationalization

---

### Technical Improvements

**Performance Optimization:**
- Redis caching layer
- Database query optimization
- CDN for static assets
- Lazy loading components

**Security Enhancements:**
- JWT token authentication
- OAuth2 integration
- Rate limiting
- API versioning

**DevOps:**
- CI/CD pipeline (GitHub Actions)
- Docker containerization
- Azure/AWS deployment
- Automated testing

---

## THANK YOU! 🙏

### Contact Information

**Project Repository**: [GitHub - TelemetryAPI](https://github.com/2489351_cgcp/TelemetryAPI)

**Technologies Used:**
- Backend: ASP.NET Core 10, Entity Framework Core 10, SQL Server
- Frontend: Angular 19, TypeScript, Chart.js, RxJS
- Tools: Visual Studio 2026, SQL Server Management Studio, Git

---

**Questions? Comments? Feedback?**

---

## APPENDIX: QUICK REFERENCE 📚

### API Endpoints Quick Reference

| Endpoint | Method | Description | Auth |
|----------|--------|-------------|------|
| `/api/auth/register` | POST | Register user/admin | ❌ |
| `/api/auth/login` | POST | Login | ❌ |
| `/api/vehicles` | GET | List vehicles | ✅ |
| `/api/vehicles` | POST | Create vehicle | ✅ |
| `/api/vehicles/{id}` | GET | Get vehicle | ✅ |
| `/api/vehicles/{id}` | PUT | Update vehicle | ✅ |
| `/api/vehicles/{id}` | DELETE | Delete vehicle | ✅ |
| `/api/vehicles/pending` | GET | Pending approvals | 👨‍💼 |
| `/api/vehicles/{id}/approve` | PATCH | Approve vehicle | 👨‍💼 |
| `/api/readings` | GET | List readings | ✅ |
| `/api/readings` | POST | Add reading | ✅ |
| `/api/analytics/top-speed` | GET | Top 5 fastest | ✅ |
| `/api/analytics/hourly-temperature` | GET | Temp trends | ✅ |
| `/api/analytics/high-performance` | GET | Performance ranks | ✅ |
| `/api/analytics/journeys/{id}` | GET | Journey data | ✅ |

**Legend**: ❌ No auth | ✅ User/Admin | 👨‍💼 Admin only

---

### Database Connection String

```
Server=LTIN683122\SQLEXPRESS;
Database=TelemetryDB;
Trusted_Connection=true;
TrustServerCertificate=true
```

---

### Running the Project

```bash
# Backend
cd TelemetryAPI/TelemetryAPI
dotnet restore
dotnet ef database update
dotnet run

# Access
Frontend: https://localhost:7217
API: https://localhost:7217/api
Swagger: https://localhost:7217/swagger
```

---

**End of Presentation** ✅

