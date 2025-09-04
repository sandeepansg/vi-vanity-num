# Business Logic Integration Guide

## Overview

This document provides comprehensive specifications for implementing the vanity number generation business logic in the Vanity Number Generator application. The current `business-logic.js` file contains only placeholder code and must be completely replaced with actual vanity number algorithms.

## Project Structure

```
vi-vanity-num/
├── index.html              # UI Layer (HTML/CSS)
├── ui-logic.js            # UI Logic Layer
├── business-logic.js      # Business Logic Layer (PLACEHOLDER - REPLACE THIS)
├── internal-api.js        # Internal API Layer
└── BUSINESS_LOGIC_INTEGRATION.md
```

## Architecture Overview

The application follows a strict layered architecture:

1. **UI Layer** (`index.html`) - Pure HTML/CSS, no JavaScript logic
2. **UI Logic Layer** (`ui-logic.js`) - UI state management, DOM manipulation, display logic
3. **Business Logic Layer** (`business-logic.js`) - Vanity number algorithms (YOUR IMPLEMENTATION)
4. **Internal API Layer** (`internal-api.js`) - Coordinates between UI and Business layers

## Business Logic Interface Specification

### Required Module Structure

The `BusinessLogic` object must implement the following interface:

```javascript
const BusinessLogic = {
    // Configuration object
    config: {
        N: number,                    // Default number length
        DEFAULT_PREFIXES: string,     // Default prefix values
        MAX_GENERATION_COUNT: number  // Safety limit for generation
    },

    // Core methods (REQUIRED)
    validateInput(inputType, inputValue),
    generateVanityNumbers(prefixData, keyData, settings),
    exportData(format, data)
};
```

### Method Specifications

#### 1. `validateInput(inputType, inputValue)`

**Purpose**: Validate user input for prefixes and key sequences.

**Parameters**:
- `inputType` (string): Either `"prefix"` or `"key"`
- `inputValue` (string): Raw user input from textarea

**Return Value**: Object with structure:
```javascript
{
    valid: Array<number>,     // Array of valid parsed numbers
    invalid: Array<string>,   // Array of invalid input strings
    longestLength: number     // Length of longest valid input
}
```

**Special Cases**:
- For empty prefix input, return `{ valid: [0], invalid: [], longestLength: 1 }`
- For empty key input, return `{ valid: [], invalid: [], longestLength: 0 }`
- Input parsing should handle comma, semicolon, space, and newline separators
- Validate against `config.N` length constraints

#### 2. `generateVanityNumbers(prefixData, keyData, settings)`

**Purpose**: Generate vanity numbers based on input data and settings.

**Parameters**:
- `prefixData`: Object returned from `validateInput("prefix", ...)`
- `keyData`: Object returned from `validateInput("key", ...)`
- `settings`: Object with UI settings:
  ```javascript
  {
      unique: boolean,           // Generate unique numbers only
      runsEnabled: boolean,      // Apply run filtering
      runsType: string,         // "any", "ascending", "descending", "mixed", "non"
      runLengthMin: number,     // Minimum run length (2-8)
      runLengthMax: number,     // Maximum run length (2-8)
      consoleVisible: boolean   // UI setting (can be ignored)
  }
  ```

**Return Value**: Array of objects with structure:
```javascript
[
    {
        prefix: number,        // The prefix used
        number: number,        // Complete generated number
        keys: string,         // Key sequence representation
        runs: number,         // Number of runs in the number
        longestRun: number,   // Length of longest run
        prime: string,        // "Yes" or "No"
        digitSum: number,     // Sum of all digits
        digitalRoot: number   // Digital root (1-9)
    },
    // ... more results
]
```

**Key Requirements**:
- All generated numbers must be exactly `config.N` digits long
- Use `prefixData.valid` array as prefixes (default to `[7450]` if empty)
- Apply filtering based on `settings.runsEnabled` and `settings.runsType`
- Respect `settings.unique` for duplicate elimination
- Implement proper vanity number algorithms (not random generation)

#### 3. `exportData(format, data)`

**Purpose**: Convert results data to exportable format.

**Parameters**:
- `format` (string): Export format - `"csv"`, `"json"`, or `"txt"`
- `data`: Array of result objects from `generateVanityNumbers`

**Return Value**: String containing formatted data

**Format Specifications**:

**CSV Format**:
```
Index,Prefix,Number,Keys,Runs,Longest Run,Prime,Digit Sum,Digital Root
1,7450,7450123456,ABC12,2,3,Yes,32,5
```

**JSON Format**:
```json
[
    {
        "index": 1,
        "prefix": 7450,
        "number": 7450123456,
        "keys": "ABC12",
        "runs": 2,
        "longestRun": 3,
        "prime": "Yes",
        "digitSum": 32,
        "digitalRoot": 5
    }
]
```

**TXT Format**:
```
   1. 7450123456 (prefix: 7450, keys: ABC12, prime: Yes)
   2. 7450234567 (prefix: 7450, keys: DEF23, prime: No)
```

## Integration Requirements

### Data Flow

1. User inputs are processed by `InternalAPI.handleInputChange()`
2. `BusinessLogic.validateInput()` is called to validate input
3. Validation results update UI status displays
4. User clicks "Generate" → `InternalAPI.generateNumbers()` is called
5. `BusinessLogic.generateVanityNumbers()` generates the actual vanity numbers
6. Results are displayed in UI table with pagination
7. Export functionality uses `BusinessLogic.exportData()` to format data

### Error Handling

Your business logic implementation should handle errors gracefully:

```javascript
// Example error handling pattern
try {
    // Your vanity number generation logic
    const results = generateActualVanityNumbers(prefixes, settings);
    return results;
} catch (error) {
    // Log error for debugging
    console.error('Vanity number generation failed:', error);
    // Return empty array or throw meaningful error
    throw new Error(`Generation failed: ${error.message}`);
}
```

### Performance Considerations

- Implement generation limits (use `config.MAX_GENERATION_COUNT`)
- Consider using Web Workers for intensive computations
- Implement efficient algorithms for large datasets
- Cache intermediate results where possible

## UI Integration Points

### Console Logging

The UI automatically logs validation and generation progress. Your business logic should focus on algorithms, not logging. The Internal API handles all console output.

### Status Updates

Input validation results automatically update the UI status displays:
- **Valid Count**: Number of successfully parsed inputs
- **Invalid Count**: Number of rejected inputs  
- **Max Length**: Longest valid input length

### Settings Integration

The UI settings are passed to your `generateVanityNumbers` method:

- **Unique**: Filter duplicate numbers
- **Runs**: Enable run-based filtering
- **Run Type**: Specify type of runs to generate/filter
- **Run Length Range**: Min/max run lengths to consider

## Algorithm Requirements

### Vanity Number Definition

Implement algorithms that generate phone numbers with meaningful patterns:
- Repeating digits (e.g., 555, 777)
- Sequential runs (e.g., 1234, 4321)  
- Pattern matching (e.g., palindromes)
- Word/mnemonic representations

### Key Sequence Generation

Convert numbers to phone keypad letter sequences:
```
2: ABC    3: DEF    4: GHI    5: JKL    6: MNO
7: PQRS   8: TUV    9: WXYZ   0: (space)
```

### Run Detection

Implement accurate run detection algorithms:
- **Ascending**: 123, 1234, 5678
- **Descending**: 321, 4321, 8765
- **Mixed**: Both ascending and descending runs in same number
- **Non**: Numbers with no runs

### Mathematical Properties

Calculate number properties accurately:
- **Prime Detection**: Implement efficient primality testing
- **Digit Sum**: Sum of all digits in number
- **Digital Root**: Recursive digit sum until single digit

## Testing Your Implementation

### Validation Testing

Test with various input formats:
```javascript
// Test cases for validateInput
"7450, 7890, 8017"           // Comma separated
"7450; 7890; 8017"           // Semicolon separated  
"7450 7890 8017"             // Space separated
"7450\n7890\n8017"           // Newline separated
"7450,, 7890,, 8017"         // Extra delimiters
"7450, invalid, 8017"        // Mixed valid/invalid
""                           // Empty input
"12345678901234567890"       // Too long
"abc123"                     // Invalid characters
```

### Generation Testing

Test generation with different settings:
```javascript
// Test various prefix combinations
const testPrefixes = { valid: [7450, 7890], invalid: [], longestLength: 4 };
const testKeys = { valid: [], invalid: [], longestLength: 0 };

// Test different settings
const testSettings = [
    { unique: true, runsEnabled: false },
    { unique: false, runsEnabled: true, runsType: 'ascending' },
    { unique: true, runsEnabled: true, runsType: 'mixed', runLengthMin: 3, runLengthMax: 6 }
];
```

### Export Testing

Verify export formats match specifications exactly:
- Check CSV headers and data alignment
- Validate JSON structure and data types
- Ensure TXT format readability

## File Structure After Implementation

```
vi-vanity-num/
├── index.html                           # UI Layer (unchanged)
├── ui-logic.js                         # UI Logic Layer (unchanged)  
├── business-logic.js                   # Your implementation (REPLACE ENTIRELY)
├── internal-api.js                     # Internal API Layer (unchanged)
├── BUSINESS_LOGIC_INTEGRATION.md       # This documentation
└── README.md                           # Project documentation
```

## Implementation Checklist

- [ ] Replace entire `business-logic.js` file
- [ ] Implement `validateInput()` with proper input parsing and validation
- [ ] Implement `generateVanityNumbers()` with actual vanity number algorithms
- [ ] Implement `exportData()` with correct formatting for all three formats
- [ ] Add proper error handling throughout
- [ ] Test with various input combinations
- [ ] Test generation with different settings
- [ ] Verify export formats
- [ ] Test performance with large datasets
- [ ] Ensure algorithms produce meaningful vanity numbers (not random data)

## Important Notes

### What NOT to Modify

- **DO NOT** modify `index.html`, `ui-logic.js`, or `internal-api.js`
- **DO NOT** change the `BusinessLogic` object interface
- **DO NOT** add direct DOM manipulation to business logic
- **DO NOT** add console.log statements to business logic (UI handles logging)

### What TO Implement

- **REPLACE** the entire `business-logic.js` file
- **IMPLEMENT** actual vanity number generation algorithms
- **ENSURE** all return values match the specified interface exactly
- **HANDLE** edge cases and error conditions gracefully
- **OPTIMIZE** for performance and user experience

## Getting Started

1. Study the current placeholder `business-logic.js` to understand the interface
2. Run the application to see how the placeholder works
3. Plan your vanity number algorithms and data structures
4. Implement one method at a time, testing as you go
5. Replace the placeholder file entirely when ready
6. Test thoroughly with the existing UI

The UI and Internal API layers will automatically work with your new business logic implementation as long as you maintain the specified interface.