// XML Generator Module
// Generates XML files in VCI format (Standard and Partner modes)

function generateXML(isPartner = false) {
    try {
        // Collect all data from forms
        const data = collectFormData();

        // Validate required fields
        if (!validateRequiredFields(data)) {
            return;
        }

        // Create XML document
        const xmlDoc = document.implementation.createDocument(null, 'vcidata');
        const root = xmlDoc.documentElement;
        root.setAttribute('version', '5');
        root.setAttribute('revision', '0');

        // Add Header
        addHeaderSection(xmlDoc, root, data);

        // Add Arrival
        if (!isPartner) {
            addArrivalSection(xmlDoc, root, data);
        }

        // Add Operations
        addOperationsSection(xmlDoc, root, data);

        // Add Departure
        if (!isPartner) {
            addDepartureSection(xmlDoc, root, data);
        }

        // Add Discharge
        addDischargeSection(xmlDoc, root, data);

        // Add Load
        addLoadSection(xmlDoc, root, data);

        // Add Shifting
        addShiftingSection(xmlDoc, root, data);

        // Add Gang Split
        addGangSplitSection(xmlDoc, root, data);

        // Add Terminal Efficiency (only in standard mode)
        if (!isPartner) {
            addTerminalEfficiencySection(xmlDoc, root, data);
        }

        // Serialize XML
        const serializer = new XMLSerializer();
        let xmlString = serializer.serializeToString(xmlDoc);

        // Pretty print XML
        xmlString = formatXML(xmlString);

        // Download XML file
        const filename = `${data.vessel}_${data.voyage}_${data.portun}${isPartner ? '_partner' : ''}.xml`;
        downloadXML(xmlString, filename);

        alert(`XML generated successfully!\nFile: ${filename}`);

    } catch (error) {
        console.error('Error generating XML:', error);
        alert(`Error generating XML: ${error.message}`);
    }
}

// Collect all form data
function collectFormData() {
    const data = {};

    // Header
    data.vessel = document.getElementById('vessel').value;
    data.voyage = document.getElementById('voyage').value;
    data.portun = document.getElementById('portun').value;
    data.generalRemark = document.getElementById('general-remark').value;

    // Arrival
    data.bowtharr = document.querySelector('input[name="bowtharr"]:checked')?.value || 'arrival in order';
    data.arrpilTime = document.getElementById('arrpil-time').value;
    data.docatter = document.getElementById('docatter').value;
    data.vesundocArr = document.getElementById('vesundoc-arr').value;
    data.arrReaforanc = document.getElementById('arr-reaforanc').value;
    data.arrDraftAft = document.getElementById('arr-draft-aft').value;
    data.arrDraftFwd = document.getElementById('arr-draft-fwd').value;
    data.arrMooringFrom = document.getElementById('arr-mooring-from').value;
    data.arrMooringTo = document.getElementById('arr-mooring-to').value;
    data.arrPilotFrom = document.getElementById('arr-pilot-from').value;
    data.arrPilotTo = document.getElementById('arr-pilot-to').value;
    data.arrTugs = collectArrivalTugs();

    // Operations
    data.operationsStart = document.getElementById('operations-start').value;
    data.gangStart = document.getElementById('gang-start').value;
    data.gangFinish = document.getElementById('gang-finish').value;
    data.operationsFinish = document.getElementById('operations-finish').value;
    data.docsidto = document.querySelector('input[name="docsidto"]:checked')?.value || 'Port';
    data.gangwayDown = document.getElementById('gangway-down').value;
    data.opeCom = document.getElementById('ope-com').value;
    data.opeComp = document.getElementById('ope-comp').value;
    data.lasComp = document.getElementById('las-comp').value;
    data.lascompby = document.querySelector('input[name="lascompby"]:checked')?.value || 'Terminal';
    data.gangWork = collectGangWork();
    data.gangSplit = collectGangSplit();

    // Departure
    data.bowthdep = document.querySelector('input[name="bowthdep"]:checked')?.value || 'departure in order';
    data.depReaforanc = document.getElementById('dep-reaforanc').value;
    data.vesundocDep = document.getElementById('vesundoc-dep').value;
    data.depDraftAft = document.getElementById('dep-draft-aft').value;
    data.depDraftFwd = document.getElementById('dep-draft-fwd').value;
    data.depMooringFrom = document.getElementById('dep-mooring-from').value;
    data.depMooringTo = document.getElementById('dep-mooring-to').value;
    data.depPilotFrom = document.getElementById('dep-pilot-from').value;
    data.depPilotTo = document.getElementById('dep-pilot-to').value;
    data.depTugs = collectDepartureTugs();

    // Discharge
    data.discharge = collectContainerData('discharge');

    // Load
    data.load = collectContainerData('load');

    // Shifting
    data.lidOn = document.getElementById('lid-on').value;
    data.lidOff = document.getElementById('lid-off').value;
    data.shifting = collectShiftingData();

    // Terminal Efficiency
    data.terminalEfficiency = collectTerminalEfficiency();

    return data;
}

// Validate required fields
function validateRequiredFields(data) {
    const required = ['vessel', 'voyage', 'portun'];
    for (const field of required) {
        if (!data[field]) {
            alert(`Please fill in the required field: ${field}`);
            return false;
        }
    }
    return true;
}

// Helper functions to collect data
function collectArrivalTugs() {
    const tugs = [];
    const tugEntries = document.querySelectorAll('#arr-tugs-container .tug-entry');
    tugEntries.forEach((entry, index) => {
        const from = entry.querySelector('.arr-tug-from').value;
        const to = entry.querySelector('.arr-tug-to').value;
        const comment = entry.querySelector('.arr-tug-comment').value;
        if (from || to || comment) {
            tugs.push({ from, to, comment, index: index + 1 });
        }
    });
    return tugs;
}

function collectDepartureTugs() {
    const tugs = [];
    const tugEntries = document.querySelectorAll('#dep-tugs-container .tug-entry');
    tugEntries.forEach((entry, index) => {
        const from = entry.querySelector('.dep-tug-from').value;
        const to = entry.querySelector('.dep-tug-to').value;
        const comment = entry.querySelector('.dep-tug-comment').value;
        if (from || to || comment) {
            tugs.push({ from, to, comment, index: index + 1 });
        }
    });
    return tugs;
}

function collectGangWork() {
    const gangWork = [];
    const rows = document.querySelectorAll('#gang-work-tbody tr');
    rows.forEach(row => {
        const count = row.querySelector('.gang-work-count')?.value;
        const startTime = row.querySelector('.gang-work-start')?.value;
        const endTime = row.querySelector('.gang-work-end')?.value;
        if (count && startTime && endTime) {
            gangWork.push({ count, startTime, endTime });
        }
    });
    return gangWork;
}

function collectGangSplit() {
    const gangSplit = [];
    for (let i = 1; i <= 8; i++) {
        const value = document.getElementById(`crane-${i}`)?.value;
        if (value) {
            gangSplit.push({ craneId: i, value });
        }
    }
    return gangSplit;
}

function collectContainerData(tabType) {
    const containers = [];
    const tbody = document.getElementById(`${tabType}-tbody`);
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
        const type = row.querySelector('.container-type')?.value;
        const operator = row.querySelector('.container-operator')?.value;
        const size = row.querySelector('.container-size')?.value;
        const fe = row.querySelector('.container-fe')?.value;
        const number = row.querySelector('.container-number')?.value;
        if (type && operator && size && fe && number) {
            containers.push({ type, operator, size, fe, number });
        }
    });
    return containers;
}

function collectShiftingData() {
    const shifting = [];
    const tbody = document.getElementById('shifting-tbody');
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
        const account = row.querySelector('.shifting-account')?.value;
        const type = row.querySelector('.shifting-type')?.value;
        const size = row.querySelector('.shifting-size')?.value;
        const value = row.querySelector('.shifting-value')?.value;
        const fe = row.querySelector('.shifting-fe')?.value;
        const oog = row.querySelector('.shifting-oog')?.value;
        const reefer = row.querySelector('.shifting-reefer')?.value;
        const imo = row.querySelector('.shifting-imo')?.value;
        const reason = row.querySelector('.shifting-reason')?.value;
        const notMsc = row.querySelector('.shifting-not-msc')?.checked || false;
        if (account && type && size) {
            shifting.push({ account, type, size, value, fe, oog, reefer, imo, reason, notMsc });
        }
    });
    return shifting;
}

function collectTerminalEfficiency() {
    const te = {};
    const teFields = document.querySelectorAll('#te-fields-container input, #te-fields-container textarea');
    teFields.forEach(field => {
        const id = field.id.replace('te-', '');
        te[id] = field.value;
    });
    return te;
}

// XML Building Functions
function addHeaderSection(xmlDoc, root, data) {
    const header = xmlDoc.createElement('header');
    addElement(xmlDoc, header, 'vessel', data.vessel);
    addElement(xmlDoc, header, 'voyage', data.voyage);
    addElement(xmlDoc, header, 'portun', data.portun);
    addElement(xmlDoc, header, 'generalremark', data.generalRemark);
    root.appendChild(header);
}

function addArrivalSection(xmlDoc, root, data) {
    const arrival = xmlDoc.createElement('arrival');

    const timeline = xmlDoc.createElement('timeline');
    addElement(xmlDoc, timeline, 'bowtharr', data.bowtharr);
    addElement(xmlDoc, timeline, 'arrpil_time', data.arrpilTime);
    addElement(xmlDoc, timeline, 'docatter', data.docatter);
    addElement(xmlDoc, timeline, 'vesundoc', data.vesundocArr);
    addElement(xmlDoc, timeline, 'reaforanc', data.arrReaforanc);
    arrival.appendChild(timeline);

    const draft = xmlDoc.createElement('draft');
    addElement(xmlDoc, draft, 'aft', data.arrDraftAft);
    addElement(xmlDoc, draft, 'fwd', data.arrDraftFwd);
    arrival.appendChild(draft);

    const mooring = xmlDoc.createElement('mooring');
    addElement(xmlDoc, mooring, 'from', data.arrMooringFrom);
    addElement(xmlDoc, mooring, 'to', data.arrMooringTo);
    arrival.appendChild(mooring);

    const pilots = xmlDoc.createElement('pilots');
    const pilot = xmlDoc.createElement('pilot');
    pilot.setAttribute('number', '1');
    addElement(xmlDoc, pilot, 'from', data.arrPilotFrom);
    addElement(xmlDoc, pilot, 'to', data.arrPilotTo);
    pilots.appendChild(pilot);
    arrival.appendChild(pilots);

    const towages = xmlDoc.createElement('towages');
    data.arrTugs.forEach(tug => {
        const towage = xmlDoc.createElement('towage');
        towage.setAttribute('number', String(tug.index));
        addElement(xmlDoc, towage, 'from', tug.from);
        addElement(xmlDoc, towage, 'to', tug.to);
        addElement(xmlDoc, towage, 'comment', tug.comment);
        towages.appendChild(towage);
    });
    arrival.appendChild(towages);

    root.appendChild(arrival);
}

function addOperationsSection(xmlDoc, root, data) {
    const operations = xmlDoc.createElement('operations');
    addElement(xmlDoc, operations, 'operationsstart', data.operationsStart);
    addElement(xmlDoc, operations, 'gangstart', data.gangStart);
    addElement(xmlDoc, operations, 'gangfinish', data.gangFinish);
    addElement(xmlDoc, operations, 'operationsfinish', data.operationsFinish);
    addElement(xmlDoc, operations, 'docsidto', data.docsidto);
    addElement(xmlDoc, operations, 'ganwaydown', data.gangwayDown);
    addElement(xmlDoc, operations, 'opecom', data.opeCom);
    addElement(xmlDoc, operations, 'opecomp', data.opeComp);
    addElement(xmlDoc, operations, 'lascomp', data.lasComp);
    addElement(xmlDoc, operations, 'lascompby', data.lascompby);
    root.appendChild(operations);
}

function addDepartureSection(xmlDoc, root, data) {
    const departure = xmlDoc.createElement('departure');

    const timeline = xmlDoc.createElement('timeline');
    addElement(xmlDoc, timeline, 'bowthdep', data.bowthdep);
    addElement(xmlDoc, timeline, 'reaforanc', data.depReaforanc);
    addElement(xmlDoc, timeline, 'vesundoc', data.vesundocDep);
    departure.appendChild(timeline);

    const draft = xmlDoc.createElement('draft');
    addElement(xmlDoc, draft, 'aft', data.depDraftAft);
    addElement(xmlDoc, draft, 'fwd', data.depDraftFwd);
    departure.appendChild(draft);

    const mooring = xmlDoc.createElement('mooring');
    addElement(xmlDoc, mooring, 'from', data.depMooringFrom);
    addElement(xmlDoc, mooring, 'to', data.depMooringTo);
    departure.appendChild(mooring);

    const pilots = xmlDoc.createElement('pilots');
    const pilot = xmlDoc.createElement('pilot');
    pilot.setAttribute('number', '1');
    addElement(xmlDoc, pilot, 'from', data.depPilotFrom);
    addElement(xmlDoc, pilot, 'to', data.depPilotTo);
    pilots.appendChild(pilot);
    departure.appendChild(pilots);

    const towages = xmlDoc.createElement('towages');
    data.depTugs.forEach(tug => {
        const towage = xmlDoc.createElement('towage');
        towage.setAttribute('number', String(tug.index));
        addElement(xmlDoc, towage, 'from', tug.from);
        addElement(xmlDoc, towage, 'to', tug.to);
        addElement(xmlDoc, towage, 'comment', tug.comment);
        towages.appendChild(towage);
    });
    departure.appendChild(towages);

    root.appendChild(departure);
}

function addDischargeSection(xmlDoc, root, data) {
    const discharge = xmlDoc.createElement('discharge');
    data.discharge.forEach(container => {
        const line = xmlDoc.createElement('line');
        addElement(xmlDoc, line, 'type', container.type);
        addElement(xmlDoc, line, 'operator', container.operator);
        addElement(xmlDoc, line, 'containersize', container.size);
        addElement(xmlDoc, line, 'fullempty', container.fe);
        addElement(xmlDoc, line, 'number', container.number);
        addElement(xmlDoc, line, 'terminal', 'PTSIEPS');
        discharge.appendChild(line);
    });
    root.appendChild(discharge);
}

function addLoadSection(xmlDoc, root, data) {
    const load = xmlDoc.createElement('load');
    data.load.forEach(container => {
        const line = xmlDoc.createElement('line');
        addElement(xmlDoc, line, 'type', container.type);
        addElement(xmlDoc, line, 'operator', container.operator);
        addElement(xmlDoc, line, 'containersize', container.size);
        addElement(xmlDoc, line, 'fullempty', container.fe);
        addElement(xmlDoc, line, 'number', container.number);
        addElement(xmlDoc, line, 'terminal', 'PTSIEPS');
        load.appendChild(line);
    });
    root.appendChild(load);
}

function addShiftingSection(xmlDoc, root, data) {
    const shifting = xmlDoc.createElement('shifting');
    addElement(xmlDoc, shifting, 'lidon', data.lidOn);
    addElement(xmlDoc, shifting, 'lidoff', data.lidOff);

    const lidmoves = xmlDoc.createElement('lidmoves');
    data.shifting.forEach(shift => {
        const line = xmlDoc.createElement('line');
        addElement(xmlDoc, line, 'account', shift.account);
        addElement(xmlDoc, line, 'type', shift.type);
        addElement(xmlDoc, line, 'size', shift.size);
        addElement(xmlDoc, line, 'value', shift.value);
        addElement(xmlDoc, line, 'fe', shift.fe);
        addElement(xmlDoc, line, 'oog', shift.oog);
        addElement(xmlDoc, line, 'reefer', shift.reefer);
        addElement(xmlDoc, line, 'imo', shift.imo);
        addElement(xmlDoc, line, 'reason', shift.reason);
        addElement(xmlDoc, line, 'notformscaccount', shift.notMsc ? '1' : '0');
        lidmoves.appendChild(line);
    });
    shifting.appendChild(lidmoves);
    root.appendChild(shifting);
}

function addGangSplitSection(xmlDoc, root, data) {
    const gangsplit = xmlDoc.createElement('gangsplit');
    data.gangSplit.forEach(crane => {
        const craneElem = xmlDoc.createElement('crane');
        craneElem.setAttribute('craneid', String(crane.craneId));
        craneElem.setAttribute('final', crane.value);
        gangsplit.appendChild(craneElem);
    });
    root.appendChild(gangsplit);
}

function addTerminalEfficiencySection(xmlDoc, root, data) {
    const te = xmlDoc.createElement('terminalefficiency');
    Object.keys(data.terminalEfficiency).forEach(key => {
        if (data.terminalEfficiency[key]) {
            addElement(xmlDoc, te, key.toLowerCase(), data.terminalEfficiency[key]);
        }
    });
    root.appendChild(te);
}

// Helper to add element with text
function addElement(xmlDoc, parent, name, value) {
    const elem = xmlDoc.createElement(name);
    elem.textContent = value || '';
    parent.appendChild(elem);
}

// Format XML with indentation
function formatXML(xml) {
    const formatted = [];
    let indent = '';
    xml.split(/>\s*</).forEach(node => {
        if (node.match(/^\/\w/)) indent = indent.substring(2);
        formatted.push(indent + '<' + node + '>');
        if (node.match(/^<?\w[^>]*[^\/]$/)) indent += '  ';
    });
    return formatted.join('\r\n').substring(1, formatted.join('\r\n').length - 1);
}

// Download XML file
function downloadXML(xmlString, filename) {
    const blob = new Blob([xmlString], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Make function globally accessible
window.generateXML = generateXML;
