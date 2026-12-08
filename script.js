const formulaEl = document.getElementById("formula");
const displayEl = document.getElementById("display");

let expression = "";
let currentDisplay = "0";
let evaluated = false;

function updateScreen() {
  displayEl.textContent = currentDisplay;
  formulaEl.textContent = expression;
}

function isOperator(ch) {
  return ch === "+" || ch === "-" || ch === "*" || ch === "/";
}

function handleClear() {
  expression = "";
  currentDisplay = "0";
  evaluated = false;
  updateScreen();
}

function handleNumber(digit) {
  if (evaluated) {
    expression = digit;
    currentDisplay = digit;
    evaluated = false;
    updateScreen();
    return;
  }

  if (isOperator(currentDisplay)) {
    currentDisplay = digit;
    expression += digit;
    updateScreen();
    return;
  }

  if (currentDisplay === "0") {
    if (digit === "0") {
      if (expression === "") {
        expression = "0";
        updateScreen();
      }
      return;
    }
    if (expression === "" || expression === "0") {
      expression = digit;
    } else {
      expression = expression.slice(0, -1) + digit;
    }
    currentDisplay = digit;
    updateScreen();
    return;
  }

  currentDisplay += digit;
  expression += digit;
  updateScreen();
}

function handleDecimal() {
  if (evaluated) {
    expression = "0.";
    currentDisplay = "0.";
    evaluated = false;
    updateScreen();
    return;
  }

  if (currentDisplay.includes(".")) {
    return;
  }

  if (expression === "" || isOperator(currentDisplay)) {
    expression += "0.";
    currentDisplay = "0.";
  } else {
    expression += ".";
    currentDisplay += ".";
  }
  updateScreen();
}

function handleOperator(op) {
  if (evaluated) {
    expression = currentDisplay + op;
    currentDisplay = op;
    evaluated = false;
    updateScreen();
    return;
  }

  if (expression === "") {
    if (op === "-") {
      expression = "-";
      currentDisplay = "-";
      updateScreen();
    }
    return;
  }

  if (/[+\-*/]-$/.test(expression)) {
    if (op !== "-") {
      expression = expression.slice(0, -2) + op;
      currentDisplay = op;
      updateScreen();
    }
    return;
  }

  if (isOperator(expression.slice(-1))) {
    if (op === "-") {
      expression += "-";
    } else {
      expression = expression.slice(0, -1) + op;
    }
    currentDisplay = op;
    updateScreen();
    return;
  }

  expression += op;
  currentDisplay = op;
  updateScreen();
}

function evaluateExpression(expr) {
  let pos = 0;

  function skipSpaces() {
    while (pos < expr.length && expr[pos] === " ") pos++;
  }

  function parseExpression() {
    let value = parseTerm();
    while (pos < expr.length) {
      skipSpaces();
      const ch = expr[pos];
      if (ch === "+" || ch === "-") {
        pos++;
        const rhs = parseTerm();
        value = ch === "+" ? value + rhs : value - rhs;
      } else {
        break;
      }
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (pos < expr.length) {
      skipSpaces();
      const ch = expr[pos];
      if (ch === "*" || ch === "/") {
        pos++;
        const rhs = parseFactor();
        value = ch === "*" ? value * rhs : value / rhs;
      } else {
        break;
      }
    }
    return value;
  }

  function parseFactor() {
    skipSpaces();
    if (expr[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (expr[pos] === "+") {
      pos++;
      return parseFactor();
    }
    const start = pos;
    while (pos < expr.length && /[0-9.]/.test(expr[pos])) {
      pos++;
    }
    return parseFloat(expr.slice(start, pos));
  }

  const raw = parseExpression();
  return Math.round(raw * 1e12) / 1e12;
}

function handleEquals() {
  if (!expression) return;
  const cleaned = expression.replace(/[+\-*/]+$/, "");
  if (!cleaned) return;

  const result = evaluateExpression(cleaned);
  const resultStr = Number.isFinite(result) ? String(result) : "Error";
  formulaEl.textContent = `${cleaned}=${resultStr}`;
  currentDisplay = resultStr;
  expression = resultStr;
  evaluated = true;
  displayEl.textContent = currentDisplay;
}

document.getElementById("clear").addEventListener("click", handleClear);
document.getElementById("decimal").addEventListener("click", handleDecimal);
document.getElementById("equals").addEventListener("click", handleEquals);

document.querySelectorAll(".btn-num[data-num]").forEach((btn) => {
  btn.addEventListener("click", () => handleNumber(btn.dataset.num));
});

document.querySelectorAll(".btn-op[data-op]").forEach((btn) => {
  btn.addEventListener("click", () => handleOperator(btn.dataset.op));
});

updateScreen();
