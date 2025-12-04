// IIFE to encapsulate the calculator logic
(function() {
    // --- DOM Elements ---
    const currentOperandElement = document.getElementById('current-operand');
    const historyElement = document.getElementById('history');
    const numberButtons = document.querySelectorAll('.number-button');
    const operatorButtons = document.querySelectorAll('.operator-button');
    const equalsButton = document.getElementById('equals');
    const clearAllButton = document.getElementById('clear-all');
    const clearEntryButton = document.getElementById('clear-entry');
    const decimalButton = document.getElementById('decimal');
    const percentButton = document.getElementById('percent');

    // --- Calculator State ---
    let currentOperand = '0'; // The number currently being entered
    let previousOperand = ''; // The number before the operation
    let operation = null;     // The selected operation (+, -, *, /)
    let isResult = false;     // Flag to indicate if the current display is a calculated result

    // --- Helper Functions ---

    /**
     * Updates the display elements with the current state.
     */
    function updateDisplay() {
        // Update the current operand display
        currentOperandElement.textContent = formatNumber(currentOperand);

        // Update the history/previous operand display
        if (operation != null) {
            historyElement.textContent = `${formatNumber(previousOperand)} ${operation}`;
        } else {
            historyElement.textContent = '';
        }
    }

    /**
     * Formats the number for display, handling large numbers and decimals.
     * @param {string} numberString - The number string to format.
     * @returns {string} - The formatted string.
     */
    function formatNumber(numberString) {
        if (numberString === '') return '';
        
        // Max length to prevent overflow, but allow full number on initial input
        const maxDisplayLength = 15;
        let [integerPart, decimalPart] = numberString.split('.');
        
        // Convert integer part to locale string for commas
        let formattedInteger;
        try {
            formattedInteger = parseFloat(integerPart).toLocaleString('en-US', {
                maximumFractionDigits: 0
            });
        } catch (e) {
            // Handle large numbers or invalid input gracefully
            formattedInteger = integerPart;
        }

        // Combine parts
        let formattedNumber = decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
        
        // Simple truncation for display if too long (only for integer part for simplicity)
        if (formattedNumber.length > maxDisplayLength && !isResult) {
            return numberString.slice(0, maxDisplayLength) + '...';
        }

        return formattedNumber;
    }


    /**
     * Resets the entire calculator state.
     */
    function clearAll() {
        currentOperand = '0';
        previousOperand = '';
        operation = null;
        isResult = false;
        removeActiveOperatorStyle();
        updateDisplay();
    }

    /**
     * Clears the current entry without affecting the previous operand or operation.
     */
    function clearEntry() {
        currentOperand = '0';
        isResult = false;
        updateDisplay();
    }

    /**
     * Appends a number to the current operand.
     * @param {string} number - The digit to append.
     */
    function appendNumber(number) {
        if (isResult) {
            currentOperand = number; // Start a new calculation after a result
            isResult = false;
        } else if (currentOperand === '0') {
            currentOperand = number; // Replace initial '0'
        } else {
            currentOperand += number;
        }
        updateDisplay();
    }

    /**
     * Handles the decimal point input.
     */
    function appendDecimal() {
        if (isResult) {
            currentOperand = '0.'; // Start new calculation with '0.'
            isResult = false;
        } else if (!currentOperand.includes('.')) {
            currentOperand += '.';
        }
        updateDisplay();
    }

    /**
     * Sets the active operator and moves the current operand to previous.
     * @param {string} operator - The selected operator (+, -, *, /).
     */
    function chooseOperation(operator) {
        if (currentOperand === '' || currentOperand === 'Error') return;

        // If an operation is already pending and the previous operand exists, calculate the result first
        if (previousOperand !== '') {
            calculate();
        }

        // If we are starting a new operation or chaining one, set the state
        operation = operator;
        previousOperand = currentOperand;
        currentOperand = '0'; // Clear the current operand for the next number
        isResult = false;
        
        // Update the button style
        setActiveOperatorStyle(operator);
        updateDisplay();
    }

    /**
     * Calculates the result based on the pending operation.
     */
    function calculate() {
        const prev = parseFloat(previousOperand);
        const current = parseFloat(currentOperand);

        if (isNaN(prev) || isNaN(current) || operation === null) return;

        let result;
        switch (operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    currentOperand = 'Error';
                    previousOperand = '';
                    operation = null;
                    updateDisplay();
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }

        // Handle precision issues and convert back to string
        currentOperand = result.toString();
        operation = null;
        previousOperand = '';
        isResult = true;
        removeActiveOperatorStyle();
        updateDisplay();
    }

    /**
     * Converts the current operand to a percentage.
     */
    function calculatePercent() {
        const current = parseFloat(currentOperand);
        if (isNaN(current)) return;

        // Calculate percentage (e.g., 50% = 0.5)
        currentOperand = (current / 100).toString();
        isResult = false; // Treat it as an input, not a final result
        updateDisplay();
    }
    
    // --- UI Styling Functions ---
    
    /**
     * Highlights the currently active operator button.
     * @param {string} operator - The active operator.
     */
    function setActiveOperatorStyle(operator) {
        removeActiveOperatorStyle();
        const activeBtn = document.querySelector(`.operator-button[data-operator="${operator}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active-operator');
        }
    }
    
    /**
     * Removes the active style from all operator buttons.
     */
    function removeActiveOperatorStyle() {
        operatorButtons.forEach(button => {
            button.classList.remove('active-operator');
        });
    }

    // --- Event Listeners (Button Clicks) ---

    // Numbers
    numberButtons.forEach(button => {
        button.addEventListener('click', () => {
            appendNumber(button.dataset.number);
        });
    });

    // Operators
    operatorButtons.forEach(button => {
        button.addEventListener('click', () => {
            chooseOperation(button.dataset.operator);
        });
    });

    // Equals
    equalsButton.addEventListener('click', calculate);

    // Decimal
    decimalButton.addEventListener('click', appendDecimal);

    // Clear All (AC)
    clearAllButton.addEventListener('click', clearAll);

    // Clear Entry (C)
    clearEntryButton.addEventListener('click', clearEntry);

    // Percent (%)
    percentButton.addEventListener('click', calculatePercent);

    // --- Event Listener (Keyboard Input) ---
    document.addEventListener('keydown', (e) => {
        const key = e.key;

        // Check for number keys (0-9)
        if (key >= '0' && key <= '9') {
            appendNumber(key);
        } 
        // Check for basic operators (+, -, *, /)
        else if (['+', '-', '*', '/'].includes(key)) {
            chooseOperation(key);
        } 
        // Check for Equals/Enter
        else if (key === 'Enter' || key === '=') {
            e.preventDefault(); // Prevent default Enter action (like form submission)
            calculate();
        } 
        // Check for Decimal
        else if (key === '.') {
            appendDecimal();
        } 
        // Check for Clear (Backspace or Delete) - treating as Clear Entry
        else if (key === 'Backspace' || key === 'Delete') {
            e.preventDefault();
            clearEntry();
        }

        // Optional: Provide visual feedback on key press
        const button = document.querySelector(`[data-key="${key}"]`);
        if (button) {
            button.classList.add('scale-95');
            // The logic is already called by the button.click() in the original code, 
            // but for a clean separation, we should only call the logic here and remove button.click()
            // if we weren't trying to maintain the original behavior including the click effect. 
            // Keeping click() for consistency with the original code's keydown handling.
            button.click(); 
            setTimeout(() => {
                button.classList.remove('scale-95');
            }, 100);
        }
    });
    
    // Initialize display
    updateDisplay();

})();