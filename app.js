// app.js
const express = require('express');
const path = require('path');

const app = express();

// parse form bodies
app.use(express.urlencoded({ extended: false }));
// serve static UI (form + CSS)
app.use(express.static(path.join(__dirname, 'public')));

// GET / -> serves public/index.html automatically

// POST /calculate -> handle form submit
app.post('/calculate', (req, res) => {
  const aRaw = req.body.a;
  const bRaw = req.body.b;
  const op = req.body.op;

  // Basic validation: must parse to finite numbers
  const a = parseFloat(aRaw);
  const b = parseFloat(bRaw);

  const errors = [];

  if (Number.isNaN(a) || !Number.isFinite(a)) errors.push('First value is not a valid number.');
  if (Number.isNaN(b) || !Number.isFinite(b)) errors.push('Second value is not a valid number.');

  if (!['add','sub','mul','div'].includes(op)) errors.push('Invalid operation.');

  if (errors.length > 0) {
    // show friendly error HTML
    return res.status(400).send(`
      <html><head><meta charset="utf-8"><title>Calculation Error</title>
      <link rel="stylesheet" href="/styles.css"></head>
      <body class="page">
        <main class="card">
          <h1>Input error</h1>
          <ul>${errors.map(e => `<li>${e}</li>`).join('')}</ul>
          <a class="btn" href="/">Go back</a>
        </main>
      </body></html>
    `);
  }

  // handle division by zero
  if (op === 'div' && b === 0) {
    return res.status(400).send(`
      <html><head><meta charset="utf-8"><title>Division Error</title>
      <link rel="stylesheet" href="/styles.css"></head>
      <body class="page">
        <main class="card">
          <h1>Oops — division by zero</h1>
          <p>We can't divide by zero. Try another number.</p>
          <a class="btn" href="/">Try again</a>
        </main>
      </body></html>
    `);
  }

  // compute
  let result;
  let opLabel;
  switch (op) {
    case 'add':
      result = a + b;
      opLabel = 'Addition';
      break;
    case 'sub':
      result = a - b;
      opLabel = 'Subtraction';
      break;
    case 'mul':
      result = a * b;
      opLabel = 'Multiplication';
      break;
    case 'div':
      result = a / b;
      opLabel = 'Division';
      break;
  }

  // limit display precision reasonably
  const pretty = Number.isFinite(result) ? (Math.round(result * 100000) / 100000) : result;

  // send result page
  res.send(`
    <html><head><meta charset="utf-8"><title>Result</title>
    <link rel="stylesheet" href="/styles.css"></head>
    <body class="page">
      <main class="card">
        <h1>${opLabel} Result</h1>
        <p class="summary">${a} ${opSymbol(op)} ${b} =</p>
        <p class="result">${pretty}</p>
        <a class="btn" href="/">Back</a>
        <a class="btn ghost" href="/?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}">Try another operation</a>
      </main>
    </body></html>
  `);
});

// small helper for symbol
function opSymbol(op) {
  switch (op) {
    case 'add': return '+';
    case 'sub': return '−';
    case 'mul': return '×';
    case 'div': return '÷';
    default: return '?';
  }
}

module.exports = app;