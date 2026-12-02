/**
 * Low-code page: renders the form schema and shows the engine result.
 * The page contains no availability logic - it only binds controls to the spec.
 */

import { loadSpec, runCheck } from './engine.js';

const form = document.getElementById('check-form');
const resultBox = document.getElementById('result');
const title = document.getElementById('title');

function field(control) {
  const wrapper = document.createElement('label');
  wrapper.textContent = control.label;
  wrapper.htmlFor = `field-${control.id}`;

  let input;
  if (control.type === 'select') {
    input = document.createElement('select');
    for (const option of control.options) {
      const node = document.createElement('option');
      node.value = option.value;
      node.textContent = option.label;
      input.append(node);
    }
  } else {
    input = document.createElement('input');
    input.type = control.type;
    if (control.min !== undefined) input.min = String(control.min);
    if (control.max !== undefined) input.max = String(control.max);
  }
  input.id = `field-${control.id}`;
  input.name = control.id;
  input.value = String(control.default ?? '');

  const block = document.createElement('div');
  block.append(wrapper, input);
  return block;
}

function renderResult(result) {
  resultBox.hidden = false;
  resultBox.className = `result ${result.available ? 'ok' : 'bad'}`;
  resultBox.replaceChildren();

  const heading = document.createElement('h2');
  heading.textContent = result.ok
    ? result.available
      ? 'Available'
      : 'Unavailable'
    : 'Invalid input';
  const message = document.createElement('p');
  message.textContent = result.message;

  resultBox.append(heading, message);

  if (result.ok) {
    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = `Reason code: ${result.reasonCode} · rule ${result.rule}`;
    resultBox.append(meta);
  }
}

async function start() {
  const spec = await loadSpec();
  title.textContent = spec.room.name;
  document.getElementById('subtitle').textContent =
    `Room availability - low-code (spec-driven) build · ${spec.room.blocked ? 'blocked' : 'open'}`;

  for (const control of spec.form.fields) {
    form.append(field(control));
  }

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.textContent = spec.form.submitLabel;
  form.append(submit);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const input = {
      startTime: String(data.get('startTime') ?? ''),
      duration: Number(data.get('duration')),
      roomStatus: String(data.get('roomStatus') ?? 'open'),
    };
    renderResult(runCheck(spec, input));
  });
}

start().catch((error) => {
  resultBox.hidden = false;
  resultBox.className = 'result bad';
  resultBox.textContent = `Could not load the spec: ${error.message}`;
});
