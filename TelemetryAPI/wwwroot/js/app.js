// API Base URL
const API_BASE_URL = '/api';

// Auth State
let currentUser = null;
let currentUserType = null;

// Chart instances
let charts = {};

// ==================== AUTH FUNCTIONS ====================

// Initialize Auth Page
function initAuthPage() {
    const authContainer = document.getElementById('authContainer');
    const dashboardContainer = document.getElementById('dashboardContainer');

    // Check if user is already logged in
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    currentUserType = localStorage.getItem('userType');

    if (currentUser) {
        authContainer.style.display = 'none';
        dashboardContainer.style.display = 'flex';
        initDashboard();
    }

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

            btn.classList.add('active');
            const tab = btn.dataset.tab;
            document.getElementById(`${tab}Form`).classList.add('active');
        });
    });

    // Show/hide admin fields
    document.querySelectorAll('input[name="registerType"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isAdmin = e.target.value === 'admin';
            document.getElementById('departmentGroup').style.display = isAdmin ? 'block' : 'none';
            document.getElementById('permissionsGroup').style.display = isAdmin ? 'block' : 'none';
        });
    });

    // Login form submission
    document.getElementById('loginFormSubmit').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleLogin();
    });

    // Register form submission
    document.getElementById('registerFormSubmit').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleRegister();
    });
}

// Handle Login
async function handleLogin() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const userType = document.querySelector('input[name="loginType"]:checked').value;
    const errorEl = document.getElementById('loginError');

    try {
        console.log('Attempting login with username:', username);
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        console.log('Login response:', data);

        if (response.ok) {
            currentUser = { username, id: data.userId };
            currentUserType = data.role;

            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            localStorage.setItem('userType', data.role);

            document.getElementById('authContainer').style.display = 'none';
            document.getElementById('dashboardContainer').style.display = 'flex';
            initDashboard();
        } else {
            showError(errorEl, data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        showError(errorEl, 'Connection error. Check console for details. Is the backend running?');
    }
}

// Handle Register
async function handleRegister() {
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const userType = document.querySelector('input[name="registerType"]:checked').value;
    const errorEl = document.getElementById('registerError');

    const requestBody = { 
        username, 
        email, 
        password,
        role: userType === 'admin' ? 'Admin' : 'User'
    };

    if (userType === 'admin') {
        requestBody.department = document.getElementById('registerDepartment').value || 'General';
        requestBody.permissions = document.getElementById('registerPermissions').value || 'FullAccess';
    }

    try {
        console.log('Attempting registration with:', requestBody);
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        console.log('Registration response:', data);

        if (response.ok) {
            // Registration successful, now auto-login
            const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            if (loginResponse.ok) {
                const loginData = await loginResponse.json();
                console.log('Auto-login response:', loginData);

                currentUser = { username, id: loginData.userId };
                currentUserType = loginData.role;

                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                localStorage.setItem('userType', loginData.role);

                document.getElementById('authContainer').style.display = 'none';
                document.getElementById('dashboardContainer').style.display = 'flex';
                initDashboard();
            } else {
                showError(errorEl, 'Registration successful! Please login.');
                // Switch to login tab
                document.querySelector('.tab-btn[data-tab="login"]').click();
            }
        } else {
            showError(errorEl, data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showError(errorEl, 'Connection error. Check console for details. Is the backend running?');
    }
}

// Show Error
function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
    setTimeout(() => {
        element.classList.remove('show');
    }, 5000);
}

// Handle Logout
function handleLogout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userType');

    currentUser = null;
    currentUserType = null;

    document.getElementById('dashboardContainer').style.display = 'none';
    document.getElementById('authContainer').style.display = 'flex';

    // Destroy all charts
    Object.values(charts).forEach(chart => chart.destroy());
    charts = {};
}

// ==================== DASHBOARD FUNCTIONS ====================

// Initialize Dashboard
async function initDashboard() {
    // Set user info
    document.getElementById('currentUserName').textContent = currentUser.username;
    document.getElementById('currentUserRole').textContent = currentUserType.toUpperCase();

    // Navigation
    document.querySelectorAll('.nav-item a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateToPage(page);
        });
    });

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Initialize admin controls (if user is admin)
    if (typeof initAdminControls === 'function') {
        initAdminControls();
    }

    // Initialize filters
    if (typeof initFilters === 'function') {
        initFilters();
    }

    // Load dashboard data
    await loadDashboardData();

    // Start real-time updates
    startRealTimeUpdates();
}

// Navigate to Page
function navigateToPage(pageName) {
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

    const navItem = document.querySelector(`[data-page="${pageName}"]`).parentElement;
    navItem.classList.add('active');
    document.getElementById(`${pageName}Page`).classList.add('active');

    // Load page specific data
    if (pageName === 'vehicles') {
        loadVehicles();
    } else if (pageName === 'analytics') {
        loadAnalytics();
    } else if (pageName === 'realtime') {
        loadRealTimeData();
    }
}

// ==================== API FUNCTIONS ====================

// Fetch with Auth
async function fetchWithAuth(url, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    return fetch(url, { ...options, headers });
}

// Get Vehicles
async function getVehicles() {
    try {
        console.log('Fetching vehicles from:', `${API_BASE_URL}/Vehicles`);
        const response = await fetchWithAuth(`${API_BASE_URL}/Vehicles`);
        console.log('Vehicles response status:', response.status);
        if (response.ok) {
            const data = await response.json();
            console.log('Vehicles data:', data);
            return data;
        } else {
            console.error('Failed to fetch vehicles:', response.status, response.statusText);
        }
    } catch (error) {
        console.error('Error fetching vehicles:', error);
    }
    return [];
}

// Get Vehicle Readings
async function getVehicleReadings(vehicleId, limit = 50) {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/Readings/vehicle/${vehicleId}?limit=${limit}`);
        if (response.ok) {
            return await response.json();
        }
    } catch (error) {
        console.error('Error fetching readings:', error);
    }
    return [];
}

// Get All Readings
async function getAllReadings(limit = 100) {
    try {
        console.log('Fetching all readings from:', `${API_BASE_URL}/Readings`);
        const response = await fetchWithAuth(`${API_BASE_URL}/Readings`);
        console.log('Readings response status:', response.status);
        if (response.ok) {
            const data = await response.json();
            console.log('Readings data count:', data.length);
            return data;
        } else {
            console.error('Failed to fetch readings:', response.status, response.statusText);
        }
    } catch (error) {
        console.error('Error fetching all readings:', error);
    }
    return [];
}

// ==================== DASHBOARD DATA FUNCTIONS ====================

// Load Dashboard Data
async function loadDashboardData() {
    console.log('Loading dashboard data...');
    const vehicles = await getVehicles();
    const readings = await getAllReadings();

    console.log('Dashboard data loaded - Vehicles:', vehicles.length, 'Readings:', readings.length);

    // Update stats
    updateStats(vehicles, readings);

    // Populate vehicle selects
    populateVehicleSelects(vehicles);

    // Create charts
    createCharts(vehicles, readings);
}

// Update Stats
function updateStats(vehicles, readings) {
    document.getElementById('totalVehicles').textContent = vehicles.length;

    // Calculate active vehicles (vehicles with recent readings in last 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const activeVehicles = new Set(
        readings.filter(r => new Date(r.timestamp) > fiveMinutesAgo)
            .map(r => r.vehicleId)
    ).size;
    document.getElementById('activeVehicles').textContent = activeVehicles;

    // Calculate alerts (speed > 120 or temp > 100)
    const alerts = readings.filter(r => (r.speed || 0) > 120 || (r.engineTemp || 0) > 100).length;
    document.getElementById('alertsCount').textContent = alerts;

    // Calculate average speed
    const speeds = readings.filter(r => r.speed).map(r => r.speed);
    const avgSpeed = speeds.length > 0 ? (speeds.reduce((a, b) => a + b, 0) / speeds.length).toFixed(1) : 0;
    document.getElementById('avgSpeed').textContent = avgSpeed + ' km/h';

    // Update enhanced stats (if elements exist)
    const avgTempEl = document.getElementById('avgTemp');
    if (avgTempEl && readings.length > 0) {
        const temps = readings.filter(r => r.engineTemp).map(r => r.engineTemp);
        const avgTemp = temps.length > 0 ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : 0;
        avgTempEl.textContent = avgTemp + '°C';
    }

    const avgFuelEl = document.getElementById('avgFuel');
    if (avgFuelEl && readings.length > 0) {
        const fuels = readings.filter(r => r.fuelLevel).map(r => r.fuelLevel);
        const avgFuel = fuels.length > 0 ? (fuels.reduce((a, b) => a + b, 0) / fuels.length).toFixed(0) : 0;
        avgFuelEl.textContent = avgFuel + '%';
    }
}

// Populate Vehicle Selects
function populateVehicleSelects(vehicles) {
    const selects = [
        document.getElementById('speedTimeVehicleSelect'),
        document.getElementById('tempTimeVehicleSelect')
    ];

    selects.forEach(select => {
        select.innerHTML = '<option value="">Select Vehicle</option>';
        vehicles.forEach(vehicle => {
            const option = document.createElement('option');
            option.value = vehicle.id;
            option.textContent = `${vehicle.name || 'Vehicle'} - ${vehicle.model || 'Unknown'}`;
            select.appendChild(option);
        });

        select.addEventListener('change', async (e) => {
            const vehicleId = e.target.value;
            if (vehicleId) {
                const readings = await getVehicleReadings(vehicleId);
                if (select.id === 'speedTimeVehicleSelect') {
                    updateSpeedTimeChart(readings);
                } else {
                    updateTempTimeChart(readings);
                }
            }
        });
    });
}

// ==================== CHART FUNCTIONS ====================

// Create Charts
async function createCharts(vehicles, readings) {
    // Speed vs Time Chart
    createSpeedTimeChart([]);

    // Temperature vs Time Chart
    createTempTimeChart([]);

    // Status Pie Chart
    createStatusPieChart(vehicles, readings);

    // Vehicle Temperature Chart
    createVehicleTempChart(vehicles, readings);

    // Initialize new charts from charts.js
    if (typeof initializeAllCharts === 'function') {
        await initializeAllCharts();
    }
}

// Create Speed vs Time Chart
function createSpeedTimeChart(readings) {
    const ctx = document.getElementById('speedTimeChart');

    if (charts.speedTime) {
        charts.speedTime.destroy();
    }

    const data = readings
        .filter(r => r.speed != null)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
        .slice(-30);

    charts.speedTime = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(r => new Date(r.timestamp).toLocaleTimeString()),
            datasets: [{
                label: 'Speed (km/h)',
                data: data.map(r => r.speed),
                borderColor: '#3282b8',
                backgroundColor: 'rgba(50, 130, 184, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#e4e4e4' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#a0a0a0' },
                    grid: { color: '#2d2d44' }
                },
                x: {
                    ticks: { color: '#a0a0a0' },
                    grid: { color: '#2d2d44' }
                }
            }
        }
    });
}

// Update Speed Time Chart
function updateSpeedTimeChart(readings) {
    createSpeedTimeChart(readings);
}

// Create Temperature vs Time Chart
function createTempTimeChart(readings) {
    const ctx = document.getElementById('tempTimeChart');

    if (charts.tempTime) {
        charts.tempTime.destroy();
    }

    const data = readings
        .filter(r => r.engineTemp != null)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
        .slice(-30);

    charts.tempTime = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(r => new Date(r.timestamp).toLocaleTimeString()),
            datasets: [{
                label: 'Engine Temperature (°C)',
                data: data.map(r => r.engineTemp),
                borderColor: '#ff6b35',
                backgroundColor: 'rgba(255, 107, 53, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#e4e4e4' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#a0a0a0' },
                    grid: { color: '#2d2d44' }
                },
                x: {
                    ticks: { color: '#a0a0a0' },
                    grid: { color: '#2d2d44' }
                }
            }
        }
    });
}

// Update Temperature Time Chart
function updateTempTimeChart(readings) {
    createTempTimeChart(readings);
}

// Create Status Pie Chart
function createStatusPieChart(vehicles, readings) {
    const ctx = document.getElementById('statusPieChart');

    if (charts.statusPie) {
        charts.statusPie.destroy();
    }

    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const activeVehicleIds = new Set(
        readings.filter(r => new Date(r.timestamp) > fiveMinutesAgo)
            .map(r => r.vehicleId)
    );

    const active = activeVehicleIds.size;
    const inactive = vehicles.length - active;

    charts.statusPie = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'Inactive'],
            datasets: [{
                data: [active, inactive],
                backgroundColor: ['#4caf50', '#ff6b35'],
                borderColor: '#16213e',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#e4e4e4', padding: 20 }
                }
            }
        }
    });
}

// Create Vehicle Temperature Chart
function createVehicleTempChart(vehicles, readings) {
    const ctx = document.getElementById('vehicleTempChart');

    if (charts.vehicleTemp) {
        charts.vehicleTemp.destroy();
    }

    // Calculate average temperature per vehicle
    const vehicleTemps = {};
    readings.forEach(r => {
        if (r.engineTemp != null) {
            if (!vehicleTemps[r.vehicleId]) {
                vehicleTemps[r.vehicleId] = [];
            }
            vehicleTemps[r.vehicleId].push(r.engineTemp);
        }
    });

    const data = vehicles.map(v => {
        const temps = vehicleTemps[v.id] || [];
        const avg = temps.length > 0 ? temps.reduce((a, b) => a + b, 0) / temps.length : 0;
        return { name: v.name || `Vehicle ${v.id}`, avg: avg.toFixed(1) };
    });

    charts.vehicleTemp = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.name),
            datasets: [{
                label: 'Avg Temperature (°C)',
                data: data.map(d => d.avg),
                backgroundColor: '#9c27b0',
                borderColor: '#7b1fa2',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#e4e4e4' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#a0a0a0' },
                    grid: { color: '#2d2d44' }
                },
                x: {
                    ticks: { color: '#a0a0a0' },
                    grid: { color: '#2d2d44' }
                }
            }
        }
    });
}

// ==================== VEHICLES PAGE ====================

// Load Vehicles
async function loadVehicles() {
    const vehicles = await getVehicles();
    const vehiclesList = document.getElementById('vehiclesList');
    vehiclesList.innerHTML = '';

    for (const vehicle of vehicles) {
        const readings = await getVehicleReadings(vehicle.id, 1);
        const latestReading = readings[0];

        const card = document.createElement('div');
        card.className = 'vehicle-card';

        const isActive = latestReading && 
            (new Date() - new Date(latestReading.timestamp)) < 5 * 60 * 1000;

        card.innerHTML = `
            <div class="vehicle-header">
                <h3 class="vehicle-name">${vehicle.name || 'Unknown Vehicle'}</h3>
                <span class="vehicle-status ${isActive ? 'active' : 'inactive'}">
                    ${isActive ? 'Active' : 'Inactive'}
                </span>
            </div>
            <div class="vehicle-details">
                <div class="vehicle-detail">
                    <span class="detail-label">Model</span>
                    <span class="detail-value">${vehicle.model || 'N/A'}</span>
                </div>
                <div class="vehicle-detail">
                    <span class="detail-label">Last Speed</span>
                    <span class="detail-value">${latestReading?.speed?.toFixed(1) || 'N/A'} km/h</span>
                </div>
                <div class="vehicle-detail">
                    <span class="detail-label">Engine Temp</span>
                    <span class="detail-value">${latestReading?.engineTemp?.toFixed(1) || 'N/A'} °C</span>
                </div>
                <div class="vehicle-detail">
                    <span class="detail-label">Last Update</span>
                    <span class="detail-value">${latestReading ? new Date(latestReading.timestamp).toLocaleString() : 'N/A'}</span>
                </div>
            </div>
        `;

        vehiclesList.appendChild(card);
    }
}

// ==================== ANALYTICS PAGE ====================

// Load Analytics
async function loadAnalytics() {
    const readings = await getAllReadings(500);

    createSpeedHistogram(readings);
    createTempRangeChart(readings);
    createAnalyticsRPMChart(readings);
    createFuelEfficiencyChart(readings);
}

// Create Speed Histogram
function createSpeedHistogram(readings) {
    const ctx = document.getElementById('speedHistogram');

    if (charts.speedHistogram) {
        charts.speedHistogram.destroy();
    }

    const speeds = readings.filter(r => r.speed != null).map(r => r.speed);

    // Create histogram bins
    const bins = [0, 20, 40, 60, 80, 100, 120, 140, 160];
    const counts = new Array(bins.length - 1).fill(0);

    speeds.forEach(speed => {
        for (let i = 0; i < bins.length - 1; i++) {
            if (speed >= bins[i] && speed < bins[i + 1]) {
                counts[i]++;
                break;
            }
        }
    });

    const labels = bins.slice(0, -1).map((bin, i) => `${bin}-${bins[i + 1]}`);

    charts.speedHistogram = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Frequency',
                data: counts,
                backgroundColor: '#3282b8',
                borderColor: '#0f4c75',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#ffffff' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// Create Temperature Range Chart
function createTempRangeChart(readings) {
    const ctx = document.getElementById('tempRangeChart');

    if (charts.tempRange) {
        charts.tempRange.destroy();
    }

    // Group readings by vehicle and calculate min/max/avg
    const vehicleTemps = {};
    readings.forEach(r => {
        if (r.engineTemp != null) {
            if (!vehicleTemps[r.vehicleId]) {
                vehicleTemps[r.vehicleId] = [];
            }
            vehicleTemps[r.vehicleId].push(r.engineTemp);
        }
    });

    const vehicles = Object.keys(vehicleTemps);
    const data = vehicles.map(vId => {
        const temps = vehicleTemps[vId];
        return {
            min: Math.min(...temps),
            max: Math.max(...temps),
            avg: temps.reduce((a, b) => a + b, 0) / temps.length
        };
    });

    charts.tempRange = new Chart(ctx, {
        type: 'line',
        data: {
            labels: vehicles.map(v => `Vehicle ${v}`),
            datasets: [
                {
                    label: 'Max Temp',
                    data: data.map(d => d.max),
                    borderColor: '#ff6b35',
                    backgroundColor: 'rgba(255, 107, 53, 0.1)',
                    fill: false
                },
                {
                    label: 'Avg Temp',
                    data: data.map(d => d.avg),
                    borderColor: '#3282b8',
                    backgroundColor: 'rgba(50, 130, 184, 0.1)',
                    fill: false
                },
                {
                    label: 'Min Temp',
                    data: data.map(d => d.min),
                    borderColor: '#4caf50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: '#ffffff' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// Create Analytics RPM Chart
function createAnalyticsRPMChart(readings) {
    const ctx = document.getElementById('analyticsRPMChart');
    if (!ctx) return;

    if (charts.analyticsRPM) {
        charts.analyticsRPM.destroy();
    }

    // Calculate RPM statistics by vehicle
    const vehicleRPM = {};
    readings.forEach(r => {
        if (r.rpm != null && r.vehicleId) {
            if (!vehicleRPM[r.vehicleId]) {
                vehicleRPM[r.vehicleId] = [];
            }
            vehicleRPM[r.vehicleId].push(r.rpm);
        }
    });

    const vehicles = Object.keys(vehicleRPM).slice(0, 10); // Limit to 10 vehicles
    const avgRPMs = vehicles.map(vId => {
        const rpms = vehicleRPM[vId];
        return Math.round(rpms.reduce((a, b) => a + b, 0) / rpms.length);
    });

    charts.analyticsRPM = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: vehicles.map(v => `V-${v}`),
            datasets: [{
                label: 'Average RPM',
                data: avgRPMs,
                backgroundColor: 'rgba(156, 39, 176, 0.8)',
                borderColor: 'rgba(156, 39, 176, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { 
                        color: '#ffffff',
                        callback: function(value) {
                            return value + ' RPM';
                        }
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// Create Fuel Efficiency Chart
function createFuelEfficiencyChart(readings) {
    const ctx = document.getElementById('fuelEfficiencyChart');
    if (!ctx) return;

    if (charts.fuelEfficiency) {
        charts.fuelEfficiency.destroy();
    }

    // Calculate fuel efficiency (km per fuel unit consumed) by vehicle
    const vehicleData = {};
    readings.forEach(r => {
        if (r.distance != null && r.fuelLevel != null && r.vehicleId) {
            if (!vehicleData[r.vehicleId]) {
                vehicleData[r.vehicleId] = { 
                    totalDistance: 0, 
                    fuelConsumed: 0,
                    initialFuel: r.fuelLevel,
                    lastFuel: r.fuelLevel
                };
            }
            vehicleData[r.vehicleId].totalDistance = Math.max(vehicleData[r.vehicleId].totalDistance, r.distance);
            vehicleData[r.vehicleId].lastFuel = r.fuelLevel;
        }
    });

    const vehicles = Object.keys(vehicleData).slice(0, 10);
    const efficiencies = vehicles.map(vId => {
        const data = vehicleData[vId];
        const fuelUsed = Math.max(1, data.initialFuel - data.lastFuel);
        const distanceKm = data.totalDistance / 1000;
        return (distanceKm / fuelUsed).toFixed(2);
    });

    charts.fuelEfficiency = new Chart(ctx, {
        type: 'line',
        data: {
            labels: vehicles.map(v => `V-${v}`),
            datasets: [{
                label: 'Fuel Efficiency (km/L)',
                data: efficiencies,
                backgroundColor: 'rgba(255, 193, 7, 0.2)',
                borderColor: 'rgba(255, 193, 7, 1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { 
                        color: '#ffffff',
                        callback: function(value) {
                            return value + ' km/L';
                        }
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// ==================== REAL-TIME PAGE ====================

// Load Real-Time Data
async function loadRealTimeData() {
    const vehicles = await getVehicles();
    const realtimeGrid = document.getElementById('realtimeGrid');
    realtimeGrid.innerHTML = '';

    for (const vehicle of vehicles) {
        const readings = await getVehicleReadings(vehicle.id, 1);
        const latestReading = readings[0] || {};

        const card = document.createElement('div');
        card.className = 'realtime-card';
        card.innerHTML = `
            <div class="realtime-header">
                <h3 class="realtime-title">${vehicle.name || 'Unknown Vehicle'}</h3>
                <div class="live-indicator">
                    <span class="live-dot"></span>
                    <span>LIVE</span>
                </div>
            </div>
            <div class="realtime-metrics">
                <div class="metric-item">
                    <div class="metric-label">Speed</div>
                    <div class="metric-value">
                        ${latestReading.speed?.toFixed(1) || 0}
                        <span class="metric-unit">km/h</span>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Temperature</div>
                    <div class="metric-value">
                        ${latestReading.engineTemp?.toFixed(1) || 0}
                        <span class="metric-unit">°C</span>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Latitude</div>
                    <div class="metric-value">
                        ${latestReading.latitude?.toFixed(6) || 'N/A'}
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-label">Longitude</div>
                    <div class="metric-value">
                        ${latestReading.longitude?.toFixed(6) || 'N/A'}
                    </div>
                </div>
            </div>
        `;

        realtimeGrid.appendChild(card);
    }
}

// Start Real-Time Updates
function startRealTimeUpdates() {
    setInterval(async () => {
        const currentPage = document.querySelector('.page.active');

        if (currentPage && currentPage.id === 'overviewPage') {
            await loadDashboardData();
        } else if (currentPage && currentPage.id === 'realtimePage') {
            await loadRealTimeData();
        }
    }, 10000); // Update every 10 seconds
}

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    initAuthPage();
});
