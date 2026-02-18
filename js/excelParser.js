// Excel Parser Module
// Handles parsing of pasted Excel data for containers and terminal efficiency

// Parse Container Excel Data
// Expected format: 3 rows pasted from Excel
// Row 1: DIMP data (or row with "LOCAL")
// Row 2: TRAN data (row 1) (or row with "자 T/S")
// Row 3: TRAN data (row 2) (or row with "타 T/S")
function parseExcelData(clipboardText) {
    const lines = clipboardText.trim().split('\n');
    const results = {
        DIMP: { FULL: { 20: 0, 40: 0, 45: 0 }, EMPTY: { 20: 0, 40: 0, 45: 0 } },
        TRAN: { FULL: { 20: 0, 40: 0, 45: 0 }, EMPTY: { 20: 0, 40: 0, 45: 0 } },
        operator: 'MSC' // Default
    };

    // Known operators to check'
    const knownOperators = ['MSC', 'ZIM', 'HLC', 'ONE', 'YML', 'MSK', 'HPL', 'MAE', 'HMM', 'CMA', 'EMC', 'KMTC', 'SINOKOR'];

    try {
        // 1. Detect Operator
        if (lines.length > 0) {
            const firstLine = lines[0].toUpperCase();
            const joinedText = lines.map(l => l.toUpperCase()).join(' '); // Check all lines just in case
            for (const op of knownOperators) {
                if (joinedText.includes(op)) {
                    results.operator = op;
                    break;
                }
            }
        }

        // 2. Smart Parsing based on Keywords
        const hasKeywords = lines.some(line => {
            const t = line.toUpperCase();
            return t.includes('LOCAL') || t.includes('자 T/S') || t.includes('타 T/S');
        });

        if (hasKeywords) {
            lines.forEach(line => {
                const cells = line.split('\t');
                const rowText = line.toUpperCase();

                if (rowText.includes('LOCAL')) {
                    // DIMP/DEXP Data
                    results.DIMP.FULL[20] += safeInt(cells, 2);
                    results.DIMP.FULL[40] += safeInt(cells, 3) + safeInt(cells, 4);
                    results.DIMP.EMPTY[20] += safeInt(cells, 5);
                    results.DIMP.EMPTY[40] += safeInt(cells, 6) + safeInt(cells, 7);
                    results.DIMP.EMPTY[45] += safeInt(cells, 9);
                } else if (rowText.includes('자 T/S') || rowText.includes('타 T/S')) {
                    // TRAN Data
                    results.TRAN.FULL[20] += safeInt(cells, 2);
                    results.TRAN.FULL[40] += safeInt(cells, 3) + safeInt(cells, 4);
                    results.TRAN.EMPTY[20] += safeInt(cells, 5);
                    results.TRAN.EMPTY[40] += safeInt(cells, 6) + safeInt(cells, 7);
                }
            });
        } else {
            // 3. Fallback to existing position-based logic (Default Format)
            // Parse DIMP (row 1)
            if (lines.length > 0) {
                const cells = lines[0].split('\t');
                results.DIMP.FULL[20] = safeInt(cells, 2);
                results.DIMP.FULL[40] = safeInt(cells, 3) + safeInt(cells, 4); // 40 + 45
                results.DIMP.EMPTY[20] = safeInt(cells, 5);
                results.DIMP.EMPTY[40] = safeInt(cells, 6) + safeInt(cells, 7); // 40 + 45
                results.DIMP.EMPTY[45] = safeInt(cells, 9); // Fixed index for 45
            }

            // Parse TRAN row 1 (row 2)
            if (lines.length > 1) {
                const cells = lines[1].split('\t');
                results.TRAN.FULL[20] = safeInt(cells, 2);
                results.TRAN.FULL[40] = safeInt(cells, 3) + safeInt(cells, 4);
                results.TRAN.EMPTY[20] = safeInt(cells, 5);
                results.TRAN.EMPTY[40] = safeInt(cells, 6) + safeInt(cells, 7);
            }

            // Parse TRAN row 2 (row 3) - add to existing TRAN counts
            if (lines.length > 2) {
                const cells = lines[2].split('\t');
                results.TRAN.FULL[20] += safeInt(cells, 2);
                results.TRAN.FULL[40] += safeInt(cells, 3) + safeInt(cells, 4);
                results.TRAN.EMPTY[20] += safeInt(cells, 5);
                results.TRAN.EMPTY[40] += safeInt(cells, 6) + safeInt(cells, 7);
            }
        }

    } catch (error) {
        console.error('Error parsing Excel data:', error);
        alert('Error parsing pasted data. Please check the format.');
        return null;
    }

    return results;
}

// Safe integer parsing helper
function safeInt(array, index) {
    if (!array || index >= array.length) return 0;
    const value = parseInt(array[index]);
    return isNaN(value) ? 0 : value;
}

// Parse Container Data and create container line objects
function pasteContainerData(tabType) {
    // Get clipboard data
    navigator.clipboard.readText().then(clipboardText => {
        const results = parseExcelData(clipboardText);
        if (!results) return;

        // Get table body
        const tbody = document.getElementById(`${tabType}-tbody`);
        // Do not clear existing lines - append new ones

        // Determine if DIMP or DEXP based on tab type
        const containerType = tabType === 'discharge' ? 'DIMP' : 'DEXP';

        // Use detected operator or default to MSC
        const operator = results.operator || 'MSC';

        // Add DIMP/DEXP containers
        addContainerLines(tbody, containerType, operator, results.DIMP);

        // Add TRAN containers
        addContainerLines(tbody, 'TRAN', operator, results.TRAN);

        // Update summary
        updateContainerSummary(tabType);

        alert(`New container data added for ${tabType}!`);
    }).catch(err => {
        console.error('Failed to read clipboard:', err);
        alert('Failed to read clipboard. Please make sure you have copied the data.');
    });
}

// Add container lines to table
function addContainerLines(tbody, type, operator, data) {
    // Add FULL containers
    Object.keys(data.FULL).forEach(size => {
        const number = data.FULL[size];
        if (number > 0) {
            addContainerRow(tbody, type, operator, size, 'F', number);
        }
    });

    // Add EMPTY containers
    Object.keys(data.EMPTY).forEach(size => {
        const number = data.EMPTY[size];
        if (number > 0) {
            addContainerRow(tbody, type, operator, size, 'E', number);
        }
    });
}

// Add a single container row
function addContainerRow(tbody, type, operator, size, fe, number) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>
            <select class="container-type">
                <option ${type === 'DIMP' ? 'selected' : ''}>DIMP</option>
                <option ${type === 'DEXP' ? 'selected' : ''}>DEXP</option>
                <option ${type === 'TRAN' ? 'selected' : ''}>TRAN</option>
            </select>
        </td>
        <td>
            <select class="container-operator">
                <option ${operator === 'MSC' ? 'selected' : ''}>MSC</option>
                <option ${operator === 'ZIM' ? 'selected' : ''}>ZIM</option>
                <option ${operator === 'HLC' ? 'selected' : ''}>HLC</option>
                <option ${operator === 'ONE' ? 'selected' : ''}>ONE</option>
                <option ${operator === 'YML' ? 'selected' : ''}>YML</option>
                <option ${operator === 'MSK' ? 'selected' : ''}>MSK</option>
                <option ${operator === 'HPL' ? 'selected' : ''}>HPL</option>
                <option ${operator === 'MAE' ? 'selected' : ''}>MAE</option>
                <option ${operator === 'HMM' ? 'selected' : ''}>HMM</option>
            </select>
        </td>
        <td>
            <select class="container-size">
                <option ${size == 20 ? 'selected' : ''}>20</option>
                <option ${size == 40 ? 'selected' : ''}>40</option>
                <option ${size == 45 ? 'selected' : ''}>45</option>
            </select>
        </td>
        <td>
            <select class="container-fe">
                <option ${fe === 'F' ? 'selected' : ''}>F</option>
                <option ${fe === 'E' ? 'selected' : ''}>E</option>
            </select>
        </td>
        <td>
            <input type="number" class="container-number" value="${number}" min="0">
        </td>
        <td>
            <button class="btn-delete" onclick="deleteContainerRow(this)">Delete</button>
        </td>
    `;
    tbody.appendChild(row);
}

// Delete Container Row
function deleteContainerRow(button) {
    const row = button.closest('tr');
    const tabType = row.closest('table').id.includes('discharge') ? 'discharge' : 'load';
    row.remove();
    updateContainerSummary(tabType);
}

// Update Container Summary
function updateContainerSummary(tabType) {
    const tbody = document.getElementById(`${tabType}-tbody`);
    const rows = tbody.querySelectorAll('tr');
    let total = 0;

    rows.forEach(row => {
        const numberInput = row.querySelector('.container-number');
        if (numberInput) {
            total += parseInt(numberInput.value) || 0;
        }
    });

    const summaryElement = document.getElementById(`${tabType}-summary`);
    if (summaryElement) {
        summaryElement.textContent = `TOTAL : ${total} Cntrs`;
    }
}

// Helper to parse date string to YYYYMMDD HHMM
function parseDateTimeStr(str) {
    if (!str) return '';
    str = str.trim();

    // Regex for numeric date: M-D-YYYY HH:MM or M/D/YYYY HH:MM
    // User specified: first number is month in "2-14-2026"
    const numericRegex = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})\s+(\d{1,2}):(\d{2})/;

    // Regex for text month: Feb-14-2026 HH:MM
    const textMonthRegex = /^([A-Za-z]{3})[-/](\d{1,2})[-/](\d{4})\s+(\d{1,2}):(\d{2})/;

    let match = str.match(numericRegex);
    let month, day, year, hour, minute;

    if (match) {
        month = parseInt(match[1]);
        day = parseInt(match[2]);
        year = parseInt(match[3]);
        hour = parseInt(match[4]);
        minute = parseInt(match[5]);
    } else {
        match = str.match(textMonthRegex);
        if (match) {
            const months = {
                'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
                'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12
            };
            month = months[match[1].toLowerCase()] || 0;
            day = parseInt(match[2]);
            year = parseInt(match[3]);
            hour = parseInt(match[4]);
            minute = parseInt(match[5]);
        }
    }

    if (match && month > 0) {
        const mm = month.toString().padStart(2, '0');
        const dd = day.toString().padStart(2, '0');
        const hh = hour.toString().padStart(2, '0');
        const min = minute.toString().padStart(2, '0');
        return `${year}${mm}${dd} ${hh}${min}`;
    }

    return str; // Return original if parsing fails
}

// Parse Gang Work Data for pasted QC crane time periods
function parseGangWorkData(clipboardText) {
    const lines = clipboardText.trim().split('\n');
    const qcTimes = [];

    // Helper to convert YYYYMMDD HHMM back to Date
    const strToDate = (str) => {
        if (!str || str.length < 13) return null;
        const y = parseInt(str.substring(0, 4));
        const m = parseInt(str.substring(4, 6)) - 1;
        const d = parseInt(str.substring(6, 8));
        const h = parseInt(str.substring(9, 11));
        const min = parseInt(str.substring(11, 13));
        return new Date(y, m, d, h, min);
    };

    // Helper to format Date to YYYYMMDD HHMM
    const dateToStr = (date) => {
        const y = date.getFullYear();
        const m = (date.getMonth() + 1).toString().padStart(2, '0');
        const d = date.getDate().toString().padStart(2, '0');
        const h = date.getHours().toString().padStart(2, '0');
        const min = date.getMinutes().toString().padStart(2, '0');
        return `${y}${m}${d} ${h}${min}`;
    };

    lines.forEach(line => {
        // Split by tabs and filter out empty strings
        const parts = line.split('\t').map(p => p.trim()).filter(p => p !== '');

        let startStr = '';
        let endStr = '';

        // Try to identify date fields
        // Looking for patterns specifically resembling dates
        const datePattern = /(\d{1,2}|[A-Za-z]{3})[-/]\d{1,2}[-/]\d{4}\s+\d{1,2}:\d{2}/;
        const dateFields = parts.filter(p => datePattern.test(p));

        if (dateFields.length >= 2) {
            startStr = parseDateTimeStr(dateFields[0]);
            endStr = parseDateTimeStr(dateFields[1]);
        } else if (parts.length >= 3) {
            // Fallback to position-based if regex fails but we have enough parts
            // Assuming: ID, Start, End (or similar)
            // Try to parse parts[1] and parts[2]
            startStr = parseDateTimeStr(parts[1]);
            endStr = parseDateTimeStr(parts[2]);
        }

        if (startStr && endStr) {
            const startDate = strToDate(startStr);
            const endDate = strToDate(endStr);
            if (startDate && endDate) {
                qcTimes.push({ start: startDate, end: endDate });
            }
        }
    });

    if (qcTimes.length === 0) return [];

    // Collect all time points
    const timePoints = new Set();
    qcTimes.forEach(({ start, end }) => {
        timePoints.add(start.getTime());
        timePoints.add(end.getTime());
    });

    const sortedPoints = Array.from(timePoints).sort((a, b) => a - b);
    const gangWorkData = [];

    for (let i = 0; i < sortedPoints.length - 1; i++) {
        const currentMs = sortedPoints[i];
        const nextMs = sortedPoints[i + 1];

        // Check active QCs in this interval [currentMs, nextMs)
        let activeCount = 0;
        qcTimes.forEach(({ start, end }) => {
            if (start.getTime() <= currentMs && end.getTime() > currentMs) {
                activeCount++;
            }
        });

        if (activeCount > 0) {
            // Add 1 minute to start time if not the very first time point
            // This prevents overlap in display (e.g. 07:00 end -> 07:01 start)
            let displayStartMs = currentMs;
            if (i > 0) {
                displayStartMs += 60000; // +1 minute
            }

            gangWorkData.push({
                count: activeCount,
                startTime: dateToStr(new Date(displayStartMs)),
                endTime: dateToStr(new Date(nextMs))
            });
        }
    }

    return gangWorkData;
}

// Paste Gang Work Data
function pasteGangWorkData() {
    navigator.clipboard.readText().then(clipboardText => {
        const gangWorkData = parseGangWorkData(clipboardText);
        if (!gangWorkData || gangWorkData.length === 0) {
            alert('No valid gang work data found in clipboard.');
            return;
        }

        // Clear existing gang work lines
        const tbody = document.getElementById('gang-work-tbody');
        tbody.innerHTML = '';

        // Add parsed data
        gangWorkData.forEach(data => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><input type="number" class="gang-work-count" value="${data.count}" min="1"></td>
                <td><input type="text" class="gang-work-start datetime-input" value="${data.startTime}"></td>
                <td><input type="text" class="gang-work-end datetime-input" value="${data.endTime}"></td>
                <td><button class="btn-delete" onclick="deleteGangWorkRow(this)">Delete</button></td>
            `;
            tbody.appendChild(row);
        });

        alert(`${gangWorkData.length} gang work entries added!`);
    }).catch(err => {
        console.error('Failed to read clipboard:', err);
        alert('Failed to read clipboard. Please make sure you have copied the data.');
    });
}

// Delete Gang Work Row
function deleteGangWorkRow(button) {
    const row = button.closest('tr');
    row.remove();
}

// Make functions globally accessible
window.pasteContainerData = pasteContainerData;
window.deleteContainerRow = deleteContainerRow;
window.pasteGangWorkData = pasteGangWorkData;
window.deleteGangWorkRow = deleteGangWorkRow;
