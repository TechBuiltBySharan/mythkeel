'use strict';

document.querySelector(".console-controls").hidden = false;
document.querySelector(".bench-switch").hidden = false;

const demoButtons = [...document.querySelectorAll('[data-demo]')];
const demoSteps = document.querySelectorAll('.run-steps .status');
const demoMessage = document.getElementById('demo-message');
const demoEvidence = document.getElementById('demo-evidence');

for (const button of demoButtons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const pass = button.dataset.demo === 'pass';
    for (const option of demoButtons) option.setAttribute('aria-pressed', String(option === button));
    demoSteps[2].textContent = pass ? 'PASS' : 'FAIL';
    demoSteps[2].className = pass ? 'status good' : 'status bad';
    demoMessage.textContent = pass ? 'Found “Order confirmed” · All checks passed' : 'Expected “Order confirmed” · Found “Checkout”';
    demoMessage.className = pass ? 'assertion good' : 'assertion bad';
    demoEvidence.lastElementChild.textContent = pass ? 'Per-step timing' : 'Failure screenshot';
  });
}

const medians = { simple: [1.98, 1.66, 2.31, 0.49], complex: [5.80, 4.00, 6.45, 3.21] };
const captions = { simple: 'Simple fixture · 8 trials per combination · lower is faster', complex: 'Complex fixture · 4 trials per combination · lower is faster' };
const suiteButtons = [...document.querySelectorAll('[data-suite]')];
const rows = [...document.querySelectorAll('#benchmark-output .bench-row')];
const benchCaption = document.getElementById('bench-caption');

for (const button of suiteButtons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const fixture = button.dataset.suite;
    const values = medians[fixture];
    const max = Math.max(...values);
    for (const option of suiteButtons) option.setAttribute('aria-pressed', String(option === button));
    benchCaption.textContent = captions[fixture];
    rows.forEach((row, i) => {
      row.querySelector('.time').textContent = values[i].toFixed(2) + ' s';
      row.querySelector('.bar-track i').style.setProperty('--size', 100 * values[i] / max + '%');
    });
  });
}
