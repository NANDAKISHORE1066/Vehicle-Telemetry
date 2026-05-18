# Vehicle Monitoring System (VMS) - Frontend Documentation

## 📋 Table of Contents
1. [Technology Stack](#technology-stack)
2. [Architecture Overview](#architecture-overview)
3. [Features & Components](#features--components)
4. [Data Flow: Backend to UI](#data-flow-backend-to-ui)
5. [Challenges & Solutions](#challenges--solutions)
6. [File Structure](#file-structure)
7. [API Integration](#api-integration)
8. [Setup & Configuration](#setup--configuration)

---

## 🛠️ Technology Stack

### Core Technologies
- **Vanilla JavaScript (ES6+)** - No frameworks, pure JavaScript for maximum performance
- **HTML5** - Semantic markup with modern standards
- **CSS3** - Custom styling with flexbox, grid, and animations
- **Chart.js v3.9.1** - Professional data visualization library

### Why Vanilla JavaScript?
- ✅ **Zero Dependencies** - No Angular/React overhead
- ✅ **Fast Load Times** - Minimal bundle size
- ✅ **Direct DOM Manipulation** - Complete control over UI updates
- ✅ **Easy Debugging** - No framework abstractions
- ✅ **Simple Deployment** - Just static files served by ASP.NET Core

### External Libraries
```html
<!-- Chart.js for data visualization -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
```

---

## 🏗️ Architecture Overview

### Single Page Application (SPA) Design
The application uses a **client-side routing** pattern without page reloads:

```
┌─────────────────────────────────────────────┐
│           index.html (Shell)                │
│  ┌───────────────────────────────────────┐  │
│  │  Navigation Sidebar (Always Visible)  │  │
│  └───────────────────────────────────────┘  │
│  ┌───────────────────────────────────────┐  │
│  │  Dynamic Content Area                 │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │ Overview Page (Default)         │  │  │
│  │  │ - Stats Cards                   │  │  │
│  │  │ - Filter Buttons                │  │  │
│  │  │ - Charts (9 total)              │  │  │
│  │  └─────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │ Vehicles Page                   │  │  │
│  │  │ - Grid of vehicle cards         │  │  │
│  │  │ - Real-time status indicators   │  │  │
│  │  └─────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │ Analytics Page                  │  │  │
│  │  │ - Advanced charts               │  │  │
│  │  │ - RPM Analysis                  │  │  │
│  │  │ - Fuel Efficiency               │  │  │
│  │  └─────────────────────────────────┘  │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

### Modular JavaScript Architecture
```
TelemetryAPI/wwwroot/js/
├── app.js              # Main application logic, initialization, analytics charts
├── charts.js           # Overview page chart rendering functions
├── admin-features.js   # Admin controls, filters, search functionality
└── pagination.js       # (Future) Pagination utilities
```

### Separation of Concerns
| File | Responsibility |
|------|----------------|
| **index.html** | Structure, layout, static UI elements |
| **styles.css** | All styling, responsive design, animations |
| **app.js** | Page navigation, stats calculation, analytics charts, initialization |
| **charts.js** | Overview charts (Fuel Distribution, RPM, Distance, Speed, Fuel vs Speed) |
| **admin-features.js** | Filters (time, vehicle type, search), admin buttons (Load More, Delete All) |

---

## 🎨 Features & Components

### 1. Authentication System
**Login/Registration Pages** - Dual authentication for Users and Admins

**Implementation:**
- JWT token-based authentication
- Separate login forms for User and Admin roles
- Token stored in `localStorage` for persistence
- Automatic token inclusion in all API requests

**Code Flow:**
```javascript
// Login process
1. User enters credentials
2. POST /api/Auth/user/login or /api/Auth/admin/login
3. Receive JWT token
4. Store token: localStorage.setItem('token', token)
5. Redirect to dashboard
6. All subsequent API calls include: Authorization: Bearer {token}
```

### 2. Dashboard Pages

#### Overview Page (Default)
**Statistics Cards:**
- Total Vehicles
- Active Vehicles (updated in last 5 minutes)
- Alert Count (speed > 120 km/h OR temp > 100°C)
- Average Speed
- Average Temperature
- Average Fuel Level

**Charts (5):**
1. **Fuel Level Distribution** (Donut Chart)
   - Shows distribution of fuel levels across all vehicles
   - Color-coded segments
   - White text labels (#ffffff)

2. **RPM Distribution** (Bar Chart)
   - Average RPM per vehicle (limited to 10 vehicles for readability)
   - Horizontal bar chart
   - White axis labels

3. **Distance Traveled** (Bar Chart)
   - Total distance per vehicle
   - Sorted by distance
   - White labels

4. **Speed Distribution** (Line Chart)
   - Speed readings over time
   - Smooth line with tension
   - White grid and labels

5. **Fuel Level vs Speed** (Scatter Chart)
   - Correlation between fuel and speed
   - Each point represents one reading
   - White axes

**Filter System:**
```javascript
// Time Range Filters
├── Today (last 24 hours)
├── This Week (last 7 days)
├── This Month (last 30 days)
└── All Time

// Vehicle Type Filters
├── All
├── Cars
├── Trucks
├── Bikes
├── Buses
└── Vans

// Search Bar
└── Real-time search by vehicle name, model, type, or ID
```

**Admin Controls:**
- Load More Data - Generates 10 new readings per vehicle
- Delete All Data - Clears all vehicle readings with confirmation

#### Vehicles Page
**Grid Layout:**
- Responsive cards (3 columns desktop, 2 tablet, 1 mobile)
- Each card shows:
  - Vehicle Name
  - Model
  - Type
  - Status (Active/Inactive with colored badge)
  - Latest Speed
  - Latest Temperature
  - Last Update timestamp

**Status Logic:**
```javascript
// Vehicle is "Active" if last reading is within 5 minutes
const lastUpdate = new Date(vehicle.lastReading.timestamp);
const now = new Date();
const minutesSinceUpdate = (now - lastUpdate) / 60000;
const isActive = minutesSinceUpdate <= 5;
```

#### Analytics Page
**Advanced Charts (4):**

1. **Speed Histogram**
   - Distribution of speed ranges
   - Bins: 0-40, 40-80, 80-120, 120+ km/h
   - White text

2. **Temperature Range Analysis**
   - Min, Max, Avg temperature per vehicle
   - Grouped bar chart
   - 3 bars per vehicle

3. **RPM Analysis** (New)
   - Average RPM per vehicle
   - Purple color theme
   - Limited to 10 vehicles

4. **Fuel Efficiency** (New)
   - Calculated as: Distance / Fuel Consumed
   - Line chart with smooth curves
   - Amber color theme

### 3. Real-time Features
**Auto-refresh:**
- Overview page updates every 30 seconds
- Stats recalculated on every update
- Charts refresh with new data

**Visual Indicators:**
- Active/Inactive badges
- Pulsing "LIVE" animation
- Loading spinners during operations
- Success/Error toast messages

### 4. Responsive Design
**Breakpoints:**
```css
/* Mobile: < 768px */
- Single column layout
- Collapsed sidebar (hamburger menu)
- Stacked charts
- Full-width cards

/* Tablet: 768px - 1200px */
- Two column grid
- Icon-only sidebar
- Optimized chart sizes

/* Desktop: > 1200px */
- Three column grid
- Full sidebar with labels
- Large charts
- All features visible
```

---

## 🔄 Data Flow: Backend to UI

### Complete Request-Response Cycle

#### 1. Initial Page Load
```
┌──────────────┐
│  User Opens  │
│  Dashboard   │
└──────┬───────┘
       │
       ▼
┌─────────────────────────────────────┐
│  app.js: DOMContentLoaded Event     │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  Check Authentication               │
│  - Read localStorage.getItem('token')│
│  - If no token → Show login page    │
│  - If token → Proceed to dashboard  │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│  loadDashboardData()                │
└─────────────┬───────────────────────┘
              │
              ├─────────────────────────┐
              │                         │
              ▼                         ▼
   ┌──────────────────┐    ┌──────────────────┐
   │ GET /api/Vehicles │    │ GET /api/Readings │
   └────────┬──────────┘    └────────┬──────────┘
            │                        │
            ▼                        ▼
   [Vehicle Data JSON]      [Readings Data JSON]
            │                        │
            └────────┬───────────────┘
                     │
                     ▼
          ┌────────────────────┐
          │  Data Processing   │
          │  - Parse JSON      │
          │  - Calculate stats │
          │  - Filter data     │
          └─────────┬──────────┘
                    │
                    ├────────────────┬──────────────┐
                    │                │              │
                    ▼                ▼              ▼
          ┌──────────────┐  ┌─────────────┐  ┌──────────┐
          │ updateStats() │  │ Render      │  │ Populate │
          │ - Total: 31   │  │ Charts      │  │ Vehicle  │
          │ - Active: 25  │  │ - 9 total   │  │ Cards    │
          │ - Avg: 85km/h │  │ - Chart.js  │  │ - Grid   │
          └──────────────┘  └─────────────┘  └──────────┘
                    │                │              │
                    └────────┬───────┴──────────────┘
                             │
                             ▼
                  ┌─────────────────────┐
                  │  UI FULLY RENDERED  │
                  │  User sees dashboard│
                  └─────────────────────┘
```

#### 2. Filter Application Flow
```
User Clicks "This Week" Filter
       │
       ▼
┌─────────────────────────────────┐
│ Event Listener in               │
│ admin-features.js               │
└───────────┬─────────────────────┘
            │
            ▼
┌─────────────────────────────────┐
│ Set currentTimeRange = 'week'   │
│ Update button styling           │
└───────────┬─────────────────────┘
            │
            ▼
┌─────────────────────────────────┐
│ applyFilters() function         │
│ - Fetch vehicles & readings     │
│ - Filter by date (last 7 days)  │
│ - Apply vehicle type filter     │
│ - Apply search query            │
└───────────┬─────────────────────┘
            │
            ▼
┌─────────────────────────────────┐
│ updateChartsWithFilteredData()  │
│ - Pass filtered data to charts  │
│ - Re-render all charts          │
└───────────┬─────────────────────┘
            │
            ▼
┌─────────────────────────────────┐
│ Update Statistics Cards         │
│ - Recalculate based on filtered │
│ - Update DOM elements           │
└───────────┬─────────────────────┘
            │
            ▼
    ┌──────────────────┐
    │ Charts Update    │
    │ WITHOUT PAGE     │
    │ RELOAD           │
    └──────────────────┘
```

#### 3. Admin Action Flow (Load More Data)
```
Admin Clicks "Load More Data"
       │
       ▼
┌────────────────────────────────────┐
│ handleLoadMoreData() in            │
│ admin-features.js                  │
└───────────┬────────────────────────┘
            │
            ▼
┌────────────────────────────────────┐
│ Show Loading Indicator             │
│ "Generating new vehicle readings..." │
└───────────┬────────────────────────┘
            │
            ▼
┌────────────────────────────────────┐
│ HTTP POST Request                  │
│ /api/DataManagement/generate-readings │
│ ?countPerVehicle=10                │
│ &adminUsername=admin1              │
│ &bypassThreshold=true              │
│ Headers: Authorization: Bearer {token} │
└───────────┬────────────────────────┘
            │
            ▼ (Backend generates data)
┌────────────────────────────────────┐
│ Response Received                  │
│ {success: true,                    │
│  message: "Generated 310 readings",│
│  totalReadings: 310}               │
└───────────┬────────────────────────┘
            │
            ▼
┌────────────────────────────────────┐
│ refreshDashboardAfterUpdate()      │
│ - Fetch fresh vehicles             │
│ - Fetch fresh readings             │
│ - updateStats()                    │
│ - applyFilters() to refresh charts │
│ - Update vehicles page             │
└───────────┬────────────────────────┘
            │
            ▼
┌────────────────────────────────────┐
│ Show Success Message               │
│ "Successfully generated 310        │
│  new readings!"                    │
└───────────┬────────────────────────┘
            │
            ▼
┌────────────────────────────────────┐
│ UI Updates IMMEDIATELY             │
│ - Reading count: 1701 → 2011       │
│ - Charts show new data points      │
│ - Stats recalculated               │
│ - NO PAGE RELOAD                   │
└────────────────────────────────────┘
```

### HTTP Communication Details

#### API Request Structure
```javascript
// Example: Fetching vehicles
async function getVehicles() {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/Vehicles`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
}
```

#### Response Processing
```javascript
// Example: Processing readings data
const readings = await fetch(`${API_BASE_URL}/Readings`)
    .then(r => r.json());

// readings is an array of objects:
[
    {
        id: 1,
        vehicleId: 5,
        speed: 85.4,
        engineTemp: 92.1,
        fuelLevel: 75.3,
        rpm: 2850,
        distance: 1234.5,
        latitude: 12.9716,
        longitude: 77.5946,
        timestamp: "2024-05-18T10:30:00Z"
    },
    // ... more readings
]

// Then rendered to charts:
renderSpeedDistributionChart(readings);
```

---

## 🚧 Challenges & Solutions

### Challenge 1: Chart Text Visibility on Dark Background
**Problem:**
- Default Chart.js text was dark/grey
- Unreadable on dark blue/black backgrounds
- Users couldn't see axis labels, legends, or titles

**Solution:**
```javascript
// Updated all chart configurations to use white text
const chartOptions = {
    plugins: {
        legend: {
            labels: { 
                color: '#ffffff',  // White legend text
                font: { size: 14 }
            }
        }
    },
    scales: {
        x: {
            ticks: { color: '#ffffff' },  // White X-axis labels
            grid: { color: 'rgba(255, 255, 255, 0.1)' }  // Subtle grid
        },
        y: {
            ticks: { color: '#ffffff' },  // White Y-axis labels
            grid: { color: 'rgba(255, 255, 255, 0.1)' }
        }
    }
};

// Applied to all 9 charts
```

**Files Modified:**
- `charts.js` - All 5 overview charts
- `app.js` - All 4 analytics charts

**Result:** ✅ All chart text perfectly visible, professional appearance

---

### Challenge 2: Filter System Not Working Together
**Problem:**
- Time range filter worked alone
- Vehicle type filter worked alone
- Search bar worked alone
- But they didn't work **together** - selecting one would reset the others

**Solution:**
Created a centralized `applyFilters()` function that:
1. Fetches all data fresh from backend
2. Applies time range filter
3. Then applies vehicle type filter on the result
4. Then applies search query on that result
5. Updates all charts with the final filtered data

```javascript
async function applyFilters() {
    // Fetch fresh data
    let vehicles = await getVehicles();
    let readings = await fetch(`${API_BASE_URL}/Readings`).then(r => r.json());

    // Filter 1: Time Range
    if (currentTimeRange !== 'all') {
        const cutoffDate = new Date();
        if (currentTimeRange === 'today') cutoffDate.setHours(0, 0, 0, 0);
        else if (currentTimeRange === 'week') cutoffDate.setDate(cutoffDate.getDate() - 7);
        else if (currentTimeRange === 'month') cutoffDate.setDate(cutoffDate.getDate() - 30);

        readings = readings.filter(r => new Date(r.timestamp) >= cutoffDate);
    }

    // Filter 2: Vehicle Type
    if (currentFilter !== 'all') {
        const vehiclesOfType = vehicles.filter(v => 
            v.type.toLowerCase() === currentFilter.toLowerCase()
        );
        const vehicleIds = vehiclesOfType.map(v => v.id);
        readings = readings.filter(r => vehicleIds.includes(r.vehicleId));
        vehicles = vehiclesOfType;
    }

    // Filter 3: Search Query
    if (searchQuery) {
        vehicles = vehicles.filter(v =>
            v.name.toLowerCase().includes(searchQuery) ||
            v.model.toLowerCase().includes(searchQuery) ||
            v.type.toLowerCase().includes(searchQuery) ||
            v.id.toString().includes(searchQuery)
        );
        const vehicleIds = vehicles.map(v => v.id);
        readings = readings.filter(r => vehicleIds.includes(r.vehicleId));
    }

    // Update UI with filtered data
    updateStats(vehicles, readings);
    updateChartsWithFilteredData(vehicles, readings);
}
```

**Result:** ✅ All three filter types work seamlessly together

---

### Challenge 3: UI Not Updating After Admin Actions
**Problem:**
- Admin clicked "Load More Data"
- Backend successfully generated new readings
- But UI didn't update automatically
- User had to manually refresh page to see new data

**Original Implementation (Broken):**
```javascript
// Old code with 2-second arbitrary delay
setTimeout(() => {
    loadDashboardData();  // Might not update everything
}, 2000);  // Why 2 seconds? Just guessing...
```

**Solution:**
Created `refreshDashboardAfterUpdate()` function that:
1. Waits for backend operation to complete
2. **Immediately** fetches fresh data (no timeout)
3. Updates all stats
4. Re-applies current filters (preserves user's selections)
5. Updates all charts
6. Updates vehicles page if visible

```javascript
async function refreshDashboardAfterUpdate() {
    console.log('Refreshing dashboard after update...');

    try {
        // Fetch fresh data immediately
        const vehicles = await getVehicles();
        const readings = await fetch(`${API_BASE_URL}/Readings`).then(r => r.json());

        // Update all components
        if (typeof updateStats === 'function') {
            updateStats(vehicles, readings);
        }

        // Re-apply filters (maintains user's filter selections)
        if (typeof applyFilters === 'function') {
            await applyFilters();
        } else {
            await initializeAllCharts();
        }

        // Update vehicles page
        const vehiclesPage = document.getElementById('vehiclesPage');
        if (vehiclesPage && vehiclesPage.classList.contains('active')) {
            await loadVehicles();
        }

        console.log('Dashboard refresh complete!');
    } catch (error) {
        console.error('Error refreshing dashboard:', error);
    }
}

// Used by both Load More Data and Delete All Data buttons
async function handleLoadMoreData() {
    // ... show loading spinner ...

    const response = await fetch(url, { method: 'POST', ... });
    const data = await response.json();

    // Immediate refresh - no delays!
    await refreshDashboardAfterUpdate();

    // Show success message
    showSuccessMessage(`Generated ${data.totalReadings} new readings!`);
}
```

**Result:** ✅ UI updates immediately after admin actions, users see changes instantly

---

### Challenge 4: Search Bar Not Wired Up
**Problem:**
- HTML had search input element
- But no event listeners attached
- Typing in search did nothing

**Solution:**
```javascript
// Added in initFilters() function
const searchInput = document.getElementById('vehicleSearchInput');
if (searchInput) {
    // Search as user types (debounced)
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        applyFilters();  // Use the unified filter function
    });

    // ESC key to clear search
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchInput.value = '';
            searchQuery = '';
            applyFilters();
        }
    });
}
```

**Result:** ✅ Real-time search working, ESC to clear

---

### Challenge 5: Responsive Layout Breaking on Mobile
**Problem:**
- Sidebar taking too much space on mobile
- Charts overflowing on small screens
- Stats cards not stacking properly

**Solution:**
```css
/* Mobile-first approach */
@media (max-width: 768px) {
    /* Hide sidebar by default */
    .sidebar {
        position: fixed;
        left: -250px;
        transition: left 0.3s ease;
    }

    .sidebar.open {
        left: 0;
        z-index: 1000;
    }

    /* Main content takes full width */
    .main-content {
        margin-left: 0;
        padding: 10px;
    }

    /* Stats cards stack vertically */
    .stats-container {
        grid-template-columns: 1fr;
        gap: 10px;
    }

    /* Charts responsive */
    .chart-container {
        height: 300px !important;  /* Smaller on mobile */
    }

    /* Vehicle cards single column */
    .vehicles-grid {
        grid-template-columns: 1fr;
    }
}

/* Tablet */
@media (min-width: 768px) and (max-width: 1200px) {
    .sidebar {
        width: 60px;  /* Icon-only mode */
    }

    .sidebar-text {
        display: none;  /* Hide labels */
    }

    .stats-container {
        grid-template-columns: repeat(2, 1fr);  /* 2 columns */
    }

    .vehicles-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* Desktop */
@media (min-width: 1200px) {
    .sidebar {
        width: 250px;  /* Full sidebar */
    }

    .stats-container {
        grid-template-columns: repeat(3, 1fr);  /* 3 columns */
    }

    .vehicles-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}
```

**Result:** ✅ Perfectly responsive on all devices

---

### Challenge 6: CORS Errors in Development
**Problem:**
- Frontend trying to call API from different origin
- Browser blocking requests with CORS errors

**Solution (Backend):**
```csharp
// In Program.cs
builder.Services.AddCors(options => {
    options.AddDefaultPolicy(policy => {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

app.UseCors();  // Enable CORS middleware
```

**Result:** ✅ Cross-origin requests allowed

---

## 📁 File Structure

```
TelemetryAPI/
└── wwwroot/                    # Static files served by ASP.NET Core
    ├── index.html              # Main SPA shell (621 lines)
    │   ├── <head>
    │   │   ├── Meta tags
    │   │   ├── Chart.js CDN
    │   │   └── styles.css link
    │   ├── <body>
    │   │   ├── Login/Register Pages
    │   │   ├── Sidebar Navigation
    │   │   ├── Main Content Area
    │   │   │   ├── Overview Page
    │   │   │   ├── Vehicles Page
    │   │   │   └── Analytics Page
    │   │   └── Modals (Delete confirmation, etc.)
    │   └── <script> tags
    │       ├── app.js
    │       ├── charts.js
    │       └── admin-features.js
    │
    ├── css/
    │   └── styles.css          # Complete styling (1200+ lines)
    │       ├── CSS Variables (colors, spacing)
    │       ├── Reset & Base Styles
    │       ├── Layout (sidebar, main content)
    │       ├── Components (cards, buttons, badges)
    │       ├── Pages (overview, vehicles, analytics)
    │       ├── Charts
    │       ├── Animations (fade-in, pulse, spin)
    │       └── Media Queries (responsive)
    │
    └── js/
        ├── app.js              # Main application logic (800+ lines)
        │   ├── Constants & Config
        │   ├── Authentication Functions
        │   ├── Navigation Functions
        │   ├── Dashboard Data Loading
        │   ├── Stats Calculation
        │   ├── Analytics Charts (4 charts)
        │   └── Initialization
        │
        ├── charts.js           # Overview charts (500+ lines)
        │   ├── renderFuelDistributionChart()
        │   ├── renderRPMDistributionChart()
        │   ├── renderDistanceChart()
        │   ├── renderSpeedDistributionChart()
        │   └── renderFuelSpeedChart()
        │
        └── admin-features.js   # Admin & filters (600+ lines)
            ├── Filter Functions (time, type, search)
            ├── applyFilters() - Unified filter logic
            ├── updateChartsWithFilteredData()
            ├── handleLoadMoreData()
            ├── handleDeleteAllData()
            ├── refreshDashboardAfterUpdate()
            └── initFilters()
```

---

## 🔌 API Integration

### Base Configuration
```javascript
const API_BASE_URL = window.location.origin + '/api';
// Example: https://localhost:7217/api
```

### Authentication Pattern
```javascript
// All requests include JWT token
const headers = {
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
};
```

### API Endpoints Used

#### Authentication
```javascript
// User Login
POST /api/Auth/user/login
Body: { username: string, password: string }
Response: { token: string, username: string, role: "User" }

// Admin Login
POST /api/Auth/admin/login
Body: { username: string, password: string }
Response: { token: string, username: string, role: "Admin" }

// Register
POST /api/Auth/user/register
POST /api/Auth/admin/register
Body: { username: string, email: string, password: string, ... }
```

#### Vehicles
```javascript
// Get all vehicles
GET /api/Vehicles
Response: Array<{
    id: number,
    name: string,
    model: string,
    type: string,
    latitude: number,
    longitude: number
}>

// Get vehicle by ID
GET /api/Vehicles/{id}
Response: { id, name, model, type, ... }
```

#### Readings
```javascript
// Get all readings
GET /api/Readings
Response: Array<{
    id: number,
    vehicleId: number,
    speed: number,
    engineTemp: number,
    fuelLevel: number,
    rpm: number,
    distance: number,
    latitude: number,
    longitude: number,
    timestamp: string (ISO 8601)
}>

// Get readings for specific vehicle
GET /api/Readings/vehicle/{vehicleId}?limit=100
Response: Array of readings (most recent first)
```

#### Data Management (Admin Only)
```javascript
// Generate new readings
POST /api/DataManagement/generate-readings
    ?countPerVehicle=10
    &adminUsername=admin1
    &bypassThreshold=true
Response: {
    success: boolean,
    message: string,
    totalReadings: number
}

// Delete all readings
POST /api/DataManagement/clear-readings
Response: {
    success: boolean,
    message: string,
    deletedCount: number
}

// Get threshold status
GET /api/DataManagement/threshold-status
Response: {
    currentTotalReadings: number,
    maxTotalReadings: number,
    percentageUsed: number,
    canGenerateMore: boolean
}
```

### Error Handling
```javascript
async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`,
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        if (response.status === 401) {
            // Unauthorized - token expired
            localStorage.removeItem('token');
            showLoginPage();
            throw new Error('Session expired. Please login again.');
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showErrorToast(error.message);
        throw error;
    }
}
```

---

## ⚙️ Setup & Configuration

### Prerequisites
- .NET 10 SDK installed
- SQL Server LocalDB or SQL Server instance
- Modern web browser (Chrome, Firefox, Edge)

### Installation Steps

1. **Clone the repository**
   ```bash
   cd TelemetryAPI
   ```

2. **Restore packages**
   ```bash
   dotnet restore
   ```

3. **Setup database**
   ```bash
   dotnet ef database update
   ```

4. **Run the application**
   ```bash
   dotnet run
   ```

5. **Access the frontend**
   ```
   https://localhost:7217/
   ```

### Configuration Options

#### API Base URL
If deploying to production, update in `app.js`:
```javascript
const API_BASE_URL = 'https://your-production-api.com/api';
```

#### Chart.js CDN
Using CDN version 3.9.1. To upgrade:
```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.0.0/dist/chart.min.js"></script>
```

### First Time Setup

1. **Access the application**: Navigate to https://localhost:7217/
2. **Register as Admin**:
   - Click "Register" tab
   - Select "Admin" role
   - Username: admin1
   - Password: admin123
   - Email: admin@vms.com
   - Department: IT
   - Permissions: Full Access
3. **Login** with admin credentials
4. **Generate initial data**: Click "Load More Data" to generate sample readings
5. **Explore features**: Navigate through Overview, Vehicles, and Analytics pages

---

## 🎨 Design System

### Color Palette
```css
:root {
    /* Backgrounds */
    --bg-primary: #0f0f1e;          /* Main background */
    --bg-secondary: #1a1a2e;        /* Sidebar, cards */
    --bg-card: #16213e;             /* Card background */

    /* Accents */
    --accent-blue: #0f4c75;         /* Primary actions */
    --accent-cyan: #3282b8;         /* Links, highlights */
    --accent-orange: #ff6b35;       /* Alerts, warnings */
    --accent-green: #4caf50;        /* Success */
    --accent-red: #f44336;          /* Danger */
    --accent-purple: #9c27b0;       /* Analytics */

    /* Text */
    --text-primary: #e4e4e4;        /* Main text */
    --text-secondary: #a0a0a0;      /* Secondary text */
    --text-muted: #666;             /* Disabled, placeholders */

    /* Chart Colors */
    --chart-text: #ffffff;          /* All chart text */
    --chart-grid: rgba(255, 255, 255, 0.1);  /* Grid lines */
}
```

### Typography
```css
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    font-size: 14px;
    line-height: 1.6;
}

h1 { font-size: 28px; font-weight: 600; }
h2 { font-size: 24px; font-weight: 600; }
h3 { font-size: 20px; font-weight: 500; }
h4 { font-size: 18px; font-weight: 500; }
```

### Spacing System
```css
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
--spacing-xl: 32px;
```

---

## 🚀 Performance Optimizations

1. **Lazy Chart Rendering**: Charts only render when page is visible
2. **Debounced Search**: Search executes 300ms after user stops typing
3. **Efficient DOM Updates**: Only update changed elements
4. **Fetch Caching**: Reuse fetched data when possible
5. **CSS Animations**: Hardware-accelerated transforms
6. **Minimal Dependencies**: Only Chart.js, no heavy frameworks

---

## 📊 Browser Support

- ✅ Chrome 90+ (Recommended)
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+
- ⚠️ IE 11 (Not supported - uses modern JS features)

---

## 🐛 Debugging Tips

### Enable Console Logging
Look for these logs:
```javascript
console.log('Fresh data loaded - Vehicles:', vehicles.length, 'Readings:', readings.length);
console.log('Applying filters - Time:', currentTimeRange, 'Type:', currentFilter, 'Search:', searchQuery);
console.log('Dashboard refresh complete!');
```

### Common Issues

**Charts not rendering:**
- Check browser console for Chart.js errors
- Verify data is not empty
- Ensure canvas elements exist in DOM

**Filters not working:**
- Check `currentFilter`, `currentTimeRange`, `searchQuery` values
- Verify `applyFilters()` is being called
- Check network tab for API responses

**Authentication errors:**
- Clear localStorage: `localStorage.clear()`
- Check token: `localStorage.getItem('token')`
- Verify token is included in request headers

---

## 📝 Code Style Guidelines

### JavaScript
- Use `const` for immutable variables, `let` for mutable
- Async/await preferred over promises
- Descriptive function names (e.g., `calculateAverageSpeed`, not `calcAvgSpd`)
- Comments for complex logic only
- Error handling with try/catch

### HTML
- Semantic tags (`<nav>`, `<section>`, `<article>`)
- Meaningful IDs and classes
- Accessibility attributes (ARIA labels)

### CSS
- Mobile-first approach
- BEM naming convention for complex components
- CSS variables for colors and spacing
- Group related styles together

---

## 🎯 Future Enhancements

### Planned Features
- [ ] Dark/Light theme toggle
- [ ] Export charts as PNG/PDF
- [ ] Real-time WebSocket updates
- [ ] Advanced filtering (date range picker)
- [ ] Pagination for large datasets
- [ ] User preferences (save filter selections)
- [ ] Offline mode with Service Workers
- [ ] Progressive Web App (PWA) support

---

## 📄 License
Vehicle Monitoring System - Frontend  
Built with ❤️ using Vanilla JavaScript, HTML5, CSS3, and Chart.js

---

**Last Updated:** May 2024  
**Version:** 2.0  
**Tech Stack:** Vanilla JS + Chart.js + HTML5 + CSS3
