// internal-api.js - Internal API coordinating UI Logic and Business Logic

const InternalAPI = {
    // Application state (bridge between UI and business logic)
    state: {
        prefixData: { valid: [], invalid: [], longestLength: 0 },
        keyData: { valid: [], invalid: [], longestLength: 0 },
        results: [],
        initialized: false
    },

    /**
     * APPLICATION INITIALIZATION
     */
    initialize() {
        if (this.state.initialized) return;

        // Initialize UI Logic first
        UILogic.init();
        
        // Set default inputs
        UILogic.inputs.setDefaults(BusinessLogic.config.DEFAULT_PREFIXES);
        
        // Process initial input data
        this.handleInputChange('prefix');
        this.handleInputChange('key');
        
        // Setup dynamic pagination after DOM is ready
        setTimeout(() => this.updateDynamicPagination(), 100);
        
        // Mark as initialized
        this.state.initialized = true;
        UILogic.console.log('Application initialized successfully', 'success');
        UILogic.console.log(`Configuration: N=${BusinessLogic.config.N} digits`, 'info');
    },

    /**
     * THEME MANAGEMENT
     */
    toggleTheme() {
        UILogic.theme.toggle();
    },

    /**
     * INPUT HANDLING
     */
    handleInputChange(inputType) {
        const inputValue = UILogic.inputs.getValue(inputType);
        const validationResult = BusinessLogic.validateInput(inputType, inputValue);
        
        // Update internal state
        if (inputType === 'prefix') {
            this.state.prefixData = validationResult;
        } else if (inputType === 'key') {
            this.state.keyData = validationResult;
        }
        
        // Update UI
        UILogic.statusDisplay.update(inputType, validationResult);
        
        // Log validation results
        this._logValidationResults(inputType, validationResult);
    },

    /**
     * SETTINGS MANAGEMENT
     */
    onSettingsChange(newSettings) {
        UILogic.console.log('Settings updated', 'info');
        
        if (newSettings.consoleVisible !== UILogic.state.settings.consoleVisible) {
            const visibilityText = newSettings.consoleVisible ? 'shown' : 'hidden';
            const heightText = newSettings.consoleVisible ? '2/3' : 'full';
            UILogic.console.log(`Console ${visibilityText} - Results section ${heightText} height`, 'info');
            
            // Recalculate pagination when console visibility changes
            setTimeout(() => this.updateDynamicPagination(), 100);
        }
    },

    /**
     * DYNAMIC PAGINATION MANAGEMENT
     */
    onWindowResize() {
        this.updateDynamicPagination();
    },

    updateDynamicPagination() {
        const newItemsPerPage = UILogic.results.calculateDynamicItemsPerPage();
        const oldItemsPerPage = UILogic.state.pagination.itemsPerPage;
        
        if (newItemsPerPage !== oldItemsPerPage) {
            UILogic.results.setItemsPerPage(newItemsPerPage);
            this.refreshPagination();
            UILogic.console.log(`Dynamic pagination: ${newItemsPerPage} items per page`, 'info');
        }
    },

    /**
     * VANITY NUMBER GENERATION
     */
    generateNumbers() {
        UILogic.console.log('Generation initiated', 'info');
        
        try {
            // Get current settings
            const settings = UILogic.settings.readFromUI();
            
            // Generate numbers using business logic
            this.state.results = BusinessLogic.generateVanityNumbers(
                this.state.prefixData, 
                this.state.keyData, 
                settings
            );
            
            // Reset pagination to first page
            UILogic.state.pagination.currentPage = 1;
            
            // Update UI
            this.refreshPagination();
            
            UILogic.console.log(`Generated ${this.state.results.length} vanity numbers`, 'success');
            
        } catch (error) {
            UILogic.console.log(`Generation failed: ${error.message}`, 'error');
        }
    },

    /**
     * DATA EXPORT
     */
    exportData() {
        const format = document.getElementById('exportFormat').value;
        
        if (this.state.results.length === 0) {
            UILogic.console.log('Export blocked: no data to export', 'error');
            return;
        }

        try {
            const content = BusinessLogic.exportData(format, this.state.results);
            const filename = `vanity_numbers_${new Date().toISOString().split('T')[0]}.${format}`;
            const mimeTypes = { 
                csv: 'text/csv', 
                json: 'application/json', 
                txt: 'text/plain' 
            };

            UILogic.files.downloadFile(content, filename, mimeTypes[format] || mimeTypes.txt);
            UILogic.console.log(`Exported ${this.state.results.length} records as ${format.toUpperCase()}`, 'success');
            
        } catch (error) {
            UILogic.console.log(`Export failed: ${error.message}`, 'error');
        }
    },

    /**
     * SYSTEM MANAGEMENT
     */
    clearAll() {
        // Clear UI inputs
        UILogic.inputs.clearAll();
        
        // Reset internal state
        this.state.prefixData = { valid: [0], invalid: [], longestLength: 1 };
        this.state.keyData = { valid: [], invalid: [], longestLength: 0 };
        this.state.results = [];
        
        // Update UI displays
        UILogic.statusDisplay.update('prefix', this.state.prefixData);
        UILogic.statusDisplay.update('key', this.state.keyData);
        this.refreshPagination();
        
        UILogic.console.log('All inputs and results cleared', 'warning');
    },

    resetSystem() {
        // Reset inputs to defaults
        UILogic.inputs.setDefaults(BusinessLogic.config.DEFAULT_PREFIXES);
        
        // Reset settings to defaults
        const defaultSettings = {
            unique: true,
            runsEnabled: false,
            runsType: 'any',
            runLengthMin: 3,
            runLengthMax: 6,
            consoleVisible: true
        };
        
        UILogic.settings.applyToUI(defaultSettings);
        
        // Reset state
        this.state.results = [];
        UILogic.state.pagination.currentPage = 1;
        
        // Reset export format
        document.getElementById('exportFormat').value = 'txt';
        
        // Reset theme to system preference
        const systemTheme = UILogic.theme.detectSystemTheme();
        UILogic.theme.apply(systemTheme, 'system');
        
        // Clear and reinitialize console
        UILogic.console.clear();
        UILogic.console.log('System reset to defaults', 'success');
        
        // Refresh everything
        this.refreshPagination();
        this.handleInputChange('prefix');
        this.handleInputChange('key');
    },

    /**
     * PAGINATION CONTROLS
     */
    paginationFirst() {
        if (UILogic.results.navigateToPage(1)) {
            this.refreshPagination();
        }
    },

    paginationPrev() {
        const currentPage = UILogic.state.pagination.currentPage;
        if (UILogic.results.navigateToPage(currentPage - 1)) {
            this.refreshPagination();
        }
    },

    paginationNext() {
        const currentPage = UILogic.state.pagination.currentPage;
        if (UILogic.results.navigateToPage(currentPage + 1)) {
            this.refreshPagination();
        }
    },

    paginationLast() {
        const totalPages = UILogic.state.pagination.totalPages;
        if (UILogic.results.navigateToPage(totalPages)) {
            this.refreshPagination();
        }
    },

    /**
     * INTERNAL HELPER METHODS
     */
    refreshPagination() {
        UILogic.results.updatePagination(this.state.results.length);
        UILogic.results.renderTable(this.state.results);
    },

    _logValidationResults(inputType, validationResult) {
        if (validationResult.valid.length === 0 && inputType === 'prefix') {
            UILogic.console.log(`${inputType} input defaulted to 0 (empty)`, 'warning');
        } else if (validationResult.valid.length === 0 && validationResult.invalid.length === 0) {
            UILogic.console.log(`${inputType} input cleared (no default)`, 'info');
        } else {
            // Log invalid items
            validationResult.invalid.forEach(item => {
                UILogic.console.log(`${inputType} validation: "${item}" rejected (invalid format/length)`, 'error');
            });
            
            // Log validation summary
            if (validationResult.valid.length > 0 || validationResult.invalid.length > 0) {
                const logType = validationResult.invalid.length > 0 ? 'warning' : 'success';
                UILogic.console.log(
                    `${inputType} validation: ${validationResult.valid.length} valid, ${validationResult.invalid.length} invalid`, 
                    logType
                );
            }
        }
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() { 
    InternalAPI.initialize(); 
});