// ui-logic.js - Pure UI manipulation and display logic

const UILogic = {
    // State management for UI-specific data
    state: {
        currentTheme: 'dark',
        pagination: {
            currentPage: 1,
            itemsPerPage: 10,
            totalItems: 0,
            totalPages: 0
        },
        console: [],
        settings: {
            unique: true,
            runsEnabled: false,
            runsType: 'any',
            runLengthMin: 3,
            runLengthMax: 6,
            consoleVisible: true
        }
    },

    // Theme management
    theme: {
        detectSystemTheme() {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        },

        apply(theme, source = 'user') {
            UILogic.state.currentTheme = theme;
            document.body.setAttribute('data-theme', theme);
            document.getElementById('themeToggle').checked = theme === 'light';
            UILogic.console.log(`Theme: ${theme} mode ${source === 'system' ? '(auto-detected)' : '(manual)'}`, 'info');
        },

        toggle() {
            const newTheme = document.getElementById('themeToggle').checked ? 'light' : 'dark';
            this.apply(newTheme, 'user');
        }
    },

    // Input validation status display
    statusDisplay: {
        update(inputType, data) {
            document.getElementById(`${inputType}ValidCount`).textContent = data.valid.length;
            document.getElementById(`${inputType}InvalidCount`).textContent = data.invalid.length;
            document.getElementById(`${inputType}LongestLength`).textContent = data.longestLength;
        },

        clear(inputType) {
            document.getElementById(`${inputType}ValidCount`).textContent = '0';
            document.getElementById(`${inputType}InvalidCount`).textContent = '0';
            document.getElementById(`${inputType}LongestLength`).textContent = '0';
        }
    },

    // Settings UI management
    settings: {
        readFromUI() {
            return {
                unique: document.getElementById('uniqueCheck').checked,
                runsEnabled: document.getElementById('runsCheck').checked,
                runsType: document.getElementById('runsDropdown').value,
                consoleVisible: document.getElementById('consoleToggle').checked,
                runLengthMin: parseInt(document.getElementById('minRange').value),
                runLengthMax: parseInt(document.getElementById('maxRange').value)
            };
        },

        applyToUI(settings) {
            document.getElementById('uniqueCheck').checked = settings.unique;
            document.getElementById('runsCheck').checked = settings.runsEnabled;
            document.getElementById('runsDropdown').value = settings.runsType;
            document.getElementById('consoleToggle').checked = settings.consoleVisible;
            document.getElementById('minRange').value = settings.runLengthMin;
            document.getElementById('maxRange').value = settings.runLengthMax;
            
            document.getElementById('runsDropdown').disabled = !settings.runsEnabled;
            this.updateConsoleLayout(settings.consoleVisible);
            UILogic.rangeSlider.update();
            UILogic.state.settings = { ...settings };
        },

        updateConsoleLayout(visible) {
            const consoleContainer = document.getElementById('consoleContainer');
            const resultsColumn = consoleContainer.closest('.results-column');
            if (visible) {
                consoleContainer.classList.remove('hidden');
                resultsColumn.classList.remove('console-hidden');
            } else {
                consoleContainer.classList.add('hidden');
                resultsColumn.classList.add('console-hidden');
            }
        }
    },

    // Range slider UI logic
    rangeSlider: {
        update() {
            const minSlider = document.getElementById('minRange');
            const maxSlider = document.getElementById('maxRange');
            let min = parseInt(minSlider.value);
            let max = parseInt(maxSlider.value);
            
            if (min > max) { 
                min = max; 
                minSlider.value = min; 
            }
            if (max < min) { 
                max = min; 
                maxSlider.value = max; 
            }
            
            const minPercent = ((min - 2) / 6) * 100;
            const maxPercent = ((max - 2) / 6) * 100;
            
            document.getElementById('minThumb').style.left = `${minPercent}%`;
            document.getElementById('maxThumb').style.left = `${maxPercent}%`;
            document.getElementById('rangeFill').style.left = `${minPercent}%`;
            document.getElementById('rangeFill').style.width = `${maxPercent - minPercent}%`;
            
            document.getElementById('minValue').textContent = min;
            document.getElementById('maxValue').textContent = max;
            
            UILogic.state.settings.runLengthMin = min;
            UILogic.state.settings.runLengthMax = max;
            
            return { min, max };
        }
    },

    // Results table and pagination
    results: {
        calculateDynamicItemsPerPage() {
            const wrapper = document.querySelector('.results-table-wrapper');
            if (!wrapper) return 10;
            
            const wrapperHeight = wrapper.clientHeight;
            const rowHeight = 25;
            const headerHeight = 25;
            
            const maxRows = Math.floor((wrapperHeight - headerHeight) / rowHeight) - 1;
            return Math.max(5, Math.min(100, maxRows));
        },

        renderTable(data) {
            const tbody = document.getElementById('resultsTableBody');
            const p = UILogic.state.pagination;
            
            if (!data || data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); font-style: italic; padding: 20px;">No data generated yet. Click "Generate" to populate results.</td></tr>`;
                return;
            }

            const startIndex = (p.currentPage - 1) * p.itemsPerPage;
            const endIndex = Math.min(startIndex + p.itemsPerPage, data.length);
            const pageData = data.slice(startIndex, endIndex);

            tbody.innerHTML = pageData.map((row, index) => {
                const globalIndex = startIndex + index + 1;
                return `<tr>
                    <td>${globalIndex}</td>
                    <td>${row.prefix}</td>
                    <td>${row.number}</td>
                    <td>${row.keys}</td>
                    <td>${row.runs}</td>
                    <td>${row.longestRun}</td>
                    <td>${row.prime}</td>
                    <td>${row.digitSum}</td>
                    <td>${row.digitalRoot}</td>
                </tr>`;
            }).join('');
        },

        updatePagination(totalItems) {
            const p = UILogic.state.pagination;
            p.totalItems = totalItems;
            p.totalPages = Math.max(1, Math.ceil(p.totalItems / p.itemsPerPage));
            p.currentPage = Math.min(p.currentPage, p.totalPages);
            
            this.updatePaginationInfo();
            this.updatePaginationButtons();
        },

        updatePaginationInfo() {
            const p = UILogic.state.pagination;
            const startItem = p.totalItems > 0 ? (p.currentPage - 1) * p.itemsPerPage + 1 : 0;
            const endItem = Math.min(p.currentPage * p.itemsPerPage, p.totalItems);
            document.getElementById('paginationInfo').textContent = `${startItem}-${endItem} of ${p.totalItems} results`;
        },

        updatePaginationButtons() {
            const p = UILogic.state.pagination;
            const buttons = document.querySelectorAll('.pagination-btn');
            buttons[0].disabled = p.currentPage <= 1; // First
            buttons[1].disabled = p.currentPage <= 1; // Prev
            buttons[2].disabled = p.currentPage >= p.totalPages; // Next
            buttons[3].disabled = p.currentPage >= p.totalPages; // Last
        },

        navigateToPage(page) {
            const p = UILogic.state.pagination;
            if (page >= 1 && page <= p.totalPages) {
                p.currentPage = page;
                return true;
            }
            return false;
        },

        setItemsPerPage(itemsPerPage) {
            const p = UILogic.state.pagination;
            const currentFirstItem = (p.currentPage - 1) * p.itemsPerPage;
            p.itemsPerPage = itemsPerPage;
            p.currentPage = Math.floor(currentFirstItem / itemsPerPage) + 1;
            p.totalPages = Math.max(1, Math.ceil(p.totalItems / p.itemsPerPage));
            p.currentPage = Math.min(p.currentPage, p.totalPages);
        }
    },

    // Console output management
    console: {
        log(message, type = 'info') {
            UILogic.state.console.push({ 
                message, 
                type, 
                timestamp: new Date().toLocaleTimeString() 
            });
            this.render();
        },

        render() {
            const output = UILogic.state.console.map(entry => {
                const typeUpper = entry.type.toUpperCase();
                return `<span class="${entry.type}">[${typeUpper}] ${entry.timestamp}: ${entry.message}</span>`;
            }).join('\n');
            
            const consoleElement = document.getElementById('consoleOutput');
            consoleElement.innerHTML = output;
            consoleElement.scrollTop = consoleElement.scrollHeight;
        },

        clear() { 
            UILogic.state.console = []; 
            this.render(); 
        }
    },

    // Input field management
    inputs: {
        getValue(inputType) {
            return document.getElementById(`${inputType}Input`).value;
        },

        setValue(inputType, value) {
            document.getElementById(`${inputType}Input`).value = value;
        },

        clear(inputType) {
            document.getElementById(`${inputType}Input`).value = '';
        },

        clearAll() {
            this.clear('prefix');
            this.clear('key');
        },

        setDefaults(defaultPrefixes = '') {
            this.setValue('prefix', defaultPrefixes);
            this.setValue('key', '');
        }
    },

    // File download utility
    files: {
        downloadFile(content, filename, mimeType) {
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; 
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    },

    // Event listener setup
    events: {
        setupEventListeners() {
            // Settings change events
            document.getElementById('uniqueCheck').addEventListener('change', () => {
                UILogic.state.settings = UILogic.settings.readFromUI();
                InternalAPI.onSettingsChange(UILogic.state.settings);
            });
            
            document.getElementById('runsCheck').addEventListener('change', () => {
                UILogic.state.settings = UILogic.settings.readFromUI();
                UILogic.settings.applyToUI(UILogic.state.settings);
                InternalAPI.onSettingsChange(UILogic.state.settings);
            });
            
            document.getElementById('runsDropdown').addEventListener('change', () => {
                UILogic.state.settings = UILogic.settings.readFromUI();
                InternalAPI.onSettingsChange(UILogic.state.settings);
            });
            
            document.getElementById('consoleToggle').addEventListener('change', () => {
                UILogic.state.settings = UILogic.settings.readFromUI();
                UILogic.settings.applyToUI(UILogic.state.settings);
                InternalAPI.onSettingsChange(UILogic.state.settings);
            });

            // Range slider events
            document.getElementById('minRange').addEventListener('input', () => {
                UILogic.rangeSlider.update();
                InternalAPI.onSettingsChange(UILogic.state.settings);
            });
            
            document.getElementById('maxRange').addEventListener('input', () => {
                UILogic.rangeSlider.update();
                InternalAPI.onSettingsChange(UILogic.state.settings);
            });

            // Window resize for dynamic pagination
            let resizeTimeout;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                    InternalAPI.onWindowResize();
                }, 150);
            });

            // System theme change detection
            if (window.matchMedia) {
                window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                    UILogic.theme.apply(e.matches ? 'dark' : 'light', 'system');
                });
            }
        }
    },

    // Initialization
    init() {
        // Set current year in footer
        document.getElementById('currentYear').textContent = new Date().getFullYear();
        
        // Apply system theme
        const systemTheme = this.theme.detectSystemTheme();
        this.theme.apply(systemTheme, 'system');
        
        // Setup event listeners
        this.events.setupEventListeners();
        
        // Initialize range slider
        this.rangeSlider.update();
        
        // Log initialization
        this.console.log('UI Logic initialized', 'success');
    }
};