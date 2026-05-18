// ==================== CHART RENDERING FUNCTIONS ====================

// Initialize all charts
async function initializeAllCharts() {
    try {
        const [vehicles, readings] = await Promise.all([
            getVehicles(),
            fetch(`${API_BASE_URL}/Readings`).then(r => r.json())
        ]);

        // Render all charts
        renderFuelDistributionChart(readings);
        renderRPMDistributionChart(readings);
        renderDistanceChart(vehicles, readings);
        renderSpeedDistributionChart(readings);
        renderFuelSpeedChart(readings);

        console.log('All charts initialized successfully');
    } catch (error) {
        console.error('Error initializing charts:', error);
    }
}

// Fuel Level Distribution (Donut Chart)
function renderFuelDistributionChart(readings) {
    const ctx = document.getElementById('fuelDistChart');
    if (!ctx) return;

    // Group readings by fuel level ranges
    const fuelRanges = {
        'Empty (0-20%)': 0,
        'Low (21-40%)': 0,
        'Medium (41-60%)': 0,
        'Good (61-80%)': 0,
        'Full (81-100%)': 0
    };

    readings.forEach(r => {
        const fuel = r.fuelLevel || 0;
        if (fuel <= 20) fuelRanges['Empty (0-20%)']++;
        else if (fuel <= 40) fuelRanges['Low (21-40%)']++;
        else if (fuel <= 60) fuelRanges['Medium (41-60%)']++;
        else if (fuel <= 80) fuelRanges['Good (61-80%)']++;
        else fuelRanges['Full (81-100%)']++;
    });

    const data = {
        labels: Object.keys(fuelRanges),
        datasets: [{
            label: 'Fuel Distribution',
            data: Object.values(fuelRanges),
            backgroundColor: [
                'rgba(244, 67, 54, 0.8)',   // Red - Empty
                'rgba(255, 152, 0, 0.8)',   // Orange - Low
                'rgba(255, 235, 59, 0.8)',  // Yellow - Medium
                'rgba(76, 175, 80, 0.8)',   // Green - Good
                'rgba(33, 150, 243, 0.8)'   // Blue - Full
            ],
            borderColor: 'var(--border-color)',
            borderWidth: 2
        }]
    };

    if (charts.fuelDistChart) {
        charts.fuelDistChart.destroy();
    }

    charts.fuelDistChart = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#ffffff',
                        font: { size: 10 },
                        padding: 10
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// RPM Distribution (Bar Chart)
function renderRPMDistributionChart(readings) {
    const ctx = document.getElementById('rpmDistChart');
    if (!ctx) return;

    // Group RPM into ranges
    const rpmRanges = {
        '0-1000': 0,
        '1001-2000': 0,
        '2001-3000': 0,
        '3001-4000': 0,
        '4000+': 0
    };

    readings.forEach(r => {
        const rpm = r.rpm || 0;
        if (rpm <= 1000) rpmRanges['0-1000']++;
        else if (rpm <= 2000) rpmRanges['1001-2000']++;
        else if (rpm <= 3000) rpmRanges['2001-3000']++;
        else if (rpm <= 4000) rpmRanges['3001-4000']++;
        else rpmRanges['4000+']++;
    });

    const data = {
        labels: Object.keys(rpmRanges),
        datasets: [{
            label: 'Number of Readings',
            data: Object.values(rpmRanges),
            backgroundColor: 'rgba(156, 39, 176, 0.8)',
            borderColor: 'rgba(156, 39, 176, 1)',
            borderWidth: 2
        }]
    };

    if (charts.rpmDistChart) {
        charts.rpmDistChart.destroy();
    }

    charts.rpmDistChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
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
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Readings: ${context.parsed.y}`;
                        }
                    }
                }
            }
        }
    });
}

// Distance Traveled (Line Chart by Vehicle)
function renderDistanceChart(vehicles, readings) {
    const ctx = document.getElementById('distanceChart');
    if (!ctx) return;

    // Calculate total distance per vehicle
    const vehicleDistances = {};

    readings.forEach(r => {
        if (!vehicleDistances[r.vehicleId]) {
            vehicleDistances[r.vehicleId] = 0;
        }
        vehicleDistances[r.vehicleId] += (r.distance || 0);
    });

    const labels = [];
    const distances = [];
    const colors = [];

    vehicles.forEach(v => {
        const distance = vehicleDistances[v.id] || 0;
        labels.push(v.name || `Vehicle ${v.id}`);
        distances.push((distance / 1000).toFixed(2)); // Convert to km
        colors.push(getVehicleColor(v.type));
    });

    const data = {
        labels: labels,
        datasets: [{
            label: 'Distance (km)',
            data: distances,
            backgroundColor: colors.map(c => c + '80'), // Add transparency
            borderColor: colors,
            borderWidth: 2
        }]
    };

    if (charts.distanceChart) {
        charts.distanceChart.destroy();
    }

    charts.distanceChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { 
                        color: '#ffffff',
                        callback: function(value) {
                            return value + ' km';
                        }
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { 
                        color: '#ffffff',
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Distance: ${context.parsed.y} km`;
                        }
                    }
                }
            }
        }
    });
}

// Speed Distribution (Area Chart)
function renderSpeedDistributionChart(readings) {
    const ctx = document.getElementById('speedDistChart');
    if (!ctx) return;

    // Group speeds into ranges
    const speedRanges = {
        '0-20': 0,
        '21-40': 0,
        '41-60': 0,
        '61-80': 0,
        '81-100': 0,
        '100+': 0
    };

    readings.forEach(r => {
        const speed = r.speed || 0;
        if (speed <= 20) speedRanges['0-20']++;
        else if (speed <= 40) speedRanges['21-40']++;
        else if (speed <= 60) speedRanges['41-60']++;
        else if (speed <= 80) speedRanges['61-80']++;
        else if (speed <= 100) speedRanges['81-100']++;
        else speedRanges['100+']++;
    });

    const data = {
        labels: Object.keys(speedRanges).map(r => r + ' km/h'),
        datasets: [{
            label: 'Number of Readings',
            data: Object.values(speedRanges),
            backgroundColor: 'rgba(0, 188, 212, 0.3)',
            borderColor: 'rgba(0, 188, 212, 1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    };

    if (charts.speedDistChart) {
        charts.speedDistChart.destroy();
    }

    charts.speedDistChart = new Chart(ctx, {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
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
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Readings: ${context.parsed.y}`;
                        }
                    }
                }
            }
        }
    });
}

// Fuel vs Speed (Scatter Chart)
function renderFuelSpeedChart(readings) {
    const ctx = document.getElementById('fuelSpeedChart');
    if (!ctx) return;

    // Sample data points (limit to 200 for performance)
    const sampleSize = Math.min(readings.length, 200);
    const step = Math.floor(readings.length / sampleSize);
    const dataPoints = [];

    for (let i = 0; i < readings.length; i += step) {
        const r = readings[i];
        if (r.fuelLevel && r.speed) {
            dataPoints.push({
                x: r.fuelLevel,
                y: r.speed
            });
        }
    }

    const data = {
        datasets: [{
            label: 'Fuel vs Speed',
            data: dataPoints,
            backgroundColor: 'rgba(255, 160, 0, 0.6)',
            borderColor: 'rgba(255, 160, 0, 1)',
            borderWidth: 1,
            pointRadius: 4,
            pointHoverRadius: 6
        }]
    };

    if (charts.fuelSpeedChart) {
        charts.fuelSpeedChart.destroy();
    }

    charts.fuelSpeedChart = new Chart(ctx, {
        type: 'scatter',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Fuel Level (%)',
                        color: '#ffffff'
                    },
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Speed (km/h)',
                        color: '#ffffff'
                    },
                    ticks: { color: '#ffffff' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Fuel: ${context.parsed.x}%, Speed: ${context.parsed.y} km/h`;
                        }
                    }
                }
            }
        }
    });
}

// Helper function to get vehicle type color
function getVehicleColor(type) {
    const colors = {
        'Bike': '#e74c3c',
        'Car': '#3498db',
        'Truck': '#f39c12',
        'Bus': '#9b59b6',
        'Van': '#1abc9c'
    };
    return colors[type] || '#3498db';
}
