'use strict';
(() => {
  const form = document.getElementById('project-help-form');
  if (!form) return;
  const preference = document.getElementById('project-preference');
  const contact = document.getElementById('project-contact');
  const submit = document.getElementById('project-submit');
  const status = document.getElementById('project-form-status');
  const show = (message, error = false) => {
    status.textContent = message;
    status.dataset.error = String(error);
  };
  const syncContactField = () => {
    contact.type = preference.value === 'Email' ? 'email' : preference.value === 'Phone' ? 'tel' : 'text';
    contact.placeholder = preference.value === 'Email' ? 'name@example.com' : preference.value === 'Phone' ? 'Best callback number' : preference.value === 'LinkedIn' ? 'Profile link or username' : 'Enter the matching contact detail';
  };
  // The estimator carries an optional, temporary project summary, not an order.
  const params = new URLSearchParams(location.search);
  if (params.get('from') === 'print-estimator') {
    try {
      const key = 'forge-quote-report-v1';
      const raw = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      const v = JSON.parse(raw || 'null');
      const topic = params.get('topic');
      if (v && typeof v.report === 'string' && v.report.length <= 5000 &&
          Number.isFinite(v.created) && Date.now() >= v.created && Date.now() - v.created < 1800000 &&
          ['1', '2'].includes(topic) && v.topic === topic) {
        document.getElementById('project-topic').selectedIndex = Number(topic);
        document.getElementById('project-message').value = v.report;
        show('Your project summary is included below. Review it and add your contact details before sending.');
      }
    } catch { /* Contact form remains usable if storage is unavailable. */ }
  }
  preference.addEventListener('change', syncContactField);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const data = new FormData(form);
    for (const key of ['name', 'contact_detail', 'message']) data.set(key, String(data.get(key) || '').trim());
    if (!data.get('name') || !data.get('contact_detail') || data.get('message').length < 15) {
      show('Enter your name, contact details, and at least 15 characters about the project.', true);
      return;
    }
    if (preference.value === 'Email') data.set('email', data.get('contact_detail'));
    data.set('_subject', 'Website project inquiry for Lukas Rudolph');
    data.set('source_page', location.origin + location.pathname);
    submit.disabled = true;
    show('Sending your inquiry…');
    try {
      const response = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Inquiry not accepted');
      form.reset();
      syncContactField();
      show('The form service accepted your inquiry. Lukas can reply using the contact details you provided.');
    } catch {
      show('I couldn’t confirm your message was sent. Your entries are still here. Try again or message Lukas on LinkedIn.', true);
    } finally {
      submit.disabled = false;
    }
  });
})();