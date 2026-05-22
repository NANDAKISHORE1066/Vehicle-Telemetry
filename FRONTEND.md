# 🎨 Vehicle Monitoring System - Frontend Documentation

## 📋 Overview

The VMS frontend is a modern **Angular 19** single-page application (SPA) that provides real-time vehicle telemetry monitoring, analytics, and fleet management capabilities.

---

## 🛠️ Technology Stack

### Core Technologies
- **Angular 19** - Latest Angular framework with standalone components
- **TypeScript 5.6** - Type-safe development
- **RxJS 7.8** - Reactive programming for API calls
- **Chart.js 4.4** - Data visualization
- **ng2-charts 6.0** - Angular wrapper for Chart.js

### Why Angular 19?
- ✅ **Standalone Components** - No NgModule boilerplate
- ✅ **Signals** - Modern reactivity system
- ✅ **Enhanced Performance** - Faster rendering and smaller bundles
- ✅ **TypeScript** - Type safety and better IDE support
- ✅ **Rich Ecosystem** - Extensive libraries and tooling

---

## 🏗️ Architecture

### Application Structure
```
Frontend/TelemetryUI/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── navbar.component.ts         # Top navigation bar
│   │   │   ├── sidebar.component.ts        # Side navigation menu
│   │   │   └── theme-toggle.component.ts   # Dark/Light theme switcher
│   │   ├── pages/
│   │   │   ├── landing.component.ts        # Landing/Home page
│   │   │   ├── login.component.ts          # Authentication page
│   │   │   ├── dashboard.component.ts      # Main dashboard
│   │   │   ├── overview.component.ts       # Fleet overview
│   │   │   ├── journey.component.ts        # Journey tracking
│   │   │   ├── analytics.component.ts      # Analytics & charts
│   │   │   ├── admin.component.ts          # Admin panel
│   │   │   ├── console.component.ts        # Console/Logs
│   │   │   └── top-vehicles.component.ts   # Top performers
│   │   ├── services/
│   │   │   ├── telemetry.service.ts        # API communication
│   │   │   ├── auth.service.ts             # Authentication
│   │   │   └── theme.service.ts            # Theme management
│   │   ├── models/
│   │   │   └── telemetry.models.ts         # TypeScript interfaces
│   │   ├── guards/
│   │   │   └── auth.guard.ts               # Route protection
│   │   ├── app.component.ts                # Root component
│   │   ├── app.config.ts                   # App configuration
│   │   └── app.routes.ts                   # Routing configuration
│   ├── index.html                          # HTML entry point
│   └── styles.css                          # Global styles
├── angular.json                            # Angular configuration
├── package.json                            # Dependencies
└── tsconfig.json                           # TypeScript configuration
```

---

## 🎨 Features & Components

### 1. **Landing Page** (`landing.component.ts`)
- Welcome screen with feature highlights
- Call-to-action to dashboard
- Modern gradient design

### 2. **Authentication** (`login.component.ts`)
- User login form
- JWT token management
- Route protection via AuthGuard

### 3. **Dashboard** (`dashboard.component.ts`)
- Overview of vehicle fleet
- Key metrics and statistics
- Quick access to all features

### 4. **Overview** (`overview.component.ts`)
- Fleet-wide statistics
- Vehicle status cards
- Real-time updates

### 5. **Journey Tracking** (`journey.component.ts`)
- Individual vehicle telemetry
- Route visualization
- Performance metrics per journey

### 6. **Analytics** (`analytics.component.ts`)
- Interactive charts (Chart.js)
- Fuel consumption analysis
- Speed distribution
- Temperature trends
- RPM analysis

### 7. **Admin Panel** (`admin.component.ts`)
- Vehicle management (CRUD operations)
- Add new vehicles
- Delete vehicles
- Search and filter capabilities

### 8. **Console** (`console.component.ts`)
- System logs
- Debug information
- Real-time event monitoring

### 9. **Top Vehicles** (`top-vehicles.component.ts`)
- Performance rankings
- Best fuel efficiency
- Highest speeds
- Top performers

---

## 🔌 API Integration

### TelemetryService (`telemetry.service.ts`)

The main service for communicating with the backend API:

```typescript
export class TelemetryService {
  private apiUrl = 'https://localhost:7217/api';

  // Vehicle operations
  getVehicles(): Observable<Vehicle[]>
  getVehicle(id: number): Observable<Vehicle>
  createVehicle(vehicle: any): Observable<Vehicle>
  deleteVehicle(id: number): Observable<void>

  // Readings operations
  getReadings(): Observable<Reading[]>
  getReadingsByVehicleId(id: number): Observable<Reading[]>
  getLatestReadings(): Observable<Reading[]>
}
```

### AuthService (`auth.service.ts`)

Handles authentication and token management:

```typescript
export class AuthService {
  login(credentials: any): Observable<AuthResponse>
  logout(): void
  isAuthenticated(): boolean
  getToken(): string | null
}
```

---

## 🎨 Styling & Theming

### Theme System
- **Dark Theme** (default) - Modern dark UI
- **Light Theme** - Optional light mode
- CSS variables for easy customization
- Smooth transitions between themes

### Responsive Design
- Mobile-first approach
- Breakpoints: 768px, 1024px, 1440px
- Flexible grid layouts
- Touch-friendly controls

### Design Principles
- **Glass-morphism** effects
- **Gradient** accents
- **Smooth animations**
- **Consistent spacing**
- **Accessible color contrasts**

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Angular CLI: `npm install -g @angular/cli`

### Installation

1. **Navigate to frontend directory:**
   ```bash
   cd TelemetryAPI/Frontend/TelemetryUI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run development server:**
   ```bash
   npm start
   # or
   ng serve
   ```

4. **Open browser:**
   ```
   http://localhost:4200/
   ```

### Build for Production

```bash
ng build --configuration production
```

Output will be in `dist/` folder.

---

## 🔧 Configuration

### Environment Variables
Currently using hardcoded API URL. For production, configure in `environment.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-api-domain.com/api'
};
```

### API Base URL
Update in `telemetry.service.ts`:
```typescript
private apiUrl = 'https://localhost:7217/api';
```

---

## 📱 Routing

### Route Configuration (`app.routes.ts`)

```typescript
export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  { path: 'overview', component: OverviewComponent },
  { path: 'journey', component: JourneyComponent },
  { path: 'analytics', component: AnalyticsComponent },
  { path: 'admin', component: AdminComponent },
  { path: 'console', component: ConsoleComponent },
  { path: 'top-vehicles', component: TopVehiclesComponent }
];
```

### Route Guards
`AuthGuard` protects routes that require authentication.

---

## 🧩 Key Components Breakdown

### Navbar Component
- **Purpose:** Top navigation bar
- **Features:** Logo, page title, theme toggle
- **Responsive:** Hamburger menu on mobile

### Sidebar Component
- **Purpose:** Main navigation menu
- **Features:** Route links with icons
- **State:** Active route highlighting

### Theme Toggle Component
- **Purpose:** Switch between dark/light themes
- **Storage:** Saves preference to localStorage
- **Icon:** Sun/Moon toggle

---

## 📊 Data Flow

```
┌──────────────┐
│   Component  │
└──────┬───────┘
       │ 1. Call service method
       ▼
┌──────────────┐
│   Service    │ (TelemetryService)
└──────┬───────┘
       │ 2. HTTP Request
       ▼
┌──────────────┐
│  Backend API │ (https://localhost:7217/api)
└──────┬───────┘
       │ 3. JSON Response
       ▼
┌──────────────┐
│   Service    │ (Observable stream)
└──────┬───────┘
       │ 4. Subscribe & Update UI
       ▼
┌──────────────┐
│   Component  │ (Template renders data)
└──────────────┘
```

---

## 🐛 Development Notes

### Common Issues & Solutions

**Issue:** Port 4200 already in use  
**Solution:** Stop existing Angular dev server or change port:
```bash
ng serve --port 4201
```

**Issue:** CORS errors  
**Solution:** Ensure backend has CORS policy configured for `http://localhost:4200`

**Issue:** API connection refused  
**Solution:** Verify backend is running on https://localhost:7217

---

## 📈 Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Progressive Web App (PWA) support
- [ ] Advanced filtering and sorting
- [ ] Export data to CSV/PDF
- [ ] User profile management
- [ ] Multi-language support (i18n)
- [ ] Map integration for GPS tracking
- [ ] Push notifications
- [ ] Offline mode support

---

## 🔒 Security

- **Authentication:** JWT tokens stored in localStorage
- **Route Protection:** AuthGuard prevents unauthorized access
- **HTTPS:** All API calls use HTTPS
- **Input Validation:** Form validation on all inputs
- **XSS Prevention:** Angular sanitizes templates automatically

---

## 📝 Testing

### Unit Tests
```bash
ng test
```

### E2E Tests
```bash
ng e2e
```

### Linting
```bash
ng lint
```

---

## 🤝 Contributing

When adding new features:
1. Create feature branch
2. Follow Angular style guide
3. Use standalone components
4. Add TypeScript types
5. Update this documentation

---

## 📞 Support

For issues or questions:
- Check backend logs at https://localhost:7217/swagger
- Verify API responses in browser DevTools
- Check console for errors

---

**Built with Angular 19 and TypeScript** 🚀
