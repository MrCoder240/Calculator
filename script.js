/**
 * Advanced Calculator Class
 * Handles all calculator operations and UI interactions
 */
class Calculator {
    constructor() {
        // Initialize DOM elements
        this.display = document.getElementById('display');
        this.history = document.getElementById('history');
        this.scientificPanel = document.getElementById('scientificPanel');
        this.toggleScientificBtn = document.getElementById('toggleScientific');
        
        // Calculator state variables
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.waitingForNewInput = false;
        
        // Initialize the calculator
        this.initializeEventListeners();
    }

    /**
     * Set up all event listeners for buttons and keyboard
     */
    initializeEventListeners() {
        // Number buttons event listeners
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', () => {
                this.inputNumber(button.getAttribute('data-number'));
            });
        });

        // Operation buttons event listeners
        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.getAttribute('data-action');
                this.handleAction(action);
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (event) => {
            this.handleKeyboardInput(event);
        });

        // Toggle scientific panel
        this.toggleScientificBtn.addEventListener('click', () => {
            this.toggleScientificPanel();
        });
    }

    /**
     * Handle number input from buttons or keyboard
     * @param {string} number - The number to input
     */
    inputNumber(number) {
        if (this.waitingForNewInput) {
            this.currentInput = number;
            this.waitingForNewInput = false;
        } else {
            this.currentInput = this.currentInput === '0' ? number : this.currentInput + number;
        }
        this.updateDisplay();
    }

    /**
     * Handle all calculator actions (operations, functions, etc.)
     * @param {string} action - The action to perform
     */
    handleAction(action) {
        // Basic operations
        switch (action) {
            case 'clear':
                this.clear();
                break;
            case 'backspace':
                this.backspace();
                break;
            case 'decimal':
                this.inputDecimal();
                break;
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                this.setOperation(action);
                break;
            case 'calculate':
                this.calculate();
                break;
            case 'percentage':
                this.percentage();
                break;
            
            // Scientific functions
            case 'sin':
                this.scientificFunction('sin');
                break;
            case 'cos':
                this.scientificFunction('cos');
                break;
            case 'tan':
                this.scientificFunction('tan');
                break;
            case 'log':
                this.scientificFunction('log');
                break;
            case 'ln':
                this.scientificFunction('ln');
                break;
            case 'power':
                this.setOperation('power');
                break;
            case 'square':
                this.scientificFunction('square');
                break;
            case 'sqrt':
                this.scientificFunction('sqrt');
                break;
            case 'factorial':
                this.scientificFunction('factorial');
                break;
            case 'pi':
                this.inputConstant(Math.PI);
                break;
            case 'e':
                this.inputConstant(Math.E);
                break;
            case 'abs':
                this.scientificFunction('abs');
                break;
            case 'exp':
                this.scientificFunction('exp');
                break;
            case 'mod':
                this.setOperation('mod');
                break;
            case 'rand':
                this.inputConstant(Math.random());
                break;
        }
    }

    /**
     * Clear the calculator (reset to initial state)
     */
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operation = null;
        this.waitingForNewInput = false;
        this.updateDisplay();
        this.updateHistory('');
    }

    /**
     * Remove the last character from current input (backspace functionality)
     */
    backspace() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    }

    /**
     * Add decimal point to current input
     */
    inputDecimal() {
        if (this.waitingForNewInput) {
            this.currentInput = '0.';
            this.waitingForNewInput = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
        this.updateDisplay();
    }

    /**
     * Set the operation for calculation
     * @param {string} newOperation - The operation to set
     */
    setOperation(newOperation) {
        // Calculate previous operation if exists
        if (this.operation && !this.waitingForNewInput) {
            this.calculate();
        }
        
        this.operation = newOperation;
        this.previousInput = this.currentInput;
        this.waitingForNewInput = true;
        
        // Update history display with operation symbol
        let operatorSymbol = '';
        switch (newOperation) {
            case 'add': operatorSymbol = '+'; break;
            case 'subtract': operatorSymbol = '−'; break;
            case 'multiply': operatorSymbol = '×'; break;
            case 'divide': operatorSymbol = '÷'; break;
            case 'power': operatorSymbol = '^'; break;
            case 'mod': operatorSymbol = 'mod'; break;
        }
        
        this.updateHistory(`${this.previousInput} ${operatorSymbol}`);
    }

    /**
     * Perform the calculation based on current operation
     */
    calculate() {
        if (this.operation === null || this.waitingForNewInput) {
            return;
        }

        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        let result;

        // Perform the appropriate calculation
        switch (this.operation) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                result = current !== 0 ? prev / current : 'Error';
                break;
            case 'power':
                result = Math.pow(prev, current);
                break;
            case 'mod':
                result = current !== 0 ? prev % current : 'Error';
                break;
            default:
                return;
        }

        // Handle errors
        if (result === 'Error') {
            this.currentInput = result;
        } else {
            // Format result to avoid floating point precision issues
            result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
            this.currentInput = result.toString();
        }
        
        this.operation = null;
        this.previousInput = '';
        this.waitingForNewInput = true;
        
        this.updateDisplay();
        this.updateHistory('');
    }

    /**
     * Convert current input to percentage
     */
    percentage() {
        const value = parseFloat(this.currentInput);
        this.currentInput = (value / 100).toString();
        this.updateDisplay();
    }

    /**
     * Perform scientific functions
     * @param {string} func - The scientific function to perform
     */
    scientificFunction(func) {
        const value = parseFloat(this.currentInput);
        let result;

        switch (func) {
            case 'sin':
                result = Math.sin(value * Math.PI / 180); // Convert to radians if needed
                break;
            case 'cos':
                result = Math.cos(value * Math.PI / 180);
                break;
            case 'tan':
                result = Math.tan(value * Math.PI / 180);
                break;
            case 'log':
                result = value > 0 ? Math.log10(value) : 'Error';
                break;
            case 'ln':
                result = value > 0 ? Math.log(value) : 'Error';
                break;
            case 'square':
                result = Math.pow(value, 2);
                break;
            case 'sqrt':
                result = value >= 0 ? Math.sqrt(value) : 'Error';
                break;
            case 'factorial':
                result = this.factorial(value);
                break;
            case 'abs':
                result = Math.abs(value);
                break;
            case 'exp':
                result = Math.exp(value);
                break;
        }

        if (result !== undefined) {
            if (result === 'Error') {
                this.currentInput = result;
            } else {
                // Format result to avoid floating point precision issues
                result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
                this.currentInput = result.toString();
            }
            this.waitingForNewInput = true;
            this.updateDisplay();
        }
    }

    /**
     * Calculate factorial of a number
     * @param {number} n - The number to calculate factorial for
     * @returns {number} - The factorial result
     */
    factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        if (n > 100) return Infinity; // Prevent extremely large numbers
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    /**
     * Input mathematical constants
     * @param {number} constant - The constant value to input
     */
    inputConstant(constant) {
        this.currentInput = constant.toString();
        this.waitingForNewInput = true;
        this.updateDisplay();
    }

    /**
     * Toggle scientific functions panel visibility
     */
    toggleScientificPanel() {
        this.scientificPanel.classList.toggle('hidden');
        this.toggleScientificBtn.textContent = 
            this.scientificPanel.classList.contains('hidden') 
            ? 'Show Scientific Functions' 
            : 'Hide Scientific Functions';
    }

    /**
     * Update the main display with current input
     */
    updateDisplay() {
        this.display.textContent = this.currentInput;
    }

    /**
     * Update the history display
     * @param {string} text - The text to display in history
     */
    updateHistory(text) {
        this.history.textContent = text;
    }

    /**
     * Handle keyboard input for calculator
     * @param {KeyboardEvent} event - The keyboard event
     */
    handleKeyboardInput(event) {
        // Prevent default behavior for calculator keys
        if (['+', '-', '*', '/', 'Enter', '=', 'Escape', 'Backspace', '%'].includes(event.key)) {
            event.preventDefault();
        }

        if (event.key >= '0' && event.key <= '9') {
            this.inputNumber(event.key);
        } else if (event.key === '.') {
            this.inputDecimal();
        } else if (event.key === '+') {
            this.setOperation('add');
        } else if (event.key === '-') {
            this.setOperation('subtract');
        } else if (event.key === '*') {
            this.setOperation('multiply');
        } else if (event.key === '/') {
            this.setOperation('divide');
        } else if (event.key === 'Enter' || event.key === '=') {
            this.calculate();
        } else if (event.key === 'Escape') {
            this.clear();
        } else if (event.key === 'Backspace') {
            this.backspace();
        } else if (event.key === '%') {
            this.percentage();
        }
    }
}

// Initialize the calculator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});