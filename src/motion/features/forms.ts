// @ts-nocheck: carried over from the earlier demo's site.js as it was; only the wiring to the app is new.
/* The contact form is a demo: it checks the fields and says thanks. Nothing is sent or stored. */
import { $ } from '../core';

export function initForms() {
  const df = $('[data-demo-form]');
  if (df) df.addEventListener('submit', (e) => { e.preventDefault(); const ok = df.checkValidity(); $('[data-form-msg]', df).textContent = ok ? 'Thanks for contacting Mutual of Omaha’s Wild Kingdom!' : 'Please complete all required fields.'; if (ok) df.reset(); });
}
