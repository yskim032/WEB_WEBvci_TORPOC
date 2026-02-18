document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Tab navigation removed - now showing all sections
    setupActionButtons();
    setupFieldSynchronization();
    setupAutoCalculations();
    setupDynamicElements();
    initializeTerminalEfficiencyFields();
    if (window.LashingUI) window.LashingUI.init();
}

// setupTabs function removed - no longer needed

// Setup Action Buttons
function setupActionButtons() {
    document.getElementById('save-btn').addEventListener('click', saveToJSON);
    document.getElementById('load-btn').addEventListener('click', loadFromJSON);
    document.getElementById('generate-xml-btn').addEventListener('click', () => generateXML(false));
    document.getElementById('generate-partner-btn').addEventListener('click', () => generateXML(true));

    // VFX Controls
    setupVFXControls();
}

function setupVFXControls() {
    const vfxLayer = document.getElementById('vfx-layer');
    const vfxButtons = document.querySelectorAll('.btn-vfx');
    const body = document.body;

    const vfxModes = {
        'vfx-g': 'vfx-green',
        'vfx-p': 'vfx-pink',
        'vfx-y': 'vfx-yellow',
        'vfx-r': 'vfx-rainbow',
        'vfx-e': 'vfx-electronic',
        'vfx-a': 'vfx-aurora'
    };

    vfxButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = vfxModes[btn.id];
            const isActive = btn.classList.contains('active');

            // Remove all VFX classes
            vfxButtons.forEach(b => b.classList.remove('active'));
            Object.values(vfxModes).forEach(cls => vfxLayer.classList.remove(cls));

            if (isActive) {
                // Toggle off
                body.classList.remove('has-vfx');
            } else {
                // Toggle on
                btn.classList.add('active');
                vfxLayer.classList.add(mode);
                body.classList.add('has-vfx');
            }
        });
    });
}

// Field Synchronization between tabs
function setupFieldSynchronization() {
    // Sync "Docked [All Fast] At Terminal" between Arrival and Operations tabs
    const docatterArrival = document.getElementById('docatter');
    const docatterOps = document.getElementById('docatter-ops');

    docatterArrival.addEventListener('input', (e) => {
        window.setFieldValue('docatter-ops', e.target.value);
    });

    docatterOps.addEventListener('input', (e) => {
        window.setFieldValue('docatter', e.target.value);
    });

    // Sync "Sailed From Berth" between Arrival and Departure tabs
    const vesundocArr = document.getElementById('vesundoc-arr');
    const vesundocDep = document.getElementById('vesundoc-dep');

    vesundocArr.addEventListener('input', (e) => {
        window.setFieldValue('vesundoc-dep', e.target.value);
    });

    vesundocDep.addEventListener('input', (e) => {
        window.setFieldValue('vesundoc-arr', e.target.value);
    });
}

// Setup Auto Calculations
function setupAutoCalculations() {
    // Docked time auto-calculation (Arrival tab)
    const docatterArrival = document.getElementById('docatter');
    docatterArrival.addEventListener('input', (e) => {
        handleDockedTimeChange(e.target.value);
    });

    // Docked time auto-calculation (Operations tab)
    const docatterOps = document.getElementById('docatter-ops');
    docatterOps.addEventListener('input', (e) => {
        handleDockedTimeChange(e.target.value);
    });

    // Sailed time auto-calculation (Arrival tab)
    const vesundocArr = document.getElementById('vesundoc-arr');
    vesundocArr.addEventListener('input', (e) => {
        handleSailedTimeChange(e.target.value);
    });

    // Sailed time auto-calculation (Departure tab)
    const vesundocDep = document.getElementById('vesundoc-dep');
    vesundocDep.addEventListener('input', (e) => {
        handleSailedTimeChange(e.target.value);
    });

    // Operations Start auto-calculation
    const opStart = document.getElementById('operations-start');
    if (opStart) {
        opStart.addEventListener('input', (e) => {
            handleOperationsStartChange(e.target.value);
        });
    }

    // Operations Finish auto-calculation
    const opFinish = document.getElementById('operations-finish');
    if (opFinish) {
        opFinish.addEventListener('input', (e) => {
            handleOperationsFinishChange(e.target.value);
        });
    }

    // Operations Comp auto-calculation (for lashing)
    const opComp = document.getElementById('ope-comp');
    if (opComp) {
        opComp.addEventListener('input', (e) => {
            handleOperationsCompChange(e.target.value);
        });
    }

    // Date propagation for all datetime inputs
    const datetimeInputs = document.querySelectorAll('.datetime-input');
    datetimeInputs.forEach((input, index) => {
        input.addEventListener('input', (e) => {
            propagateDate(e.target, index, datetimeInputs);
        });
    });
}

// Setup Dynamic Elements
function setupDynamicElements() {
    // Arrival Tugs
    document.getElementById('add-arr-tug-btn').addEventListener('click', () => {
        addTugEntry('arr');
    });

    // Departure Tugs
    document.getElementById('add-dep-tug-btn').addEventListener('click', () => {
        addTugEntry('dep');
    });

    // Tug Info Paste (Header Section)
    const pasteTugBtn = document.getElementById('paste-tug-info-btn-header');
    if (pasteTugBtn) pasteTugBtn.addEventListener('click', pasteTugInfo);

    // Pilot Info Paste
    const pastePilotBtn = document.getElementById('paste-pilot-info-btn');
    if (pastePilotBtn) pastePilotBtn.addEventListener('click', pastePilotInfo);

    // Gang Work
    document.getElementById('paste-gang-work-btn').addEventListener('click', pasteGangWorkData);

    // Gang Split calculation
    document.getElementById('calculate-gang-split-btn').addEventListener('click', calculateGangSplit);

    // Discharge paste
    document.getElementById('paste-discharge-btn').addEventListener('click', () => {
        pasteContainerData('discharge');
    });

    // Load paste
    document.getElementById('paste-load-btn').addEventListener('click', () => {
        pasteContainerData('load');
    });

    // Shifting
    document.getElementById('add-shifting-btn').addEventListener('click', addShiftingLine);

    // Terminal Efficiency paste
    document.getElementById('paste-te-btn').addEventListener('click', pasteTerminalEfficiencyData);
}

// Add Tug Entry
let arrTugCount = 1;
let depTugCount = 1;

// Add Tug Entry
function addTugEntry(type) {
    const container = document.getElementById(`${type}-tugs-container`);
    const count = type === 'arr' ? ++arrTugCount : ++depTugCount;

    const tugEntry = document.createElement('div');
    tugEntry.className = 'tug-entry';
    tugEntry.dataset.tugIndex = count - 1;
    tugEntry.innerHTML = `
        <h4>Tug ${count} <span class="duration-display tug-duration"></span></h4>
        <button class="btn-remove-tug" onclick="removeTugEntry(this)">×</button>
        <div class="form-group">
            <label>From</label>
            <input type="text" class="${type}-tug-from datetime-input" placeholder="YYYYMMDD HHMM">
        </div>
        <div class="form-group">
            <label>To</label>
            <input type="text" class="${type}-tug-to datetime-input" placeholder="YYYYMMDD HHMM">
        </div>
        <div class="form-group">
            <label>Comment</label>
            <input type="text" class="${type}-tug-comment">
        </div>
    `;
    container.appendChild(tugEntry);

    // Get references to new inputs
    const newFrom = tugEntry.querySelector(`.${type}-tug-from`);
    const newTo = tugEntry.querySelector(`.${type}-tug-to`);
    const durationSpan = tugEntry.querySelector('.tug-duration');

    // Attach event listeners for Duration Calculation
    if (newFrom && newTo && durationSpan) {
        const update = () => window.updateDurationDisplay(newFrom, newTo, durationSpan);
        newFrom.addEventListener('input', update);
        newTo.addEventListener('input', update);

        // Add focus handlers
        newFrom.addEventListener('focus', () => window.handleDateInputFocus(newFrom));
        newTo.addEventListener('focus', () => window.handleDateInputFocus(newTo));
    }

    // Copy times from first tug if available & trigger calculation
    const firstTugFrom = container.querySelector(`.${type}-tug-from`);
    const firstTugTo = container.querySelector(`.${type}-tug-to`);
    if (firstTugFrom && firstTugTo && newFrom && newTo) {
        newFrom.value = firstTugFrom.value;
        newTo.value = firstTugTo.value;
        if (durationSpan) window.updateDurationDisplay(newFrom, newTo, durationSpan);
    }
}

// Remove Tug Entry
function removeTugEntry(button) {
    const tugEntry = button.closest('.tug-entry');
    tugEntry.remove();
}

/**
 * Paste and Parse Tug Information from Clipboard
 */
async function pasteTugInfo() {
    try {
        const text = await navigator.clipboard.readText();
        if (!text) {
            alert('Clipboard is empty or access denied.');
            return;
        }

        const lines = text.split(/\r?\n/);
        const arrTugs = [];
        const depTugs = [];

        lines.forEach(line => {
            if (!line.trim()) return;

            // Split by tab (usually how tables are copied)
            const cols = line.split('\t').map(c => c.trim());

            // Check for "입항" or "출항"
            // Based on example: 출항 is in index 5 and 10, 입항 is in index 5
            const isArrival = line.includes('입항');
            const isDeparture = line.includes('출항');

            if (!isArrival && !isDeparture) return;

            // Pattern for date/time: YYYY/MM/DD HH:MM
            // Searching for time columns (index 14 and 15 in example)
            let fromTime = "";
            let toTime = "";
            let tugName = "";
            let provider = "";

            // Heuristic search for time columns (YYYY/MM/DD HH:MM)
            const timePattern = /\d{4}\/\d{2}\/\d{2}\s\d{2}:\d{2}/;
            const foundTimes = cols.filter(col => timePattern.test(col));

            if (foundTimes.length >= 2) {
                fromTime = foundTimes[0].replace(/\//g, '').replace(':', '');
                toTime = foundTimes[1].replace(/\//g, '').replace(':', '');

                // Identify Tug Name, HP, and Provider
                // In example: index 11 is tug name, index 12 is HP, index 13 is provider
                tugName = cols[11] || "";
                const hp = cols[12] || "";
                const providerKr = cols[13] || "";

                // Mapping Table for Tug Companies (Keys will be normalized for matching)
                const mapping = {
                    "대진예선": "DAE JIN TUGBOARD CO.LTD",
                    "한국예선": "HANKOK YESEON CO.LTD",
                    "협성해운": "HYOPSUNG SHIPPING CO.",
                    "종합해양": "JONGHAP MARINE CO.LTD",
                    "킹스마린": "KINGS MARINE CO.LTD",
                    "해양환경공단": "KOREA MARINE ENVIRONMENT MANAGEMENT",
                    "고려예선": "KOREA TUG BOAT CO.LTD",
                    "명진선박": "MYUNG JIN SHIPPING CO.LTD",
                    "선진종합": "SUN-JIN CONSOLIDATED CO.LTD",
                    "용호선박": "YONGHO SHIPPING CO.LTD",
                    "융창": "YUNG CHANG CO.LTD",
                    "메타예선": "META TUGBOAT CO.LTD",
                    "바로예선": "BARO TUGBOAT CO.LTD"
                };

                // Robust Mapping Utility
                const clean = (s) => s.replace(/[\s\(\)\.,주유]/g, '');
                const normalizedInput = clean(providerKr);
                let providerEn = providerKr;

                for (const [kr, en] of Object.entries(mapping)) {
                    if (normalizedInput.includes(clean(kr))) {
                        providerEn = en;
                        break;
                    }
                }

                const tugData = {
                    from: fromTime,
                    to: toTime,
                    hp: hp,
                    providerEn: providerEn
                };

                if (isArrival) arrTugs.push(tugData);
                else if (isDeparture) depTugs.push(tugData);
            }
        });

        if (arrTugs.length === 0 && depTugs.length === 0) {
            alert('No valid Tug information found in clipboard.\nPlease copy the table data from the tug service website.');
            return;
        }

        // 1. Populate the central summary display
        displayTugSummary(arrTugs, depTugs);

        // 2. Clear existing entries and Populate times in actual sections
        populateTugs('arr', arrTugs);
        populateTugs('dep', depTugs);

        alert(`Successfully parsed Tug info!\nArrival: ${arrTugs.length}\nDeparture: ${depTugs.length}`);
    } catch (err) {
        console.error('Failed to read clipboard:', err);
        alert('Failed to paste Tug info. Ensure you have given clipboard permissions.');
    }
}

/**
 * Formats YYYYMMDD HHMM to hh:mm dd/mm/yyyy
 * @param {string} rawStr 
 */
function formatDateTimeForSummary(rawStr) {
    if (!rawStr) return "-";
    // Remove space if any to unify
    const clean = rawStr.replace(/\s/g, '');
    const match = clean.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})$/);
    if (!match) return rawStr;
    const [_, y, m, d, hh, mm] = match;
    return `${hh}:${mm} ${d}-${m}-${y}`;
}

function displayTugSummary(arrTugs, depTugs) {
    const row = document.getElementById('tug-summary-row');
    if (!row) return;

    row.innerHTML = '';

    const allTugs = [
        ...arrTugs.map((t, idx) => ({ ...t, type: 'Arrival Tug', subIdx: idx })),
        ...depTugs.map((t, idx) => ({ ...t, type: 'Departure Tug', subIdx: idx }))
    ];

    allTugs.forEach(tug => {
        const card = document.createElement('div');
        const isDep = tug.type.toLowerCase().includes('departure');

        // Duration calculation
        const duration = window.calculateDuration ? window.calculateDuration(tug.from, tug.to) : "";
        const durationText = duration ? ` - ${duration}` : "";

        // Time Validation (Check Tug 2 against Tug 1)
        let warningHtml = "";
        if (tug.subIdx === 1) {
            const tugsOfSameGroup = tug.type.includes('Arrival') ? arrTugs : depTugs;
            if (tugsOfSameGroup.length >= 2) {
                const tug1 = tugsOfSameGroup[0];
                if (tug1.from !== tug.from || tug1.to !== tug.to) {
                    warningHtml = `<span class="tug-warning-badge">Warning</span>`;
                }
            }
        }

        const fromDisp = formatDateTimeForSummary(tug.from);
        const toDisp = formatDateTimeForSummary(tug.to);

        card.className = `tug-summary-card ${isDep ? 'departure' : ''} ${warningHtml ? 'has-warning' : ''}`;
        card.innerHTML = `
            <span class="type-badge">${tug.type} ${warningHtml}</span>
            <div class="hp-label">${tug.hp} HP${durationText}</div>
            <div class="time-label">
                <span class="label-dim">FROM:</span> ${fromDisp}<br><span class="label-dim">TO:</span> ${toDisp}
            </div>
            <div class="company-label">${tug.providerEn}</div>
        `;
        row.appendChild(card);
    });
}

async function pastePilotInfo() {
    try {
        const text = await navigator.clipboard.readText();
        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

        const pilotRecords = [];

        // Find data rows (usually starting with a name or containing a date pattern)
        // Date pattern: YY/MM/DD or YYYY/MM/DD
        const datePattern = /(\d{2,4})\/(\d{2})\/(\d{2})/;

        lines.forEach(line => {
            const cols = line.split('\t').map(c => c.trim());
            if (cols.length >= 9 && datePattern.test(cols[1])) {
                const dateMatch = cols[1].match(datePattern);
                let year = dateMatch[1];
                if (year.length === 2) year = '20' + year;
                const month = dateMatch[2];
                const day = dateMatch[3];
                const dateStr = `${year}${month}${day}`;

                const draft = cols[3] || "";
                const fromTime = cols[7].replace(':', '') || "";
                const toTime = cols[8].replace(':', '') || "";

                pilotRecords.push({
                    date: dateStr,
                    draft: draft,
                    from: `${dateStr} ${fromTime}`,
                    to: `${dateStr} ${toTime}`
                });
            }
        });

        if (pilotRecords.length < 2) {
            alert('Could not find enough Pilot information (Arrival & Departure).\nPlease ensure you copied the full table data.');
            return;
        }

        // record[0] is Arrival, record[1] is Departure
        const arrData = pilotRecords[0];
        const depData = pilotRecords[1];

        // Populate Arrival
        const arrPilotFrom = document.getElementById('arr-pilot-from');
        const arrPilotTo = document.getElementById('arr-pilot-to');
        const arrDraftAft = document.getElementById('arr-draft-aft');
        const arrDraftFwd = document.getElementById('arr-draft-fwd');

        if (arrPilotFrom) arrPilotFrom.value = arrData.from;
        if (arrPilotTo) arrPilotTo.value = arrData.to;
        if (arrDraftAft) arrDraftAft.value = arrData.draft;
        if (arrDraftFwd) arrDraftFwd.value = arrData.draft;

        // Populate Departure
        const depPilotFrom = document.getElementById('dep-pilot-from');
        const depPilotTo = document.getElementById('dep-pilot-to');
        const depDraftAft = document.getElementById('dep-draft-aft');
        const depDraftFwd = document.getElementById('dep-draft-fwd');

        if (depPilotFrom) depPilotFrom.value = depData.from;
        if (depPilotTo) depPilotTo.value = depData.to;
        if (depDraftAft) depDraftAft.value = depData.draft;
        if (depDraftFwd) depDraftFwd.value = depData.draft;

        // Trigger duration updates if possible
        if (arrPilotFrom && arrPilotTo) {
            const durationSpan = document.getElementById('arr-pilot-duration');
            if (durationSpan) window.updateDurationDisplay(arrPilotFrom, arrPilotTo, durationSpan);
        }
        if (depPilotFrom && depPilotTo) {
            const durationSpan = document.getElementById('dep-pilot-duration');
            if (durationSpan) window.updateDurationDisplay(depPilotFrom, depPilotTo, durationSpan);
        }

        // 3. Populate Summary Cards in mapping section
        displayPilotSummary(arrData, depData);

        alert('Successfully parsed Pilot & Draft info!');
    } catch (err) {
        console.error('Failed to read clipboard:', err);
        alert('Failed to paste Pilot info. Ensure you have given clipboard permissions.');
    }
}

function displayPilotSummary(arr, dep) {
    const row = document.getElementById('pilot-summary-row');
    if (!row) return;

    row.innerHTML = '';

    const records = [
        { type: 'Arrival Pilot', from: arr.from, to: arr.to, draft: arr.draft },
        { type: 'Departure Pilot', from: dep.from, to: dep.to, draft: dep.draft }
    ];

    records.forEach(rec => {
        const card = document.createElement('div');
        const isDep = rec.type.toLowerCase().includes('departure');

        // Duration calculation
        const duration = window.calculateDuration ? window.calculateDuration(rec.from, rec.to) : "";
        const durationText = duration ? ` - ${duration}` : "";

        const fromDisp = formatDateTimeForSummary(rec.from);
        const toDisp = formatDateTimeForSummary(rec.to);

        card.className = `pilot-summary-card ${isDep ? 'departure' : ''}`;
        card.innerHTML = `
            <span class="type-badge">${rec.type}</span>
            <div class="duration-label">${durationText ? durationText.replace(' - ', '') : '-'}</div>
            <div class="time-label">
                <span class="label-dim">FROM:</span> ${fromDisp}<br><span class="label-dim">TO:</span> ${toDisp}
            </div>
            <div class="draft-label">Draft: ${rec.draft}</div>
        `;
        row.appendChild(card);
    });
}

function populateTugs(type, tugs) {
    const container = document.getElementById(`${type}-tugs-container`);
    container.innerHTML = ''; // Clear existing

    // Reset global counts to match the new set
    if (type === 'arr') arrTugCount = 0;
    else depTugCount = 0;

    tugs.forEach((tug, index) => {
        addTugEntry(type);
        const entries = container.querySelectorAll('.tug-entry');
        const lastEntry = entries[entries.length - 1];

        const fromInput = lastEntry.querySelector(`.${type}-tug-from`);
        const toInput = lastEntry.querySelector(`.${type}-tug-to`);
        const durationSpan = lastEntry.querySelector('.tug-duration');

        if (fromInput) fromInput.value = tug.from;
        if (toInput) toInput.value = tug.to;

        if (fromInput && toInput && durationSpan) {
            window.updateDurationDisplay(fromInput, toInput, durationSpan);
        }
    });
}

// Add Shifting Line
function addShiftingLine() {
    const SHIFTING_REASONS = [
        "Due To A Change Of Destination Request ( COD )",
        "Due To A Terminal Port Crane Restriction In The Next Ports",
        "Due To A Terminal Shore Crane Break Down",
        "Due To A Terminal Wrong Or Bad Stowage Onboard",
        "Due To Cargo Or Container Movement / Damage Onboard",
        "Due To Change Of Port Rotation Or Port Omission",
        "Due To Change Of Service And ROB Being Kept Onboard For FPOD ( T/S Cost Saving )",
        "Due To IMO Segregation Rules Or Restrictions Onboard",
        "Due To Late Arriving Cargo Being Stowed Whenever Posible To Avoid Delays In Operations",
        "Due To Late Arriving Cargo Being Stowed Wherever Possible To Avoid Delays In Operations",
        "Due To Lashing Forces Being Exceeded",
        "Due To Local Port Restrictions Or Customs Inspections To Avoid Fines At POD",
        "Due To Mis-Routing Declaration Of Cargo",
        "Due To Reefer Segregation Onboard ( IMO - Reefer Conflicts )",
        "Due To Sailing Deadlines / Port Strikes Imposed Or Cut And Runs At The Last Minute",
        "Due To The Vessel Or Vessels Equipment Being Damaged Or Failing",
        "Empty Unit Repositioning",
        "FNTE Planning Oversight",
        "IMO Constraint - Due To IMO Segregation Rules Or Restrictions Onboard",
        "Marine Operations Restows Request",
        "Port Restrictions Due To Reefer Handling Capacity Ashore",
        "Reefer Malfunction While On Board",
        "Reefer Restows Performed To Maximise Vessel Reefer Capacity",
        "Reefer Units Loaded In Temporary Overstow Positions To Allow Connection To Reefer Sockets",
        "Re-Stow For Operational Reason. Shared Cost As Per 2M Contract (% Of Throughput)",
        "Restow Carried Out For Ships Spares / Power Pack",
        "Restow Of Optional Cargo Onboard, To Maximize Vsl Capacity",
        "Restows Performed To Assist In Maximising Vessel Capacity",
        "Special Cargo Overstowing Import Cargo To Be Discharged (B.Bulk / OOG / Sensitive Commodities)",
        "Terminal Convenience",
        "To Create Additional Space For Loading Heavy Containers",
        "To Keep The Vessels Stability /Stress / Visibility Parameters Within Safety Limits",
        "To Reduce The Deck Tier Unit Height To Avoid Extra Transit Surcharges Crossing The Canals",
        "Vessel Diverted Out Of Suez To Avoid Red Sea Risk Area"
    ];

    const tbody = document.getElementById('shifting-tbody');
    const row = document.createElement('tr');

    const reasonOptions = SHIFTING_REASONS.map(r => `<option>${r}</option>`).join('');

    row.innerHTML = `
        <td>
            <select class="shifting-account">
                <option>MSC</option>
                <option>ZIM</option>
                <option>HLC</option>
                <option>ONE</option>
                <option>YML</option>
                <option>MSK</option>
                <option>HPL</option>
                <option>MAE</option>
                <option>HMM</option>
            </select>
        </td>
        <td>
            <select class="shifting-type">
                <option>Shift</option>
                <option>Restow</option>
            </select>
        </td>
        <td>
            <select class="shifting-size">
                <option>20</option>
                <option>40</option>
                <option>45</option>
            </select>
        </td>
        <td><input type="number" class="shifting-value" value="0" min="0"></td>
        <td>
            <select class="shifting-fe">
                <option>F</option>
                <option>E</option>
            </select>
        </td>
        <td>
            <select class="shifting-oog">
                <option>0</option>
                <option>1</option>
            </select>
        </td>
        <td>
            <select class="shifting-reefer">
                <option>0</option>
                <option>1</option>
            </select>
        </td>
        <td>
            <select class="shifting-imo">
                <option>0</option>
                <option>1</option>
            </select>
        </td>
        <td>
            <select class="shifting-reason">
                ${reasonOptions}
            </select>
        </td>
        <td>
            <input type="checkbox" class="shifting-not-msc">
        </td>
        <td>
            <button class="btn-delete" onclick="deleteShiftingLine(this)">Delete</button>
        </td>
    `;
    tbody.appendChild(row);
}

// Delete Shifting Line
function deleteShiftingLine(button) {
    const row = button.closest('tr');
    row.remove();
}

// Initialize Terminal Efficiency Fields
function initializeTerminalEfficiencyFields() {
    const teFields = [
        { id: 'Planner_Time_Msc', label: 'CLL', type: 'datetime' },
        { id: 'Planner_Time_LP', label: 'OBL', type: 'datetime' },
        { id: 'Terminal_Time', label: 'Plan to Terminal time', type: 'datetime' },
        { id: 'CI_Proforma', label: 'Proforma Cranes', type: 'text' },
        { id: 'CI_Planner', label: 'Best possible from the planner', type: 'text' },
        { id: 'CI_Gang_Availability', label: 'Provided by the planner', type: 'text' },
        { id: 'CI_Sub_Optimal', label: '[Reason] Reason for being sub-optimal', type: 'text' },
        { id: 'Starting_Operations', label: '[Reason] Were changes made to the load list less that 12 hours before starting operations?', type: 'text' },
        { id: 'Quantity_Of_Containers', label: 'How many containers rolled from this vessel to another within 12 hours of operations start?', type: 'text' },
        { id: 'Changes_After_Ingate', label: 'How many containers loaded on this vessel had their Vessel, POD, Weight changes after ingate?', type: 'text' },
        { id: 'Moved_from_Another_Terminal', label: 'How many containers loaded on this vessel had to be moved from another terminal in this port?', type: 'text' },
        { id: 'Qty_of_Containers_before_Arrival', label: 'How many containers were not on the quay 6 hours before arrival?', type: 'text' },
        { id: 'Live_Connections', label: 'Number of live connections to the export vessel', type: 'text' },
        { id: 'Reason_for_Live_Connections', label: '[Reason] Reason for Live Connections', type: 'text' },
        { id: 'Affect_by_Cut_And_Run', label: 'Number of containers affected by Cut and Run', type: 'text' },
        { id: 'Reason_For_Cut_and_Run', label: '[Reason] Reason For Cut and Run', type: 'text' },
        { id: 'Average_Yard_Utilisation', label: 'Average Yard Utilisation', type: 'text' },
        { id: 'Remarks', label: 'Remarks', type: 'textarea' }
    ];

    const container = document.getElementById('te-fields-container');
    teFields.forEach(field => {
        const row = document.createElement('div');
        row.className = 'te-field-row';

        const label = document.createElement('label');
        label.textContent = field.label;

        let input;
        if (field.type === 'textarea') {
            input = document.createElement('textarea');
            input.rows = 3;
        } else {
            input = document.createElement('input');
            input.type = 'text';
            if (field.type === 'datetime') {
                input.classList.add('datetime-input');
                input.placeholder = 'YYYYMMDD HHMM';
            }
        }
        input.id = `te-${field.id}`;

        row.appendChild(label);
        row.appendChild(input);
        container.appendChild(row);
    });
}

// Update task.md
function updateTask() {
    // This function will be called to mark tasks as complete
    // Since we can't modify files from browser, this is a placeholder
    console.log('Task updated');
}

// Make functions globally accessible
window.removeTugEntry = removeTugEntry;
window.deleteShiftingLine = deleteShiftingLine;
