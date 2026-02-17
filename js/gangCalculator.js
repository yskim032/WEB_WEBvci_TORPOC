// Gang Calculator Module
// Handles gang split calculations based on container data

// Calculate Gang Split
function calculateGangSplit() {
    // Get all containers from discharge, load, and shifting
    let totalMoves = 0;

    // Count discharge containers
    const dischargeTbody = document.getElementById('discharge-tbody');
    const dischargeRows = dischargeTbody.querySelectorAll('tr');
    dischargeRows.forEach(row => {
        const numberInput = row.querySelector('.container-number');
        if (numberInput) {
            totalMoves += parseInt(numberInput.value) || 0;
        }
    });

    // Count load containers
    const loadTbody = document.getElementById('load-tbody');
    const loadRows = loadTbody.querySelectorAll('tr');
    loadRows.forEach(row => {
        const numberInput = row.querySelector('.container-number');
        if (numberInput) {
            totalMoves += parseInt(numberInput.value) || 0;
        }
    });

    // Count shifting (Restow counts as 2x, Shift counts as 1x)
    const shiftingTbody = document.getElementById('shifting-tbody');
    const shiftingRows = shiftingTbody.querySelectorAll('tr');
    shiftingRows.forEach(row => {
        const typeSelect = row.querySelector('.shifting-type');
        const valueInput = row.querySelector('.shifting-value');
        if (typeSelect && valueInput) {
            const type = typeSelect.value;
            const value = parseInt(valueInput.value) || 0;
            totalMoves += type === 'Restow' ? value * 2 : value;
        }
    });

    // Get max crane count from Gang Work
    const gangWorkTbody = document.getElementById('gang-work-tbody');
    const gangWorkRows = gangWorkTbody.querySelectorAll('tr');
    let maxCranes = 0;

    gangWorkRows.forEach(row => {
        const countInput = row.querySelector('.gang-work-count');
        if (countInput) {
            const count = parseInt(countInput.value) || 0;
            maxCranes = Math.max(maxCranes, count);
        }
    });

    // Default to 4 cranes if no gang work data
    if (maxCranes === 0) {
        maxCranes = 4;
    }

    // Update summary labels
    document.getElementById('total-moves').textContent = `Total Moves: ${totalMoves}`;
    document.getElementById('total-cranes').textContent = `Total Cranes: ${maxCranes}`;

    // Distribute containers across cranes
    const containersPerCrane = Math.floor(totalMoves / maxCranes);
    const remainder = totalMoves % maxCranes;

    // Clear all crane fields
    for (let i = 1; i <= 8; i++) {
        const craneInput = document.getElementById(`crane-${i}`);
        if (craneInput) {
            craneInput.value = '';
        }
    }

    // Assign containers to cranes
    for (let i = 1; i <= maxCranes; i++) {
        const craneInput = document.getElementById(`crane-${i}`);
        if (craneInput) {
            let assignedContainers = containersPerCrane;
            // Distribute remainder to first few cranes
            if (i <= remainder) {
                assignedContainers++;
            }
            craneInput.value = assignedContainers;
        }
    }

    alert(`Gang Split calculated!\nTotal Moves: ${totalMoves}\nCranes: ${maxCranes}\nContainers per crane: ${containersPerCrane}${remainder > 0 ? ` (+${remainder} distributed)` : ''}`);
}

// Make function globally accessible
window.calculateGangSplit = calculateGangSplit;
