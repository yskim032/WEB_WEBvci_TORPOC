/**
 * lashingUI.js
 * Handles the display and calculation of Lashing Summary Statistics.
 */

const LashingUI = (() => {
    // DOM Elements
    let elements = {
        disCount: null,
        lodCount: null,
        totalCount: null,
        dischargeTbody: null,
        loadTbody: null
    };

    /**
     * Initialize the Lashing UI
     */
    function init() {
        console.log('Initializing LashingUI...');

        // Cache table references
        elements.dischargeTbody = document.getElementById('discharge-tbody');
        elements.loadTbody = document.getElementById('load-tbody');

        if (!elements.dischargeTbody || !elements.loadTbody) {
            console.warn('LashingUI: Tables not found');
            return;
        }

        // Find or create display elements
        createStatsDisplay();

        // Initial calculation
        updateStats();

        // Observe changes in tables to auto-update stats
        setupObservers();
    }

    /**
     * Create the display container for stats
     */
    function createStatsDisplay() {
        // Check if already exists
        if (document.getElementById('lashing-stats-container')) return;

        // Target: After Port UN input
        const portUnInput = document.getElementById('portun');
        if (!portUnInput) {
            console.warn('LashingUI: Port UN input not found');
            return;
        }

        const portUnGroup = portUnInput.closest('.form-group');
        if (!portUnGroup) return;

        const statsContainer = document.createElement('div');
        statsContainer.id = 'lashing-stats-container';
        statsContainer.className = 'lashing-stats';

        // Basic styling via JS, can be moved to CSS
        statsContainer.style.display = 'flex';
        statsContainer.style.gap = '10px';
        statsContainer.style.marginTop = '10px';
        statsContainer.style.padding = '8px';
        statsContainer.style.background = 'rgba(255, 255, 255, 0.05)';
        statsContainer.style.borderRadius = '6px';
        statsContainer.style.justifyContent = 'space-between';

        statsContainer.innerHTML = `
            <div class="stat-item" style="text-align: center; flex: 1;">
                <span style="display: block; font-size: 0.75rem; color: #a0aec0; text-transform: uppercase;">DIS</span>
                <span id="lashing-dis-count" style="display: block; font-weight: bold; color: #4facfe; font-size: 1.1rem;">0</span>
            </div>
            <div class="stat-item" style="text-align: center; flex: 1; border-left: 1px solid rgba(255,255,255,0.1); border-right: 1px solid rgba(255,255,255,0.1);">
                <span style="display: block; font-size: 0.75rem; color: #a0aec0; text-transform: uppercase;">LOD</span>
                <span id="lashing-lod-count" style="display: block; font-weight: bold; color: #fa709a; font-size: 1.1rem;">0</span>
            </div>
            <div class="stat-item" style="text-align: center; flex: 1;">
                <span style="display: block; font-size: 0.75rem; color: #a0aec0; text-transform: uppercase;">Total</span>
                <span id="lashing-total-count" style="display: block; font-weight: bold; color: #fee140; font-size: 1.1rem;">0</span>
            </div>
        `;

        portUnGroup.insertAdjacentElement('afterend', statsContainer);

        // Cache new elements
        elements.disCount = document.getElementById('lashing-dis-count');
        elements.lodCount = document.getElementById('lashing-lod-count');
        elements.totalCount = document.getElementById('lashing-total-count');
    }

    /**
     * Calculate and update statistics
     */
    function updateStats() {
        if (!elements.dischargeTbody || !elements.loadTbody) return;

        const calculateTotal = (tbody) => {
            let sum = 0;
            const rows = tbody.querySelectorAll('tr');
            rows.forEach(row => {
                const input = row.querySelector('.container-number');
                if (input) {
                    sum += parseInt(input.value) || 0;
                }
            });
            return sum;
        };

        const disCount = calculateTotal(elements.dischargeTbody);
        const lodCount = calculateTotal(elements.loadTbody);
        const total = disCount + lodCount;

        if (elements.disCount) elements.disCount.textContent = disCount;
        if (elements.lodCount) elements.lodCount.textContent = lodCount;
        if (elements.totalCount) elements.totalCount.textContent = total;

        // Also update the summary text in the respective tabs if they exist (legacy support)
        const dischargeSummary = document.getElementById('discharge-summary');
        if (dischargeSummary) dischargeSummary.textContent = `TOTAL : ${disCount} Cntrs`;

        const loadSummary = document.getElementById('load-summary');
        if (loadSummary) loadSummary.textContent = `TOTAL : ${lodCount} Cntrs`;
    }

    /**
     * Setup MutationObservers to watch for table changes
     */
    function setupObservers() {
        const config = { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] };

        // We need to observe subtree changes (like value updates if they change attributes, 
        // but 'value' property changes don't trigger attribute observers usually.
        // So we also need event listeners on inputs. But since rows are dynamic...
        // The mutation observer handles row additions/removals. 
        // For input value changes, we'll use event delegation.

        const observer = new MutationObserver((mutations) => {
            updateStats();
        });

        if (elements.dischargeTbody) observer.observe(elements.dischargeTbody, config);
        if (elements.loadTbody) observer.observe(elements.loadTbody, config);

        // Event delegation for input changes
        const handleInput = (e) => {
            if (e.target.classList.contains('container-number')) {
                updateStats();
            }
        };

        if (elements.dischargeTbody) elements.dischargeTbody.addEventListener('input', handleInput);
        if (elements.loadTbody) elements.loadTbody.addEventListener('input', handleInput);
    }

    // Public API
    return {
        init: init
    };
})();

// Assign to window for global access
window.LashingUI = LashingUI;
