// Enhanced Vehicle Loading with Pagination
let vehiclesPagination = null;

async function loadVehicles() {
    const vehicles = await getVehicles();

    if (!vehiclesPagination) {
        const pageSize = parseInt(document.getElementById('vehiclesPageSize')?.value || 20);
        vehiclesPagination = new PaginationManager('vehiclesList', {
            pageSize: pageSize,
            renderCallback: renderVehicleCard
        });

        // Page size change handler
        document.getElementById('vehiclesPageSize')?.addEventListener('change', (e) => {
            vehiclesPagination.changePageSize(parseInt(e.target.value));
        });
    }

    vehiclesPagination.setItems(vehicles);
}

function renderVehicleCard(vehicle, container) {
    const card = document.createElement('div');
    card.className = 'vehicle-card-xs';

    const typeIcon = getVehicleTypeIcon(vehicle.type);
    const typeColor = getVehicleTypeColor(vehicle.type);

    card.innerHTML = `
        <div class="card-header">
            <div class="card-title">${vehicle.name || 'Unknown'}</div>
            <div class="card-icon" style="color: ${typeColor}">
                <i class="${typeIcon}"></i>
            </div>
        </div>
        <div class="card-body">
            <div class="card-meta">
                <span><i class="fas fa-cog"></i> ${vehicle.model || 'N/A'}</span>
                <span style="background: ${typeColor}; padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">${vehicle.type}</span>
            </div>
            <div class="card-meta">
                <span><i class="far fa-calendar"></i> ${new Date(vehicle.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
    `;

    card.onclick = () => showVehicleDetails(vehicle);
    container.appendChild(card);
}

function getVehicleTypeIcon(type) {
    const icons = {
        'Bike': 'fas fa-motorcycle',
        'Car': 'fas fa-car',
        'Truck': 'fas fa-truck',
        'Bus': 'fas fa-bus',
        'Van': 'fas fa-shuttle-van'
    };
    return icons[type] || 'fas fa-car';
}

function getVehicleTypeColor(type) {
    const colors = {
        'Bike': '#e74c3c',
        'Car': '#3498db',
        'Truck': '#f39c12',
        'Bus': '#9b59b6',
        'Van': '#1abc9c'
    };
    return colors[type] || '#3498db';
}

async function showVehicleDetails(vehicle) {
    const readings = await getVehicleReadings(vehicle.id, 10);
    const latestReading = readings[0];

    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
        background: var(--card-bg);
        border-radius: 12px;
        padding: 24px;
        max-width: 600px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        border: 1px solid var(--border-color);
    `;

    content.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2 style="margin: 0; color: var(--text-primary);">${vehicle.name}</h2>
            <button onclick="this.closest('div[style*=fixed]').remove()" 
                style="background: var(--accent-orange); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
                <i class="fas fa-times"></i> Close
            </button>
        </div>

        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px;">
            <div style="background: var(--secondary-bg); padding: 12px; border-radius: 8px;">
                <div style="color: var(--text-secondary); font-size: 0.8rem;">Model</div>
                <div style="color: var(--text-primary); font-weight: 600;">${vehicle.model}</div>
            </div>
            <div style="background: var(--secondary-bg); padding: 12px; border-radius: 8px;">
                <div style="color: var(--text-secondary); font-size: 0.8rem;">Type</div>
                <div style="color: var(--text-primary); font-weight: 600;">${vehicle.type}</div>
            </div>
        </div>

        ${latestReading ? `
        <div style="background: var(--secondary-bg); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 12px 0; font-size: 1rem;">Latest Reading</h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                <div>
                    <div style="color: var(--text-secondary); font-size: 0.75rem;">Speed</div>
                    <div style="color: var(--accent-cyan); font-size: 1.2rem; font-weight: 600;">${latestReading.speed?.toFixed(1) || 'N/A'} km/h</div>
                </div>
                <div>
                    <div style="color: var(--text-secondary); font-size: 0.75rem;">Temperature</div>
                    <div style="color: var(--accent-orange); font-size: 1.2rem; font-weight: 600;">${latestReading.engineTemp?.toFixed(1) || 'N/A'} °C</div>
                </div>
            </div>
        </div>
        ` : '<p style="color: var(--text-secondary); text-align: center;">No readings available</p>'}

        <div>
            <h3 style="margin: 0 0 12px 0; font-size: 1rem;">Recent Readings</h3>
            <div style="max-height: 200px; overflow-y: auto;">
                ${readings.slice(0, 5).map(r => `
                    <div style="background: var(--secondary-bg); padding: 8px 12px; border-radius: 6px; margin-bottom: 8px; display: flex; justify-content: space-between; font-size: 0.85rem;">
                        <span style="color: var(--text-secondary);">${new Date(r.timestamp).toLocaleString()}</span>
                        <span style="color: var(--text-primary);">${r.speed?.toFixed(1)} km/h | ${r.engineTemp?.toFixed(1)} °C</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    modal.onclick = (e) => {
        if (e.target === modal) modal.remove();
    };
}
