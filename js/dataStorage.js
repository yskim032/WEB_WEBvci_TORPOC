// Data Storage Module
// Save and Load form data as JSON

function saveToJSON() {
    try {
        // Collect all form data
        const data = collectAllFormData();

        // Create filename
        const timestamp = new Date().toISOString().replace(/:/g, '-').substring(0, 19);
        const filename = `${data.vessel || 'VCI'}_${data.voyage || 'DATA'}_${data.portun || 'PORT'}_${timestamp}.json`;

        // Convert to JSON
        const jsonString = JSON.stringify(data, null, 4);

        // Download JSON file
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert(`Data saved successfully!\nFile: ${filename}`);

    } catch (error) {
        console.error('Error saving data:', error);
        alert(`Error saving data: ${error.message}`);
    }
}

function loadFromJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                restoreFormData(data);
                alert('Data loaded successfully!');
            } catch (error) {
                console.error('Error loading data:', error);
                alert(`Error loading data: ${error.message}`);
            }
        };
        reader.readAsText(file);
    };

    input.click();
}

// Collect all form data for saving
function collectAllFormData() {
    const data = {};

    // Header
    data.vessel = document.getElementById('vessel')?.value || '';
    data.voyage = document.getElementById('voyage')?.value || '';
    data.portun = document.getElementById('portun')?.value || '';
    data.generalRemark = document.getElementById('general-remark')?.value || '';

    // Arrival
    data.arrival = {
        bowtharr: document.querySelector('input[name="bowtharr"]:checked')?.value || '',
        arrpilTime: document.getElementById('arrpil-time')?.value || '',
        docatter: document.getElementById('docatter')?.value || '',
        vesundocArr: document.getElementById('vesundoc-arr')?.value || '',
        arrReaforanc: document.getElementById('arr-reaforanc')?.value || '',
        arrDraftAft: document.getElementById('arr-draft-aft')?.value || '',
        arrDraftFwd: document.getElementById('arr-draft-fwd')?.value || '',
        arrMooringFrom: document.getElementById('arr-mooring-from')?.value || '',
        arrMooringTo: document.getElementById('arr-mooring-to')?.value || '',
        arrPilotFrom: document.getElementById('arr-pilot-from')?.value || '',
        arrPilotTo: document.getElementById('arr-pilot-to')?.value || '',
        tugs: []
    };

    // Collect arrival tugs
    const arrTugs = document.querySelectorAll('#arr-tugs-container .tug-entry');
    arrTugs.forEach(tug => {
        data.arrival.tugs.push({
            from: tug.querySelector('.arr-tug-from')?.value || '',
            to: tug.querySelector('.arr-tug-to')?.value || '',
            comment: tug.querySelector('.arr-tug-comment')?.value || ''
        });
    });

    // Operations
    data.operations = {
        operationsStart: document.getElementById('operations-start')?.value || '',
        gangStart: document.getElementById('gang-start')?.value || '',
        gangFinish: document.getElementById('gang-finish')?.value || '',
        operationsFinish: document.getElementById('operations-finish')?.value || '',
        docsidto: document.querySelector('input[name="docsidto"]:checked')?.value || '',
        gangwayDown: document.getElementById('gangway-down')?.value || '',
        opeCom: document.getElementById('ope-com')?.value || '',
        opeComp: document.getElementById('ope-comp')?.value || '',
        lasComp: document.getElementById('las-comp')?.value || '',
        lascompby: document.querySelector('input[name="lascompby"]:checked')?.value || '',
        gangWork: [],
        gangSplit: []
    };

    // Collect gang work
    const gangWorkRows = document.querySelectorAll('#gang-work-tbody tr');
    gangWorkRows.forEach(row => {
        data.operations.gangWork.push({
            count: row.querySelector('.gang-work-count')?.value || '',
            startTime: row.querySelector('.gang-work-start')?.value || '',
            endTime: row.querySelector('.gang-work-end')?.value || ''
        });
    });

    // Collect gang split
    for (let i = 1; i <= 8; i++) {
        const value = document.getElementById(`crane-${i}`)?.value || '';
        if (value) {
            data.operations.gangSplit.push({ craneId: i, value });
        }
    }

    // Departure
    data.departure = {
        bowthdep: document.querySelector('input[name="bowthdep"]:checked')?.value || '',
        depReaforanc: document.getElementById('dep-reaforanc')?.value || '',
        vesundocDep: document.getElementById('vesundoc-dep')?.value || '',
        depDraftAft: document.getElementById('dep-draft-aft')?.value || '',
        depDraftFwd: document.getElementById('dep-draft-fwd')?.value || '',
        depMooringFrom: document.getElementById('dep-mooring-from')?.value || '',
        depMooringTo: document.getElementById('dep-mooring-to')?.value || '',
        depPilotFrom: document.getElementById('dep-pilot-from')?.value || '',
        depPilotTo: document.getElementById('dep-pilot-to')?.value || '',
        tugs: []
    };

    // Collect departure tugs
    const depTugs = document.querySelectorAll('#dep-tugs-container .tug-entry');
    depTugs.forEach(tug => {
        data.departure.tugs.push({
            from: tug.querySelector('.dep-tug-from')?.value || '',
            to: tug.querySelector('.dep-tug-to')?.value || '',
            comment: tug.querySelector('.dep-tug-comment')?.value || ''
        });
    });

    // Discharge & Load
    data.discharge = collectContainerDataForSave('discharge');
    data.load = collectContainerDataForSave('load');

    // Shifting
    data.shifting = {
        lidOn: document.getElementById('lid-on')?.value || '',
        lidOff: document.getElementById('lid-off')?.value || '',
        lines: []
    };

    const shiftingRows = document.querySelectorAll('#shifting-tbody tr');
    shiftingRows.forEach(row => {
        data.shifting.lines.push({
            account: row.querySelector('.shifting-account')?.value || '',
            type: row.querySelector('.shifting-type')?.value || '',
            size: row.querySelector('.shifting-size')?.value || '',
            value: row.querySelector('.shifting-value')?.value || '',
            fe: row.querySelector('.shifting-fe')?.value || '',
            oog: row.querySelector('.shifting-oog')?.value || '',
            reefer: row.querySelector('.shifting-reefer')?.value || '',
            imo: row.querySelector('.shifting-imo')?.value || '',
            reason: row.querySelector('.shifting-reason')?.value || '',
            notMsc: row.querySelector('.shifting-not-msc')?.checked || false
        });
    });

    // Terminal Efficiency
    data.terminalEfficiency = {};
    const teFields = document.querySelectorAll('#te-fields-container input, #te-fields-container textarea');
    teFields.forEach(field => {
        const id = field.id.replace('te-', '');
        data.terminalEfficiency[id] = field.value;
    });

    return data;
}

function collectContainerDataForSave(tabType) {
    const containers = [];
    const tbody = document.getElementById(`${tabType}-tbody`);
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
        containers.push({
            type: row.querySelector('.container-type')?.value || '',
            operator: row.querySelector('.container-operator')?.value || '',
            size: row.querySelector('.container-size')?.value || '',
            fe: row.querySelector('.container-fe')?.value || '',
            number: row.querySelector('.container-number')?.value || ''
        });
    });
    return containers;
}

// Restore form data from loaded JSON
function restoreFormData(data) {
    // Header
    if (document.getElementById('vessel')) document.getElementById('vessel').value = data.vessel || '';
    if (document.getElementById('voyage')) document.getElementById('voyage').value = data.voyage || '';
    if (document.getElementById('portun')) document.getElementById('portun').value = data.portun || '';
    if (document.getElementById('general-remark')) document.getElementById('general-remark').value = data.generalRemark || '';

    // Arrival
    if (data.arrival) {
        setRadioValue('bowtharr', data.arrival.bowtharr);
        setValue('arrpil-time', data.arrival.arrpilTime);
        setValue('docatter', data.arrival.docatter);
        setValue('vesundoc-arr', data.arrival.vesundocArr);
        setValue('arr-reaforanc', data.arrival.arrReaforanc);
        setValue('arr-draft-aft', data.arrival.arrDraftAft);
        setValue('arr-draft-fwd', data.arrival.arrDraftFwd);
        setValue('arr-mooring-from', data.arrival.arrMooringFrom);
        setValue('arr-mooring-to', data.arrival.arrMooringTo);
        setValue('arr-pilot-from', data.arrival.arrPilotFrom);
        setValue('arr-pilot-to', data.arrival.arrPilotTo);

        // Restore tugs
        restoreTugs('arr', data.arrival.tugs || []);
    }

    // Operations
    if (data.operations) {
        setValue('operations-start', data.operations.operationsStart);
        setValue('gang-start', data.operations.gangStart);
        setValue('gang-finish', data.operations.gangFinish);
        setValue('operations-finish', data.operations.operationsFinish);
        setRadioValue('docsidto', data.operations.docsidto);
        setValue('gangway-down', data.operations.gangwayDown);
        setValue('ope-com', data.operations.opeCom);
        setValue('ope-comp', data.operations.opeComp);
        setValue('las-comp', data.operations.lasComp);
        setRadioValue('lascompby', data.operations.lascompby);

        // Restore gang work
        restoreGangWork(data.operations.gangWork || []);

        // Restore gang split
        restoreGangSplit(data.operations.gangSplit || []);
    }

    // Departure
    if (data.departure) {
        setRadioValue('bowthdep', data.departure.bowthdep);
        setValue('dep-reaforanc', data.departure.depReaforanc);
        setValue('vesundoc-dep', data.departure.vesundocDep);
        setValue('dep-draft-aft', data.departure.depDraftAft);
        setValue('dep-draft-fwd', data.departure.depDraftFwd);
        setValue('dep-mooring-from', data.departure.depMooringFrom);
        setValue('dep-mooring-to', data.departure.depMooringTo);
        setValue('dep-pilot-from', data.departure.depPilotFrom);
        setValue('dep-pilot-to', data.departure.depPilotTo);

        // Restore tugs
        restoreTugs('dep', data.departure.tugs || []);
    }

    // Discharge & Load
    if (data.discharge) restoreContainers('discharge', data.discharge);
    if (data.load) restoreContainers('load', data.load);

    // Shifting
    if (data.shifting) {
        setValue('lid-on', data.shifting.lidOn);
        setValue('lid-off', data.shifting.lidOff);
        restoreShifting(data.shifting.lines || []);
    }

    // Terminal Efficiency
    if (data.terminalEfficiency) {
        Object.keys(data.terminalEfficiency).forEach(key => {
            const field = document.getElementById(`te-${key}`);
            if (field) {
                field.value = data.terminalEfficiency[key];
            }
        });
    }

    // Trigger sync for docked time
    if (data.arrival && data.arrival.docatter) {
        handleDockedTimeChange(data.arrival.docatter);
    }
}

function setValue(id, value) {
    const elem = document.getElementById(id);
    if (elem) elem.value = value || '';
}

function setRadioValue(name, value) {
    if (!value) return;
    const radios = document.querySelectorAll(`input[name="${name}"]`);
    radios.forEach(radio => {
        if (radio.value === value) {
            radio.checked = true;
        }
    });
}

function restoreTugs(type, tugs) {
    const container = document.getElementById(`${type}-tugs-container`);
    container.innerHTML = '';

    tugs.forEach((tug, index) => {
        const tugEntry = document.createElement('div');
        tugEntry.className = 'tug-entry';
        tugEntry.innerHTML = `
            <h4>Tug ${index + 1}</h4>
            ${index > 0 ? '<button class="btn-remove-tug" onclick="removeTugEntry(this)">×</button>' : ''}
            <div class="form-group">
                <label>From</label>
                <input type="text" class="${type}-tug-from datetime-input" value="${tug.from || ''}" placeholder="YYYYMMDD HHMM">
            </div>
            <div class="form-group">
                <label>To</label>
                <input type="text" class="${type}-tug-to datetime-input" value="${tug.to || ''}" placeholder="YYYYMMDD HHMM">
            </div>
            <div class="form-group">
                <label>Comment</label>
                <input type="text" class="${type}-tug-comment" value="${tug.comment || ''}">
            </div>
        `;
        container.appendChild(tugEntry);
    });

    // Update counter
    if (type === 'arr') {
        arrTugCount = tugs.length;
    } else {
        depTugCount = tugs.length;
    }
}

function restoreGangWork(gangWork) {
    const tbody = document.getElementById('gang-work-tbody');
    tbody.innerHTML = '';

    gangWork.forEach(work => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="number" class="gang-work-count" value="${work.count || ''}" min="1"></td>
            <td><input type="text" class="gang-work-start datetime-input" value="${work.startTime || ''}"></td>
            <td><input type="text" class="gang-work-end datetime-input" value="${work.endTime || ''}"></td>
            <td><button class="btn-delete" onclick="deleteGangWorkRow(this)">Delete</button></td>
        `;
        tbody.appendChild(row);
    });
}

function restoreGangSplit(gangSplit) {
    // Clear all
    for (let i = 1; i <= 8; i++) {
        setValue(`crane-${i}`, '');
    }

    // Restore values
    gangSplit.forEach(crane => {
        setValue(`crane-${crane.craneId}`, crane.value);
    });
}

function restoreContainers(tabType, containers) {
    const tbody = document.getElementById(`${tabType}-tbody`);
    tbody.innerHTML = '';

    containers.forEach(container => {
        addContainerRow(tbody, container.type, container.operator, container.size, container.fe, container.number);
    });

    updateContainerSummary(tabType);
}

function restoreShifting(lines) {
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
    tbody.innerHTML = '';

    lines.forEach(line => {
        const row = document.createElement('tr');

        const accountOptions = `
            <option ${line.account === 'MSC' ? 'selected' : ''}>MSC</option>
            <option ${line.account === 'ZIM' ? 'selected' : ''}>ZIM</option>
            <option ${line.account === 'HLC' ? 'selected' : ''}>HLC</option>
            <option ${line.account === 'ONE' ? 'selected' : ''}>ONE</option>
            <option ${line.account === 'YML' ? 'selected' : ''}>YML</option>
            <option ${line.account === 'MSK' ? 'selected' : ''}>MSK</option>
            <option ${line.account === 'HPL' ? 'selected' : ''}>HPL</option>
            <option ${line.account === 'MAE' ? 'selected' : ''}>MAE</option>
            <option ${line.account === 'HMM' ? 'selected' : ''}>HMM</option>
        `;

        const reasonOptions = SHIFTING_REASONS.map(r =>
            `<option ${line.reason === r ? 'selected' : ''}>${r}</option>`
        ).join('');

        row.innerHTML = `
            <td><select class="shifting-account">${accountOptions}</select></td>
            <td><select class="shifting-type">
                <option ${line.type === 'Shift' ? 'selected' : ''}>Shift</option>
                <option ${line.type === 'Restow' ? 'selected' : ''}>Restow</option>
            </select></td>
            <td><select class="shifting-size">
                <option ${line.size == 20 ? 'selected' : ''}>20</option>
                <option ${line.size == 40 ? 'selected' : ''}>40</option>
                <option ${line.size == 45 ? 'selected' : ''}>45</option>
            </select></td>
            <td><input type="number" class="shifting-value" value="${line.value || 0}" min="0"></td>
            <td><select class="shifting-fe">
                <option ${line.fe === 'F' ? 'selected' : ''}>F</option>
                <option ${line.fe === 'E' ? 'selected' : ''}>E</option>
            </select></td>
            <td><select class="shifting-oog">
                <option ${line.oog == 0 ? 'selected' : ''}>0</option>
                <option ${line.oog == 1 ? 'selected' : ''}>1</option>
            </select></td>
            <td><select class="shifting-reefer">
                <option ${line.reefer == 0 ? 'selected' : ''}>0</option>
                <option ${line.reefer == 1 ? 'selected' : ''}>1</option>
            </select></td>
            <td><select class="shifting-imo">
                <option ${line.imo == 0 ? 'selected' : ''}>0</option>
                <option ${line.imo == 1 ? 'selected' : ''}>1</option>
            </select></td>
            <td><select class="shifting-reason">${reasonOptions}</select></td>
            <td><input type="checkbox" class="shifting-not-msc" ${line.notMsc ? 'checked' : ''}></td>
            <td><button class="btn-delete" onclick="deleteShiftingLine(this)">Delete</button></td>
        `;
        tbody.appendChild(row);
    });
}

// Make functions globally accessible
window.saveToJSON = saveToJSON;
window.loadFromJSON = loadFromJSON;
