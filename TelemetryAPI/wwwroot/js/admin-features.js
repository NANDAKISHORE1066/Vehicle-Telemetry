// ==================== ADMIN FEATURES ====================

// Check if current user is admin
function isAdmin() {
    return currentUserType === 'Admin' || currentUserType === 'admin';
}

// Initialize Admin Controls
function initAdminControls() {
    if (!isAdmin()) {
        // Hide all admin controls for regular users
        document.querySelectorAll('.admin-controls').forEach(el => el.remove());
        document.body.classList.add('user-view');
        return;
    }

    // Admin is logged in - show admin badge
    const userRole = document.getElementById('currentUserRole');
    if (userRole) {
        userRole.innerHTML = '<span class="admin-badge"><i class="fas fa-shield-alt"></i> ADMIN</span>';
    }

    // Setup admin button event listeners
    setupAdminButtons();
}

// Setup Admin Button Event Listeners
function setupAdminButtons() {
    // Load More Data Button
    const loadMoreBtn = document.getElementById('loadMoreDataBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', handleLoadMoreData);
    }

    // Delete Data Button
    const deleteDataBtn = document.getElementById('deleteDataBtn');
    if (deleteDataBtn) {
        deleteDataBtn.addEventListener('click', handleDeleteDataConfirm);
    }

    // Export Data Button
    const exportDataBtn = document.getElementById('exportDataBtn');
    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', handleExportData);
    }

    // Delete Vehicle Buttons (dynamic)
    document.addEventListener('click', (e) => {
        if (e.target.closest('.delete-vehicle-btn')) {
            const vehicleId = e.target.closest('.delete-vehicle-btn').dataset.vehicleId;
            handleDeleteVehicle(vehicleId);
        }
    });
}

// Load More Data (Admin Only)
async function handleLoadMoreData() {
    const btn = document.getElementById('loadMoreDataBtn');
    const indicator = document.getElementById('loadingIndicator');

    if (!currentUser) {
        alert('Please login first');
        return;
    }

    try {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';

        if (indicator) {
            indicator.style.display = 'flex';
            indicator.innerHTML = '<div class="spinner"></div> <span>Generating new vehicle readings...</span>';
        }

        console.log('Calling API to generate more readings...');

        // Generate more readings (bypass threshold for admin) - using query parameters
        const response = await fetch(`${API_BASE_URL}/DataManagement/generate-readings?countPerVehicle=10&adminUsername=${currentUser.username}&bypassThreshold=true`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('API Response:', data);

        if (response.ok) {
            if (indicator) {
                indicator.innerHTML = `<i class="fas fa-check-circle" style="color: #4CAF50;"></i> 
                    <span style="color: #4CAF50;">Successfully generated ${data.totalReadings || 0} new readings!</span>`;
            }

            console.log('Data generated successfully, refreshing UI...');

            // Immediately refresh all data and UI
            await refreshDashboardAfterUpdate();

            // Hide indicator after showing success message briefly
            setTimeout(() => {
                if (indicator) indicator.style.display = 'none';
            }, 2000);

        } else {
            throw new Error(data.message || 'Failed to generate data');
        }
    } catch (error) {
        console.error('Load more data error:', error);
        if (indicator) {
            indicator.innerHTML = `<i class="fas fa-exclamation-circle" style="color: #f44336;"></i> 
                <span style="color: #f44336;">Error: ${error.message}</span>`;
        }
        alert('Failed to load more data: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-plus-circle"></i> Load More Data';
    }
}

// Refresh Dashboard After Data Update
async function refreshDashboardAfterUpdate() {
    console.log('Refreshing dashboard after update...');

    try {
        // Fetch fresh data from backend
        const vehicles = await getVehicles();
        const readings = await fetch(`${API_BASE_URL}/Readings`).then(r => r.json());

        console.log('Fresh data loaded - Vehicles:', vehicles.length, 'Readings:', readings.length);

        // Update all stats
        if (typeof updateStats === 'function') {
            updateStats(vehicles, readings);
        }

        // Re-apply current filters to update charts with new data
        if (typeof applyFilters === 'function') {
            await applyFilters();
        } else {
            // If filters not active, just reload charts directly
            if (typeof initializeAllCharts === 'function') {
                await initializeAllCharts();
            }
        }

        // Update vehicles page if visible
        const vehiclesPage = document.getElementById('vehiclesPage');
        if (vehiclesPage && vehiclesPage.classList.contains('active')) {
            if (typeof loadVehicles === 'function') {
                await loadVehicles();
            }
        }

        console.log('Dashboard refresh complete!');
    } catch (error) {
        console.error('Error refreshing dashboard:', error);
    }
}

// Delete Data Confirmation
function handleDeleteDataConfirm() {
    showDeleteConfirmModal(
        'Delete All Data',
        'Are you sure you want to delete ALL vehicle readings? This action cannot be undone!',
        handleDeleteAllData
    );
}

// Delete All Data (Admin Only)
async function handleDeleteAllData() {
    const btn = document.getElementById('deleteDataBtn');
    const indicator = document.getElementById('loadingIndicator');

    try {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';

        if (indicator) {
            indicator.style.display = 'flex';
            indicator.innerHTML = '<div class="spinner"></div> <span>Deleting all readings...</span>';
        }

        console.log('Calling API to delete all readings...');

        const response = await fetch(`${API_BASE_URL}/DataManagement/clear-readings`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('Delete API Response:', data);

        if (response.ok) {
            if (indicator) {
                indicator.innerHTML = `<i class="fas fa-check-circle" style="color: #4CAF50;"></i> 
                    <span style="color: #4CAF50;">Successfully deleted ${data.deletedCount || 0} readings!</span>`;
            }

            console.log('Data deleted successfully, refreshing UI...');

            // Immediately refresh all data and UI
            await refreshDashboardAfterUpdate();

            // Hide indicator after showing success message briefly
            setTimeout(() => {
                if (indicator) indicator.style.display = 'none';
            }, 2000);

        } else {
            throw new Error(data.message || 'Failed to delete data');
        }
    } catch (error) {
        console.error('Delete data error:', error);
        if (indicator) {
            indicator.innerHTML = `<i class="fas fa-exclamation-circle" style="color: #f44336;"></i> 
                <span style="color: #f44336;">Error: ${error.message}</span>`;
        }
        alert('Failed to delete data: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-trash-alt"></i> Delete All Data';
    }
}

// Delete Single Vehicle
async function handleDeleteVehicle(vehicleId) {
    showDeleteConfirmModal(
        'Delete Vehicle',
        'Are you sure you want to delete this vehicle and all its readings?',
        async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/Vehicles/${vehicleId}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    alert('Vehicle deleted successfully!');
                    loadVehicles(); // Reload vehicles list
                    loadDashboardData(); // Update stats
                } else {
                    const data = await response.json();
                    throw new Error(data.message || 'Failed to delete vehicle');
                }
            } catch (error) {
                console.error('Delete vehicle error:', error);
                alert('Failed to delete vehicle: ' + error.message);
            }
        }
    );
}

// Export Data (Admin Only)
async function handleExportData() {
    try {
        const btn = document.getElementById('exportDataBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';

        // Fetch all data
        const [vehicles, readings] = await Promise.all([
            getVehicles(),
            fetch(`${API_BASE_URL}/Readings`).then(r => r.json())
        ]);

        // Create CSV content
        const csvContent = generateCSV(vehicles, readings);

        // Download file
        downloadCSV(csvContent, `telemetry-export-${new Date().toISOString().split('T')[0]}.csv`);

        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-download"></i> Export Data';
    } catch (error) {
        console.error('Export error:', error);
        alert('Failed to export data: ' + error.message);
        const btn = document.getElementById('exportDataBtn');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-download"></i> Export Data';
    }
}

// Generate CSV from data
function generateCSV(vehicles, readings) {
    let csv = 'Vehicle ID,Vehicle Name,Model,Type,Reading ID,Speed,Engine Temp,Fuel Level,RPM,Distance,Timestamp\n';

    readings.forEach(reading => {
        const vehicle = vehicles.find(v => v.id === reading.vehicleId);
        csv += `${reading.vehicleId},${vehicle?.name || 'Unknown'},${vehicle?.model || 'N/A'},${vehicle?.type || 'N/A'},${reading.id},${reading.speed},${reading.engineTemp},${reading.fuelLevel},${reading.rpm},${reading.distance},${reading.timestamp}\n`;
    });

    return csv;
}

// Download CSV file
function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Show Delete Confirmation Modal
function showDeleteConfirmModal(title, message, onConfirm) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('deleteConfirmModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'deleteConfirmModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h2 id="modalTitle">Confirm Delete</h2>
                </div>
                <div class="modal-body" id="modalMessage">
                    Are you sure you want to proceed?
                </div>
                <div class="modal-actions">
                    <button class="btn btn-cancel" id="modalCancelBtn">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                    <button class="btn btn-confirm" id="modalConfirmBtn">
                        <i class="fas fa-trash-alt"></i> Delete
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Cancel button
        document.getElementById('modalCancelBtn').addEventListener('click', () => {
            modal.classList.remove('active');
        });

        // Click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }

    // Update content
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;

    // Set confirm action
    const confirmBtn = document.getElementById('modalConfirmBtn');
    confirmBtn.onclick = () => {
        modal.classList.remove('active');
        onConfirm();
    };

    // Show modal
    modal.classList.add('active');
}

// ==================== FILTER FUNCTIONS ====================

let currentFilter = 'all';
let currentTimeRange = 'today';
let searchQuery = '';

// Initialize Filters
function initFilters() {
    // Time range filters
    document.querySelectorAll('.filter-btn[data-range]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update active state
            document.querySelectorAll('.filter-btn[data-range]').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            currentTimeRange = e.target.dataset.range;
            applyFilters();
        });
    });

    // Vehicle type filters
    document.querySelectorAll('.filter-btn[data-type]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update active state
            document.querySelectorAll('.filter-btn[data-type]').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            currentFilter = e.target.dataset.type;
            applyFilters();
        });
    });

    // Search bar functionality
    const searchInput = document.getElementById('vehicleSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            applyFilters();
        });

        // Clear search on Escape key
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchInput.value = '';
                searchQuery = '';
                applyFilters();
            }
        });
    }
}

// Apply Filters
async function applyFilters() {
    try {
        const vehicles = await getVehicles();
        const readings = await fetch(`${API_BASE_URL}/Readings`).then(r => r.json());

        // Filter by vehicle type
        let filteredVehicles = currentFilter === 'all' 
            ? vehicles 
            : vehicles.filter(v => v.type.toLowerCase() === currentFilter.toLowerCase());

        // Filter by search query
        if (searchQuery) {
            filteredVehicles = filteredVehicles.filter(v => {
                const nameMatch = v.name && v.name.toLowerCase().includes(searchQuery);
                const modelMatch = v.model && v.model.toLowerCase().includes(searchQuery);
                const typeMatch = v.type && v.type.toLowerCase().includes(searchQuery);
                const idMatch = v.id && v.id.toString().includes(searchQuery);
                return nameMatch || modelMatch || typeMatch || idMatch;
            });
        }

        // Filter readings by time range
        let filteredReadings = filterByTimeRange(readings, currentTimeRange);

        // Filter readings to only include selected vehicle types
        if (currentFilter !== 'all' || searchQuery) {
            const vehicleIds = filteredVehicles.map(v => v.id);
            filteredReadings = filteredReadings.filter(r => vehicleIds.includes(r.vehicleId));
        }

        // Update charts with filtered data
        updateChartsWithFilteredData(filteredVehicles, filteredReadings);

        // Update stats
        updateStatsWithFilteredData(filteredVehicles, filteredReadings);

        // Show search results count
        if (searchQuery) {
            console.log(`Search results: ${filteredVehicles.length} vehicles found`);
        }
    } catch (error) {
        console.error('Filter error:', error);
    }
}

// Filter readings by time range
function filterByTimeRange(readings, range) {
    const now = new Date();
    let startDate;

    switch(range) {
        case 'today':
            startDate = new Date(now.setHours(0, 0, 0, 0));
            break;
        case 'week':
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
        case 'month':
            startDate = new Date(now.setMonth(now.getMonth() - 1));
            break;
        case 'all':
        default:
            return readings;
    }

    return readings.filter(r => new Date(r.timestamp) >= startDate);
}

// Update charts with filtered data
function updateChartsWithFilteredData(vehicles, readings) {
    console.log('Updating charts with filtered data:', { vehicles: vehicles.length, readings: readings.length });

    // Re-render all overview charts with filtered data
    if (typeof renderFuelDistributionChart === 'function') {
        renderFuelDistributionChart(readings);
    }
    if (typeof renderRPMDistributionChart === 'function') {
        renderRPMDistributionChart(readings);
    }
    if (typeof renderDistanceChart === 'function') {
        renderDistanceChart(vehicles, readings);
    }
    if (typeof renderSpeedDistributionChart === 'function') {
        renderSpeedDistributionChart(readings);
    }
    if (typeof renderFuelSpeedChart === 'function') {
        renderFuelSpeedChart(readings);
    }
}

// Update stats with filtered data
function updateStatsWithFilteredData(vehicles, readings) {
    // Total Vehicles
    document.getElementById('totalVehicles').textContent = vehicles.length;

    // Active Vehicles (vehicles with recent readings)
    const recentThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000); // Last 24 hours
    const activeVehicleIds = new Set(
        readings.filter(r => new Date(r.timestamp) >= recentThreshold).map(r => r.vehicleId)
    );
    document.getElementById('activeVehicles').textContent = activeVehicleIds.size;

    // Average Speed
    const avgSpeed = readings.length > 0 
        ? (readings.reduce((sum, r) => sum + (r.speed || 0), 0) / readings.length).toFixed(1)
        : 0;
    document.getElementById('avgSpeed').textContent = avgSpeed + ' km/h';

    // Average Temperature
    const validTemps = readings.filter(r => r.engineTemp != null);
    const avgTemp = validTemps.length > 0
        ? (validTemps.reduce((sum, r) => sum + r.engineTemp, 0) / validTemps.length).toFixed(1)
        : 0;
    const avgTempEl = document.getElementById('avgTemp');
    if (avgTempEl) {
        avgTempEl.textContent = avgTemp + '°C';
    }

    // Average Fuel Level
    const validFuel = readings.filter(r => r.fuelLevel != null);
    const avgFuel = validFuel.length > 0
        ? (validFuel.reduce((sum, r) => sum + r.fuelLevel, 0) / validFuel.length).toFixed(1)
        : 0;
    const avgFuelEl = document.getElementById('avgFuel');
    if (avgFuelEl) {
        avgFuelEl.textContent = avgFuel + '%';
    }

    // Alerts Count (low fuel, high temp)
    let alertsCount = 0;
    readings.forEach(r => {
        if (r.fuelLevel && r.fuelLevel < 20) alertsCount++;
        if (r.engineTemp && r.engineTemp > 100) alertsCount++;
    });
    document.getElementById('alertsCount').textContent = alertsCount;
}
