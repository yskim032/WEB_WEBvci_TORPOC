// Terminal Efficiency Paste Handler

function pasteTerminalEfficiencyData() {
    navigator.clipboard.readText().then(clipboardText => {
        const fieldMapping = {
            "Plan to Terminal time": "Terminal_Time",
            "Proforma Cranes": "CI_Proforma",
            "Best possible from the planner": "CI_Planner",
            "Provided by the planner": "CI_Gang_Availability",
            "Reason for being sub-optimal": "CI_Sub_Optimal",
            "Were changes made to the load list less that  12 hours before starting operations?": "Starting_Operations",
            "How many containers rolled from this vessel to another within 12 hours of operations start?": "Quantity_Of_Containers",
            "How many containers loaded on this vessel had their Vessel, POD, Weight changes after ingate?": "Changes_After_Ingate",
            "How many containers loaded on this vessel had to be moved from another terminal in this port?": "Moved_from_Another_Terminal",
            "How many containers were not on the quay 6 hours before arrival?": "Qty_of_Containers_before_Arrival",
            "Number of live connections to the export vessel": "Live_Connections",
            "Reason for live connections": "Reason_for_Live_Connections",
            "Number of containers affected by Cut and Run": "Affect_by_Cut_And_Run",
            "Reason for cut and run": "Reason_For_Cut_and_Run",
            "Average yard utilisation": "Average_Yard_Utilisation",
            "Port Stay remarks": "Remarks"
        };

        // Fields that should be set to "0" if empty or "NIL"
        const zeroFields = [
            "Quantity_Of_Containers",
            "Changes_After_Ingate",
            "Moved_from_Another_Terminal",
            "Qty_of_Containers_before_Arrival",
            "Live_Connections",
            "Affect_by_Cut_And_Run"
        ];

        // Dropdown mappings
        const subOptimalMapping = {
            1: "Crane intensity was optimal",
            2: "Insufficient gangs",
            3: "Other vessels prioritized",
            4: "Saving overtime costs",
            5: "Vessel had time"
        };

        const liveConnectionsMapping = {
            1: "No live connections",
            2: "Commercial request",
            3: "Network need",
            4: "Inbound vessel delay"
        };

        const cutAndRunMapping = {
            1: "No Cut and run",
            2: "bad weather",
            3: "Berth competition",
            4: "Canal Passage",
            5: "Cargo Readiness",
            6: "Crane Breakdown",
            7: "Lack of gangs",
            8: "Port close",
            9: "Productivity issues",
            10: "Safety and Security",
            11: "Schedule integrity",
            12: "Terminal congestion",
            13: "Tide"
        };

        const startingOperationsMapping = {
            1: "No changes made",
            2: "Additions",
            3: "Cuts",
            4: "Changes",
            5: "Additions, Cuts and or Changes"
        };

        // Parse clipboard data
        const lines = clipboardText.trim().split('\n');
        let processed = 0;

        lines.forEach(line => {
            const parts = line.split('\t').map(p => p.trim()).filter(p => p);
            if (parts.length >= 2) {
                const fieldName = parts[0];
                let fieldValue = parts[1];

                // Find mapped field
                let mappedField = null;
                for (const [key, value] of Object.entries(fieldMapping)) {
                    if (fieldName.toLowerCase().includes(key.toLowerCase())) {
                        mappedField = value;
                        break;
                    }
                }

                if (mappedField) {
                    const inputId = `te-${mappedField}`;
                    const input = document.getElementById(inputId);

                    if (input) {
                        // Handle datetime fields
                        if (mappedField === 'Planner_Time_Msc' || mappedField === 'Planner_Time_LP' || mappedField === 'Terminal_Time') {
                            try {
                                // Convert "YYYY-MM-DD HH:MM" to "YYYYMMDD HHMM"
                                const dateMatch = fieldValue.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
                                if (dateMatch) {
                                    fieldValue = `${dateMatch[1]}${dateMatch[2]}${dateMatch[3]} ${dateMatch[4]}${dateMatch[5]}`;
                                }
                            } catch (e) {
                                console.error('Date parsing error:', e);
                            }
                        }
                        // Handle CI fields (round to integer)
                        else if (mappedField === 'CI_Proforma' || mappedField === 'CI_Planner' || mappedField === 'CI_Gang_Availability') {
                            try {
                                const numValue = parseFloat(fieldValue);
                                if (!isNaN(numValue)) {
                                    fieldValue = String(Math.round(numValue));
                                }
                            } catch (e) {
                                // Keep original value
                            }
                        }
                        // Handle CI_Sub_Optimal
                        else if (mappedField === 'CI_Sub_Optimal') {
                            const numValue = parseInt(fieldValue);
                            if (!isNaN(numValue) && subOptimalMapping[numValue]) {
                                fieldValue = subOptimalMapping[numValue];
                            }
                        }
                        // Handle Starting_Operations
                        else if (mappedField === 'Starting_Operations') {
                            const numValue = parseInt(fieldValue);
                            if (!isNaN(numValue) && startingOperationsMapping[numValue]) {
                                fieldValue = startingOperationsMapping[numValue];
                            }
                        }
                        // Handle Reason_for_Live_Connections
                        else if (mappedField === 'Reason_for_Live_Connections') {
                            const numValue = parseInt(fieldValue);
                            if (!isNaN(numValue) && liveConnectionsMapping[numValue]) {
                                fieldValue = liveConnectionsMapping[numValue];
                            }
                        }
                        // Handle Reason_For_Cut_and_Run
                        else if (mappedField === 'Reason_For_Cut_and_Run') {
                            const numValue = parseInt(fieldValue);
                            if (!isNaN(numValue) && cutAndRunMapping[numValue]) {
                                fieldValue = cutAndRunMapping[numValue];
                            }
                        }
                        // Handle Average_Yard_Utilisation (extract numeric, round to 1 decimal)
                        else if (mappedField === 'Average_Yard_Utilisation') {
                            const numericMatch = fieldValue.match(/[\d.]+/);
                            if (numericMatch) {
                                const numValue = parseFloat(numericMatch[0]);
                                if (!isNaN(numValue)) {
                                    fieldValue = String(Math.round(numValue * 10) / 10);
                                }
                            } else {
                                fieldValue = "0";
                            }
                        }
                        // Handle zero fields
                        else if (zeroFields.includes(mappedField)) {
                            if (!fieldValue || fieldValue.toUpperCase() === 'NIL' || fieldValue === '0') {
                                fieldValue = "0";
                            }
                        }

                        input.value = fieldValue;
                        processed++;
                    }
                }
            }
        });

        alert(`Terminal Efficiency data pasted! ${processed} fields updated.`);
    }).catch(err => {
        console.error('Failed to read clipboard:', err);
        alert('Failed to read clipboard. Please make sure you have copied the data.');
    });
}

// Make function globally accessible
window.pasteTerminalEfficiencyData = pasteTerminalEfficiencyData;
