const grid = document.querySelector('#internship-grid');
const statusArea = document.querySelector('#status-area');
const searchInput = document.querySelector('#search');
const domainFilter = document.querySelector('#domain-filter');
const modeFilter = document.querySelector('#mode-filter');
const resultsCount = document.querySelector('#results-count');
const totalCount = document.querySelector('#total-count');
const detailsDialog = document.querySelector('#details-dialog');
const applyDialog = document.querySelector('#apply-dialog');
const applicationForm = document.querySelector('#application-form');
const submitButton = applicationForm.querySelector('[type="submit"]');
let internships = [];

const descriptions = {
  'Full Stack Development': 'Help build useful web experiences and learn how the front end and back end work together.',
  'UI/UX': 'Explore how thoughtful research and design can make digital products easier to use.',
  'Data Analytics': 'Turn information into clear insights that help people make better decisions.',
  'Cyber Security': 'Learn the basics of keeping systems, information, and users safer.'
};

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function showStatus(title, message, retry = false, type = '') {
  statusArea.className = `status-area ${type}`;
  statusArea.innerHTML = `<div class="status-box"><strong>${escapeHTML(title)}</strong><span>${escapeHTML(message)}</span>${retry ? '<br><button class="retry-btn" id="retry-load" type="button">Try again</button>' : ''}</div>`;
  grid.innerHTML = '';
  if (retry) document.querySelector('#retry-load').addEventListener('click', loadInternships);
}

function populateDomains() {
  const selected = domainFilter.value;
  const domains = [...new Set(internships.map(item => item.domain))].sort();
  domainFilter.innerHTML = '<option value="">All domains</option>' + domains.map(domain =>
    `<option value="${escapeHTML(domain)}">${escapeHTML(domain)}</option>`).join('');
  domainFilter.value = domains.includes(selected) ? selected : '';
}

function renderInternships() {
  const query = searchInput.value.trim().toLowerCase();
  const domain = domainFilter.value;
  const mode = modeFilter.value;
  const filtered = internships.filter(item => {
    const searchable = [item.title, item.domain, item.mode, item.location, ...(item.skills || [])].join(' ').toLowerCase();
    return searchable.includes(query) && (!domain || item.domain === domain) && (!mode || item.mode === mode);
  });
  statusArea.innerHTML = '';
  statusArea.className = 'status-area';
  resultsCount.textContent = `Showing ${filtered.length} of ${internships.length} opportunities`;
  if (!filtered.length) {
    showStatus('No internships found.', 'Try a different keyword or clear one of your filters.');
    return;
  }
  grid.innerHTML = filtered.map(item => `
    <article class="internship-card" aria-labelledby="title-${escapeHTML(item.id)}">
      <div class="card-top"><span class="domain-tag">${escapeHTML(item.domain)}</span><span class="mode-tag">${escapeHTML(item.mode)}</span></div>
      <h3 class="card-title" id="title-${escapeHTML(item.id)}">${escapeHTML(item.title)}</h3>
      <p class="card-location">⌖ &nbsp;${escapeHTML(item.location)}</p>
      <div class="skills" aria-label="Required skills">${(item.skills || []).map(skill => `<span class="skill">${escapeHTML(skill)}</span>`).join('')}</div>
      <div class="card-bottom"><span class="openings">${Number(item.openings)} ${Number(item.openings) === 1 ? 'opening' : 'openings'} · ${item.applicationsOpen ? 'Applications open' : 'Applications closed'}</span>
      <button class="details-btn" type="button" data-details="${escapeHTML(item.id)}">View details <span aria-hidden="true">↗</span></button></div>
    </article>`).join('');
  grid.querySelectorAll('[data-details]').forEach(button => button.addEventListener('click', () => openDetails(button.dataset.details)));
}

async function loadInternships() {
  grid.setAttribute('aria-busy', 'true');
  grid.innerHTML = '';
  statusArea.innerHTML = '';
  statusArea.className = 'status-area';
  resultsCount.textContent = 'Loading opportunities…';
  try {
    const response = await fetch('/api/internships?page=1&limit=100', { headers: { Accept: 'application/json' } });
    const payload = await response.json();
    if (!response.ok || payload.status !== 'success' || !Array.isArray(payload.data)) {
      throw new Error(payload.error?.message || 'The internship list could not be loaded.');
    }
    internships = payload.data;
    totalCount.textContent = String(internships.length).padStart(2, '0');
    populateDomains();
    renderInternships();
  } catch (error) {
    resultsCount.textContent = 'Unable to load opportunities';
    showStatus('We couldn’t load the listings.', `${error.message} Check the server connection and try again.`, true, 'error');
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}

function openDetails(id) {
  const item = internships.find(record => record.id === id);
  if (!item) return;
  document.querySelector('#dialog-content').innerHTML = `
    <h2 id="dialog-title">${escapeHTML(item.title)}<span>.</span></h2>
    <div class="detail-meta"><span class="domain-tag">${escapeHTML(item.domain)}</span><span class="skill">${escapeHTML(item.mode)}</span><span class="skill">${escapeHTML(item.location)}</span></div>
    <p class="detail-description">${escapeHTML(descriptions[item.domain] || 'Explore this opportunity and build your skills.')}</p>
    <p><strong>What you’ll bring</strong></p>
    <ul class="detail-list">${(item.skills || []).map(skill => `<li>${escapeHTML(skill)}</li>`).join('')}</ul>
    <p class="detail-description">${Number(item.openings)} ${Number(item.openings) === 1 ? 'position is' : 'positions are'} listed for this opportunity.</p>
    ${item.applicationsOpen ? '<button class="primary-button" id="open-application" type="button">Apply for this role <span aria-hidden="true">↗</span></button>' : '<p><strong>Applications are currently closed.</strong></p>'}`;
  document.querySelector('#open-application')?.addEventListener('click', () => {
    detailsDialog.close();
    openApplication(item);
  });
  detailsDialog.showModal();
}

function openApplication(item) {
  const form = applicationForm;
  form.reset();
  document.querySelector('#application-id').value = item.id;
  document.querySelector('#apply-role').textContent = `You’re applying for ${item.title}.`;
  const message = document.querySelector('#form-message');
  message.textContent = '';
  message.className = 'form-message';
  ['name', 'email', 'portfolio'].forEach(key => {
    const input = document.querySelector(`#${key === 'name' ? 'applicant-name' : key === 'email' ? 'applicant-email' : 'portfolio-url'}`);
    input.removeAttribute('aria-invalid');
    const errorElement = document.querySelector(`#${key}-error`);
if (errorElement) {
    errorElement.textContent = '';
}
  });
  submitButton.disabled = false;
  submitButton.textContent = 'Send application';
  applyDialog.showModal();
  document.querySelector('#applicant-name').focus();
}

function clearFieldErrors() {
  const fields = [
    ['applicant-name', 'name-error'],
    ['applicant-email', 'email-error'],
    ['portfolio-url', 'portfolio-error']
  ];
  fields.forEach(([inputId, errorId]) => {
    document.getElementById(inputId).removeAttribute('aria-invalid');
    const errorElement = document.getElementById(errorId);
    if (errorElement) {
      errorElement.textContent = '';
    }
  });
}

function setFieldError(field, message) {
  const map = {
    applicantName: ['applicant-name', 'name-error'],
    applicantEmail: ['applicant-email', 'email-error'],
    portfolioUrl: ['portfolio-url', 'portfolio-error']
  };
  const pair = map[field];
  if (!pair) return;
  document.getElementById(pair[0]).setAttribute('aria-invalid', 'true');
  document.getElementById(pair[1]).textContent = message;
}

function validateApplication(values) {
  const errors = {};
  if (values.applicantName.trim().length < 2 || values.applicantName.trim().length > 80) {
    errors.applicantName = 'Enter a name between 2 and 80 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.applicantEmail.trim())) {
    errors.applicantEmail = 'Enter a valid email address.';
  }
  if (values.portfolioUrl) {
    try {
      const url = new URL(values.portfolioUrl);
      if (url.protocol !== 'https:') errors.portfolioUrl = 'Portfolio URL must start with https://.';
    } catch {
      errors.portfolioUrl = 'Enter a valid portfolio URL.';
    }
  }
  return errors;
}

applicationForm.addEventListener('submit', async event => {
  event.preventDefault();
  clearFieldErrors();
  const message = document.querySelector('#form-message');
  message.textContent = '';
  message.className = 'form-message';
  const values = {
    applicantName: document.querySelector('#applicant-name').value,
    applicantEmail: document.querySelector('#applicant-email').value,
    portfolioUrl: document.querySelector('#portfolio-url').value.trim()
  };
  const errors = validateApplication(values);
  if (Object.keys(errors).length) {
    Object.entries(errors).forEach(([field, text]) => setFieldError(field, text));
    message.textContent = 'Please correct the highlighted fields.';
    message.className = 'form-message error';
    document.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }
  const id = document.querySelector('#application-id').value;
  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';
  try {
    const response = await fetch(`/api/internships/${encodeURIComponent(id)}/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(values)
    });
    const payload = await response.json();
    if (!response.ok || payload.status !== 'success') {
      (payload.error?.details || []).forEach(detail => setFieldError(detail.field, detail.message));
      throw new Error(payload.error?.message || 'Your application could not be submitted.');
    }
    message.textContent = 'Application submitted successfully. Thank you!';
    message.className = 'form-message success';
    submitButton.textContent = 'Submitted';
    window.setTimeout(() => {
      if (applyDialog.open) applyDialog.close();
      loadInternships();
    }, 1200);
  } catch (error) {
    message.textContent = `${error.message} Please check your details and try again.`;
    message.className = 'form-message error';
  } finally {
    if (applyDialog.open && submitButton.textContent !== 'Submitted') {
      submitButton.disabled = false;
      submitButton.textContent = 'Send application';
    }
  }
});

document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
[detailsDialog, applyDialog].forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
}));
searchInput.addEventListener('input', renderInternships);
domainFilter.addEventListener('change', renderInternships);
modeFilter.addEventListener('change', renderInternships);
document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  domainFilter.value = '';
  modeFilter.value = '';
  renderInternships();
  searchInput.focus();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !detailsDialog.open && !applyDialog.open) {
    event.preventDefault();
    searchInput.focus();
  }
});

loadInternships();
