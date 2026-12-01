const display = document.querySelector("#display");
const previousDisplay = document.querySelector("#previous");
const buttons = document.querySelector(".buttons");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForInput = false;

function updateDisplay() {
    display.textContent = currentInput;
}

function enterDigit(digit) {
    if (waitingForInput || currentInput === "0") {
        currentInput = digit;
        waitingForInput = false;
    } else {
        currentInput += digit;
    }

    updateDisplay();
}

function enterDecimal() {
    if (waitingForInput) {
        currentInput = "0";
        waitingForInput = false;
    }

    if (!currentInput.includes(".")) {
        currentInput += ".";
        updateDisplay();
    }
}

function calculate(first, second, operator) {
    if (operator === "+") return first + second;
    if (operator === "-") return first - second;
    if (operator === "*") return first * second;
    if (operator === "/") return second === 0 ? null : first / second;
    return second;
}

function chooseOperator(operator) {
    const value = Number(currentInput);

    if (pendingOperator && !waitingForInput) {
        const result = calculate(storedValue, value, pendingOperator);
        if (result === null) {
            showError();
            return;
        }
        currentInput = String(Number(result.toPrecision(10)));
        updateDisplay();
    } else {
        storedValue = value;
    }

    pendingOperator = operator;
    waitingForInput = true;
    previousDisplay.textContent = `${currentInput} ${operator}`;
}

function showError() {
    currentInput = "0";
    storedValue = null;
    pendingOperator = null;
    waitingForInput = true;
    previousDisplay.textContent = "Cannot divide by zero";
    display.textContent = "Error";
}

function showResult() {
    if (!pendingOperator || waitingForInput) return;

    const secondValue = Number(currentInput);
    const result = calculate(storedValue, secondValue, pendingOperator);

    if (result === null) {
        showError();
        return;
    }

    previousDisplay.textContent = `${storedValue} ${pendingOperator} ${secondValue} =`;
    currentInput = String(Number(result.toPrecision(10)));
    storedValue = null;
    pendingOperator = null;
    waitingForInput = true;
    updateDisplay();
}

function handleAction(action) {
    if (action === "clear") {
        currentInput = "0";
        storedValue = null;
        pendingOperator = null;
        waitingForInput = false;
        previousDisplay.textContent = "";
        updateDisplay();
    } else if (action === "delete") {
        if (!waitingForInput) {
            currentInput = currentInput.length > 1
                ? currentInput.slice(0, -1)
                : "0";
            updateDisplay();
        }
    } else if (action === "decimal") {
        enterDecimal();
    } else if (action === "percent") {
        currentInput = String(Number(currentInput) / 100);
        waitingForInput = false;
        updateDisplay();
    } else if (action === "equals") {
        showResult();
    }
}

buttons.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.digit !== undefined) {
        enterDigit(button.dataset.digit);
    } else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    } else {
        handleAction(button.dataset.action);
    }
});

document.addEventListener("keydown", (event) => {
    if (/^\d$/.test(event.key)) {
        enterDigit(event.key);
    } else if (event.key === ".") {
        enterDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        showResult();
    } else if (event.key === "Backspace") {
        handleAction("delete");
    } else if (event.key === "Escape") {
        handleAction("clear");
    }
});
