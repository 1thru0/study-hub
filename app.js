const catalogueUrl = 'database/apps.json';
const searchInput = document.getElementById('searchInput');
const subjectFilter = document.getElementById('subjectFilter');
const appGrid = document.getElementById('appGrid');
const recentGrid = document.getElementById('recentGrid');
const emptyState = document.getElementById('emptyState');
let applications = [];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function cardMarkup(app) {
  const name = escapeHtml(app.name);
  const subject = escapeHtml(app.subject || 'Other');
  const description = escapeHtml(app.description || 'A learning tool in your Study Hub library.');
  const href = escapeHtml(app.path || '#');
  const mark = escapeHtml((app.icon || app.name || 'S').slice(0, 2));
  const added = app.dateAdded ? new Date(app.dateAdded) : null;
  const date = added && !Number.isNaN(added.getTime()) ? added.toLocaleDateString(undefined, {month:'short',day:'numeric',year:'numeric'}) : 'Study app';
  return `<a class="app-card" href="${href}"><div class="card-top"><span class="app-icon" aria-hidden="true">${mark}</span><span class="app-subject">${subject}</span></div><h3>${name}</h3><p>${description}</p><div class="card-bottom"><span>${escapeHtml(date)}</span><span class="launch">Open app&nbsp; →</span></div></a>`;
}

function populateSubjects() {
  const subjects = [...new Set(applications.map(app => app.subject).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  subjectFilter.innerHTML = '<option value="all">All subjects</option>' + subjects.map(subject => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join('');
}

function render() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const subject = subjectFilter.value;
  const filtered = applications.filter(app => {
    const matchesSubject = subject === 'all' || app.subject === subject;
    const searchable = `${app.name || ''} ${app.subject || ''} ${app.category || ''} ${app.description || ''}`.toLocaleLowerCase();
    return matchesSubject && searchable.includes(query);
  });
  const newest = [...filtered].sort((a,b)=>(b.dateAdded || '').localeCompare(a.dateAdded || '')).slice(0,3);
  recentGrid.innerHTML = newest.map(cardMarkup).join('');
  appGrid.innerHTML = filtered.map(cardMarkup).join('');
  document.getElementById('appCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'app' : 'apps'}`;
  document.getElementById('resultSummary').textContent = query || subject !== 'all' ? `Showing ${filtered.length} result${filtered.length === 1 ? '' : 's'}` : 'Browse by subject or search';
  emptyState.hidden = filtered.length > 0;
  if (applications.length === 0) {
    recentGrid.innerHTML = '<p class="quiet-empty">Your newest apps will appear here.</p>';
    emptyState.querySelector('h3').textContent = 'Your library is ready';
    emptyState.querySelector('p').textContent = 'Study apps will show up here when they’re added to the catalogue.';
  } else if (filtered.length === 0) {
    emptyState.hidden = false;
    emptyState.querySelector('h3').textContent = 'No matching apps';
    emptyState.querySelector('p').textContent = 'Try another search or choose a different subject.';
  } else {
    emptyState.querySelector('h3').textContent = 'Your library is ready';
    emptyState.querySelector('p').textContent = 'Study apps will show up here when they’re added to the catalogue.';
  }
}

async function loadCatalogue() {
  try {
    const response = await fetch(catalogueUrl, {cache:'no-store'});
    if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Catalogue must be a JSON array.');
    applications = data.filter(app => app && typeof app.name === 'string' && typeof app.path === 'string');
    populateSubjects();
  } catch (error) {
    applications = [];
    recentGrid.innerHTML = '<p class="quiet-empty">The catalogue could not be loaded. Please refresh the page.</p>';
    console.error('Study Hub catalogue:', error);
  }
  render();
}

searchInput.addEventListener('input', render);
subjectFilter.addEventListener('change', render);
loadCatalogue();
