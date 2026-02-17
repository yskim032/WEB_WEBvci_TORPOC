// Time Calculator Module
// Handles auto-calculation of related times when docked/sailed times are entered

// Parse datetime string (YYYYMMDD HHMM) to Date object
function parseDateTime(dateTimeStr) {
    if (!dateTimeStr || dateTimeStr.length < 13) return null;

    const year = parseInt(dateTimeStr.substring(0, 4));
    const month = parseInt(dateTimeStr.substring(4, 6)) - 1;
    const day = parseInt(dateTimeStr.substring(6, 8));
    const hour = parseInt(dateTimeStr.substring(9, 11));
    const minute = parseInt(dateTimeStr.substring(11, 13));

    return new Date(year, month, day, hour, minute);
}

// Format Date object to datetime string (YYYYMMDD HHMM)
function formatDateTime(date) {
    if (!date || !(date instanceof Date) || isNaN(date)) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');

    return `${year}${month}${day} ${hour}${minute}`;
}

// Add minutes to a date
function addMinutes(date, minutes) {
    if (!date) return null;
    const result = new Date(date);
    result.setMinutes(result.getMinutes() + minutes);
    return result;
}

// Add hours to a date
function addHours(date, hours) {
    if (!date) return null;
    const result = new Date(date);
    result.setHours(result.getHours() + hours);
    return result;
}

// Handle Docked Time Change
function handleDockedTimeChange(dockedTimeStr) {
    if (!dockedTimeStr || dockedTimeStr.length < 13) return;

    const docked = parseDateTime(dockedTimeStr);
    if (!docked) return;

    // Calculate related times for Arrival tab
    // Mooring: Docked - 5min to Docked + 10min
    const mooringFrom = addMinutes(docked, -5);
    const mooringTo = addMinutes(docked, 10);

    // Pilots: Docked - 1hr to Docked + 30min
    const pilotFrom = addHours(docked, -1);
    const pilotTo = addMinutes(docked, 30);

    // Tugs: Docked - 1hr to Docked + 1hr
    const tugFrom = addHours(docked, -1);
    const tugTo = addHours(docked, 1);

    // Gangway Down: Docked + 30min (Operations tab)
    const gangwayDown = addMinutes(docked, 30);

    // Update Arrival tab fields
    setFieldValue('arr-mooring-from', formatDateTime(mooringFrom));
    setFieldValue('arr-mooring-to', formatDateTime(mooringTo));
    setFieldValue('arr-pilot-from', formatDateTime(pilotFrom));
    setFieldValue('arr-pilot-to', formatDateTime(pilotTo));

    // Update first tug in Arrival tab
    const firstArrTugFrom = document.querySelector('.arr-tug-from');
    const firstArrTugTo = document.querySelector('.arr-tug-to');
    if (firstArrTugFrom) {
        firstArrTugFrom.value = formatDateTime(tugFrom);
        triggerInputEvent(firstArrTugFrom);
    }
    if (firstArrTugTo) {
        firstArrTugTo.value = formatDateTime(tugTo);
        triggerInputEvent(firstArrTugTo);
    }

    // Update all other arrival tugs with same times
    const allArrTugFroms = document.querySelectorAll('.arr-tug-from');
    const allArrTugTos = document.querySelectorAll('.arr-tug-to');
    allArrTugFroms.forEach(input => {
        input.value = formatDateTime(tugFrom);
        triggerInputEvent(input);
    });
    allArrTugTos.forEach(input => {
        input.value = formatDateTime(tugTo);
        triggerInputEvent(input);
    });

    // Update Gangway Down in Operations tab
    setFieldValue('gangway-down', formatDateTime(gangwayDown));
}

// Handle Operations Start Change
function handleOperationsStartChange(timeStr) {
    const start = parseDateTime(timeStr);
    if (!start) return;

    setFieldValue('gang-start', formatDateTime(addMinutes(start, -10)));
    setFieldValue('ope-com', timeStr);
}

// Handle Operations Finish Change
function handleOperationsFinishChange(timeStr) {
    const finish = parseDateTime(timeStr);
    if (!finish) return;

    setFieldValue('gang-finish', formatDateTime(addMinutes(finish, 10)));
    setFieldValue('ope-comp', timeStr);
}

// Handle Operations Comp Change
function handleOperationsCompChange(timeStr) {
    const comp = parseDateTime(timeStr);
    if (!comp) return;

    setFieldValue('las-comp', formatDateTime(addMinutes(comp, 10)));
}

// Handle Sailed Time Change
function handleSailedTimeChange(sailedTimeStr) {
    if (!sailedTimeStr || sailedTimeStr.length < 13) return;

    const sailed = parseDateTime(sailedTimeStr);
    if (!sailed) return;

    // Calculate related times for Departure tab
    // Unmooring: Sailed - 5min to Sailed + 10min
    const unmooringFrom = addMinutes(sailed, -5);
    const unmooringTo = addMinutes(sailed, 10);

    // Pilots: Sailed - 30min to Sailed + 1hr
    const pilotFrom = addMinutes(sailed, -30);
    const pilotTo = addHours(sailed, 1);

    // Tugs: Sailed - 1hr to Sailed + 1hr
    const tugFrom = addHours(sailed, -1);
    const tugTo = addHours(sailed, 1);

    // Update Departure tab fields
    setFieldValue('dep-mooring-from', formatDateTime(unmooringFrom));
    setFieldValue('dep-mooring-to', formatDateTime(unmooringTo));
    setFieldValue('dep-pilot-from', formatDateTime(pilotFrom));
    setFieldValue('dep-pilot-to', formatDateTime(pilotTo));

    // Update first tug in Departure tab
    const firstDepTugFrom = document.querySelector('.dep-tug-from');
    const firstDepTugTo = document.querySelector('.dep-tug-to');
    if (firstDepTugFrom) {
        firstDepTugFrom.value = formatDateTime(tugFrom);
        triggerInputEvent(firstDepTugFrom);
    }
    if (firstDepTugTo) {
        firstDepTugTo.value = formatDateTime(tugTo);
        triggerInputEvent(firstDepTugTo);
    }

    // Update all other departure tugs with same times
    const allDepTugFroms = document.querySelectorAll('.dep-tug-from');
    const allDepTugTos = document.querySelectorAll('.dep-tug-to');
    allDepTugFroms.forEach(input => {
        input.value = formatDateTime(tugFrom);
        triggerInputEvent(input);
    });
    allDepTugTos.forEach(input => {
        input.value = formatDateTime(tugTo);
        triggerInputEvent(input);
    });
}

// Date Propagation
// When a date changes, propagate it to all subsequent datetime fields
function propagateDate(changedInput, currentIndex, allDatetimeInputs) {
    const value = changedInput.value;
    if (!value || value.length < 8) return;

    const newDate = value.substring(0, 8); // Extract YYYYMMDD part
    if (newDate.length !== 8) return;

    // Define field groups for logical filtering
    const isArrival = (id, classList) => (id && id.startsWith('arr-')) || id === 'docatter' || classList.contains('arr-tug-from') || classList.contains('arr-tug-to');
    const isDeparture = (id, classList) => (id && id.startsWith('dep-')) || id === 'vesundoc-arr' || id === 'vesundoc-dep' || classList.contains('dep-tug-from') || classList.contains('dep-tug-to');
    const isOpsStart = (id) => id === 'operations-start' || id === 'gang-start' || id === 'ope-com' || id === 'gangway-down' || id === 'docatter-ops';
    const isOpsFinish = (id) => id === 'operations-finish' || id === 'gang-finish' || id === 'ope-comp' || id === 'las-comp';

    const changedId = changedInput.id;
    const changedClass = changedInput.classList;

    const changedIsDeparture = isDeparture(changedId, changedClass);
    const changedIsOpsFinish = isOpsFinish(changedId);

    // Propagate this date to subsequent datetime fields
    for (let i = currentIndex + 1; i < allDatetimeInputs.length; i++) {
        const nextInput = allDatetimeInputs[i];
        const nextId = nextInput.id;
        const nextClass = nextInput.classList;

        // SKIP RULES:
        // 1. If we changed a departure field, don't update arrival or ops fields
        if (changedIsDeparture && (isArrival(nextId, nextClass) || isOpsStart(nextId) || isOpsFinish(nextId))) {
            continue;
        }

        // 2. If we changed an ops-finish field, don't update arrival or ops-start fields
        if (changedIsOpsFinish && (isArrival(nextId, nextClass) || isOpsStart(nextId))) {
            continue;
        }

        // 3. Special case: docatter-arrival is at the top, but it should propagate to its group
        // If the next input is vesundoc-arr, we skip it unless it's currently empty (handled by normal flow)
        if (nextId === 'vesundoc-arr' && changedId !== 'vesundoc-arr') {
            // Usually Sailed is a different date, so don't auto-overwrite it from Docked if it already has a value
            if (nextInput.value && nextInput.value.length >= 8) continue;
        }

        const nextValue = nextInput.value;
        if (nextValue && nextValue.length >= 8) {
            const timePart = nextValue.substring(8);
            const newValue = newDate + timePart;
            if (nextInput.value !== newValue) {
                nextInput.value = newValue;
                triggerInputEvent(nextInput);
            }
        }
    }
}

// Helper function to set field value by ID
function setFieldValue(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (field && field.value !== value) {
        field.value = value;
        // Dispatch input event so that change listeners (like duration calculator) react
        triggerInputEvent(field);
    }
}

// Helper to trigger input event
function triggerInputEvent(element) {
    if (element) {
        element.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

// Auto-fill current date when focused
function handleDateInputFocus(input) {
    if (!input.value) {
        const now = new Date();
        const dateStr = formatDateTime(now).substring(0, 8); // Just the date part
        input.value = dateStr + ' ';
    }
}

// Calculate duration between two datetime strings
function calculateDuration(fromStr, toStr) {
    const fromDate = parseDateTime(fromStr);
    const toDate = parseDateTime(toStr);

    if (!fromDate || !toDate) return '';

    let diffMs = toDate - fromDate;
    if (diffMs < 0) return ''; // Invalid duration

    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;

    if (hours === 0 && minutes === 0) return '0m';

    let durationStr = '';
    if (hours > 0) durationStr += `${hours}h `;
    if (minutes > 0) durationStr += `${minutes}m`;

    return durationStr.trim();
}

// Update duration display
function updateDurationDisplay(fromInput, toInput, displaySpan) {
    if (!fromInput || !toInput || !displaySpan) return;

    const duration = calculateDuration(fromInput.value, toInput.value);
    displaySpan.textContent = duration ? ` - ${duration}` : '';
}

// Setup duration calculations for all fields (including dynamic ones)
function setupDurationCalculations() {
    // Static fields configuration
    const staticPairs = [
        { from: 'arr-pilot-from', to: 'arr-pilot-to', display: 'arr-pilot-duration' },
        { from: 'arr-mooring-from', to: 'arr-mooring-to', display: 'arr-mooring-duration' },
        { from: 'dep-pilot-from', to: 'dep-pilot-to', display: 'dep-pilot-duration' },
        { from: 'dep-mooring-from', to: 'dep-mooring-to', display: 'dep-mooring-duration' }
    ];

    // Handle static pairs
    staticPairs.forEach(pair => {
        const fromInput = document.getElementById(pair.from);
        const toInput = document.getElementById(pair.to);
        const displaySpan = document.getElementById(pair.display);

        if (fromInput && toInput && displaySpan) {
            const update = () => updateDurationDisplay(fromInput, toInput, displaySpan);
            fromInput.addEventListener('input', update);
            toInput.addEventListener('input', update);
            update();
        }
    });

    // Use Event Delegation for Tug entries to handle existing and future ones
    document.addEventListener('input', (e) => {
        const target = e.target;

        // Find if this input belongs to a tug entry
        const tugEntry = target.closest('.tug-entry');
        if (tugEntry) {
            const type = tugEntry.querySelector('.arr-tug-from') ? 'arr' : 'dep';
            const fromInput = tugEntry.querySelector(`.${type}-tug-from`);
            const toInput = tugEntry.querySelector(`.${type}-tug-to`);
            const displaySpan = tugEntry.querySelector('.tug-duration');

            if (fromInput && toInput && displaySpan) {
                updateDurationDisplay(fromInput, toInput, displaySpan);
            }
        }
    });

    // Perform initial calculation for all existing tugs
    document.querySelectorAll('.tug-entry').forEach(tugEntry => {
        const type = tugEntry.querySelector('.arr-tug-from') ? 'arr' : 'dep';
        const fromInput = tugEntry.querySelector(`.${type}-tug-from`);
        const toInput = tugEntry.querySelector(`.${type}-tug-to`);
        const displaySpan = tugEntry.querySelector('.tug-duration');
        if (fromInput && toInput && displaySpan) {
            updateDurationDisplay(fromInput, toInput, displaySpan);
        }
    });
}

// Add focus handlers to all datetime inputs
document.addEventListener('DOMContentLoaded', () => {
    const datetimeInputs = document.querySelectorAll('.datetime-input');
    datetimeInputs.forEach(input => {
        input.addEventListener('focus', () => handleDateInputFocus(input));
    });

    // Initialize duration calculations
    setupDurationCalculations();
});

// Make functions globally accessible
window.calculateDuration = calculateDuration;
window.updateDurationDisplay = updateDurationDisplay;
window.handleDateInputFocus = handleDateInputFocus;
window.setFieldValue = setFieldValue;
window.triggerInputEvent = triggerInputEvent;
window.handleOperationsStartChange = handleOperationsStartChange;
window.handleOperationsFinishChange = handleOperationsFinishChange;
window.handleOperationsCompChange = handleOperationsCompChange;
