const expressionElement = document.querySelector('#expression');
const resultElement = document.querySelector('#result');
const keys = document.querySelector('.keys');

const operators = new Set(['+', '-', '*', '/', '%']);
let expression = '';
let justCalculated = false;

function formatExpression(value) {
  return value.replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−');
}

function updateDisplay(result = expression || '0') {
  expressionElement.textContent = formatExpression(expression);
  resultElement.textContent = formatExpression(String(result));
}

function appendValue(value) {
  if (justCalculated && !operators.has(value)) {
    expression = '';
  }

  justCalculated = false;
  const lastCharacter = expression.at(-1);

  if (value === '.' && expression.split(/[+\-*/%]/).at(-1).includes('.')) {
    return;
  }

  if (operators.has(value) && operators.has(lastCharacter)) {
    expression = expression.slice(0, -1) + value;
  } else {
    expression += value;
  }

  updateDisplay();
}

function clearCalculator() {
  expression = '';
  justCalculated = false;
  updateDisplay();
}

function deleteLastCharacter() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

function calculate() {
  if (!expression || operators.has(expression.at(-1))) {
    return;
  }

  try {
    const total = Function(`"use strict"; return (${expression})`)();

    if (!Number.isFinite(total)) {
      throw new Error('Invalid calculation');
    }

    const rounded = Number.parseFloat(total.toFixed(10));
    expression = String(rounded);
    justCalculated = true;
    updateDisplay(rounded);
  } catch {
    expression = '';
    justCalculated = false;
    updateDisplay('Error');
  }
}

function handleAction(action) {
  if (action === 'clear') clearCalculator();
  if (action === 'delete') deleteLastCharacter();
  if (action === 'calculate') calculate();
}

keys.addEventListener('click', (event) => {
  const button = event.target.closest('button');

  if (!button) return;

  if (button.dataset.action) {
    handleAction(button.dataset.action);
    return;
  }

  appendValue(button.dataset.value);
});

document.addEventListener('keydown', (event) => {
  const key = event.key;

  if (/^[0-9.]$/.test(key) || operators.has(key)) {
    event.preventDefault();
    appendValue(key);
  }

  if (key === 'Enter' || key === '=') {
    event.preventDefault();
    calculate();
  }

  if (key === 'Backspace') {
    event.preventDefault();
    deleteLastCharacter();
  }

  if (key === 'Escape') {
    event.preventDefault();
    clearCalculator();
  }
});

updateDisplay();
