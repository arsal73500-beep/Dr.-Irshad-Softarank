/**
 * SymptomWise — Symptom Information Checker
 * Pure client-side application logic.
 * Offline processing of symptom associations from reputable public-health references.
 */

// Application State
const appState = {
  data: null, // Loaded from medical_knowledge.json
  selectedSymptoms: new Set(),
  activeCategory: 'all',
  searchQuery: '',
  duration: 'unspecified',
  severity: 'unspecified',
  selectedEmergencySigns: new Set(),
  currentView: 'view-symptoms', // 'view-symptoms' | 'view-emergency' | 'view-results' | 'view-references'
  previousView: 'view-symptoms'
};

document.addEventListener('DOMContentLoaded', async () => {
  await loadMedicalData();
  initViewRouting();
  initCategoryFilters();
  initSearch();
  initContextInputs();
  initEmergencyChecker();
  initResultsHandlers();
  initExternalLinks();
});

/**
 * Loads the local packaged medical knowledge base
 */
async function loadMedicalData() {
  try {
    const res = await fetch('data/medical_knowledge.json');
    appState.data = await res.json();
    renderSymptomCheckboxes();
    renderEmergencyChecklist();
    renderReferences();
  } catch (err) {
    console.error('Failed to load local medical knowledge database:', err);
  }
}

/**
 * Manages view transitions and navigation state
 */
function switchView(viewId) {
  appState.previousView = appState.currentView;
  appState.currentView = viewId;

  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.remove('active');
  });

  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
  }

  // Update top progress indicators
  const navSelect = document.getElementById('step-nav-select');
  const navResults = document.getElementById('step-nav-results');

  if (viewId === 'view-symptoms' || viewId === 'view-emergency') {
    navSelect.classList.add('active');
    navResults.classList.remove('active');
  } else if (viewId === 'view-results') {
    navSelect.classList.remove('active');
    navResults.classList.add('active');
  }
}

function initViewRouting() {
  // Emergency strip triggers
  const triggerEmergency = document.getElementById('btn-trigger-emergency-view');
  if (triggerEmergency) {
    triggerEmergency.addEventListener('click', () => switchView('view-emergency'));
    triggerEmergency.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchView('view-emergency');
      }
    });
  }

  // Back from emergency
  const btnBackEmergency = document.getElementById('btn-back-from-emergency');
  if (btnBackEmergency) {
    btnBackEmergency.addEventListener('click', () => switchView('view-symptoms'));
  }

  // Back to selector from results
  const btnBackToSelector = document.getElementById('btn-back-to-selector');
  if (btnBackToSelector) {
    btnBackToSelector.addEventListener('click', () => switchView('view-symptoms'));
  }

  // References view triggers
  const btnViewRefs = document.getElementById('btn-view-references');
  if (btnViewRefs) {
    btnViewRefs.addEventListener('click', () => switchView('view-references'));
  }

  const footerRefs = document.getElementById('footer-btn-references');
  if (footerRefs) {
    footerRefs.addEventListener('click', () => switchView('view-references'));
  }

  const footerEmergency = document.getElementById('footer-btn-emergency');
  if (footerEmergency) {
    footerEmergency.addEventListener('click', () => switchView('view-emergency'));
  }

  const btnBackRefs = document.getElementById('btn-back-from-references');
  if (btnBackRefs) {
    btnBackRefs.addEventListener('click', () => switchView(appState.previousView || 'view-symptoms'));
  }
}

/**
 * Renders the symptoms selection grid based on current filter and search
 */
function renderSymptomCheckboxes() {
  const grid = document.getElementById('symptoms-grid');
  if (!grid || !appState.data) return;

  grid.replaceChildren();

  let visibleSymptoms = [];

  // Filter by category
  appState.data.categories.forEach(cat => {
    if (appState.activeCategory === 'all' || appState.activeCategory === cat.id) {
      cat.symptoms.forEach(s => {
        // Prevent duplicate symptom objects if any
        if (!visibleSymptoms.some(item => item.id === s.id)) {
          visibleSymptoms.push(s);
        }
      });
    }
  });

  // Filter by search query
  if (appState.searchQuery.trim()) {
    const q = appState.searchQuery.toLowerCase();
    visibleSymptoms = visibleSymptoms.filter(s =>
      s.name.toLowerCase().includes(q) ||
      (s.description && s.description.toLowerCase().includes(q))
    );
  }

  if (visibleSymptoms.length === 0) {
    const emptyNotice = document.createElement('div');
    emptyNotice.style.cssText = 'grid-column: 1 / -1; padding: 14px; text-align: center; color: var(--color-text-muted); font-size: 11.5px;';
    emptyNotice.textContent = `No symptoms found matching "${appState.searchQuery}".`;
    grid.appendChild(emptyNotice);
    return;
  }

  visibleSymptoms.forEach(s => {
    const isChecked = appState.selectedSymptoms.has(s.id);

    const label = document.createElement('label');
    label.className = `symptom-toggle-label ${isChecked ? 'checked' : ''}`;
    label.title = s.description || s.name;

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'symptom-chk';
    chk.value = s.id;
    chk.checked = isChecked;

    chk.addEventListener('change', () => {
      if (chk.checked) {
        appState.selectedSymptoms.add(s.id);
        label.classList.add('checked');
      } else {
        appState.selectedSymptoms.delete(s.id);
        label.classList.remove('checked');
      }
      updateSelectedCountDisplay();
    });

    const span = document.createElement('span');
    span.textContent = s.name;

    label.appendChild(chk);
    label.appendChild(span);
    grid.appendChild(label);
  });

  updateSelectedCountDisplay();
}

function updateSelectedCountDisplay() {
  const countTag = document.getElementById('selected-count-tag');
  if (countTag) {
    const count = appState.selectedSymptoms.size;
    countTag.textContent = `${count} symptom${count === 1 ? '' : 's'}`;
  }
}

/**
 * Category Filtering Setup
 */
function initCategoryFilters() {
  const catBar = document.getElementById('category-filter-bar');
  if (!catBar) return;

  catBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;

    catBar.querySelectorAll('.cat-btn').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    appState.activeCategory = btn.getAttribute('data-category');
    renderSymptomCheckboxes();
  });
}

/**
 * Search Input Setup
 */
function initSearch() {
  const searchInput = document.getElementById('input-search-symptoms');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    appState.searchQuery = e.target.value;
    renderSymptomCheckboxes();
  });

  const btnClear = document.getElementById('btn-clear-selection');
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      appState.selectedSymptoms.clear();
      renderSymptomCheckboxes();
    });
  }
}

/**
 * Duration & Severity Context Form
 */
function initContextInputs() {
  const selDuration = document.getElementById('select-duration');
  const selSeverity = document.getElementById('select-severity');

  if (selDuration) {
    selDuration.addEventListener('change', (e) => {
      appState.duration = e.target.value;
    });
  }

  if (selSeverity) {
    selSeverity.addEventListener('change', (e) => {
      appState.severity = e.target.value;
    });
  }
}

/**
 * Emergency Checklist Setup
 */
function renderEmergencyChecklist() {
  const container = document.getElementById('emergency-checklist');
  if (!container || !appState.data || !appState.data.emergencySigns) return;

  container.replaceChildren();
  const promptBox = document.getElementById('emergency-action-prompt');

  appState.data.emergencySigns.forEach(sign => {
    const label = document.createElement('label');
    label.className = 'emergency-chk-item';

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.className = 'em-chk-box';
    chk.value = sign.id;

    chk.addEventListener('change', () => {
      if (chk.checked) {
        appState.selectedEmergencySigns.add(sign.id);
      } else {
        appState.selectedEmergencySigns.delete(sign.id);
      }

      if (appState.selectedEmergencySigns.size > 0) {
        promptBox.style.display = 'block';
      } else {
        promptBox.style.display = 'none';
      }
    });

    const span = document.createElement('span');
    span.className = 'em-chk-label';
    span.textContent = sign.label;

    label.appendChild(chk);
    label.appendChild(span);
    container.appendChild(label);
  });

  const btnClear = document.getElementById('btn-emergency-clear');
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      appState.selectedEmergencySigns.clear();
      container.querySelectorAll('.em-chk-box').forEach(c => (c.checked = false));
      promptBox.style.display = 'none';
    });
  }
}

function initEmergencyChecker() {
  const btnCheck = document.getElementById('btn-check-symptoms');
  if (!btnCheck) return;

  btnCheck.addEventListener('click', () => {
    if (appState.selectedSymptoms.size === 0) {
      alert('Please select at least one symptom to explore possible explanations.');
      return;
    }

    evaluateSymptomsAndDisplay();
    switchView('view-results');
  });
}

/**
 * Evaluates Selected Symptoms Against the Medical Knowledge Base
 * Follows strict medical information quality principles:
 * - Does not invent diagnoses or confidence percentages
 * - Uses cautious wording ("possible causes may include")
 * - Matches based on established public-health clinical associations
 */
function evaluateSymptomsAndDisplay() {
  const container = document.getElementById('conditions-list');
  const metaText = document.getElementById('results-meta-text');
  if (!container || !appState.data) return;

  // Friendly names of selected symptoms
  const selectedNames = [];
  appState.data.categories.forEach(cat => {
    cat.symptoms.forEach(s => {
      if (appState.selectedSymptoms.has(s.id)) {
        selectedNames.push(s.name);
      }
    });
  });

  let durationText = '';
  if (appState.duration && appState.duration !== 'unspecified') {
    const durationLabels = {
      less_24h: 'lasting < 24 hours',
      '1_to_3_days': 'lasting 1-3 days',
      '4_to_7_days': 'lasting 4-7 days',
      '1_to_2_weeks': 'lasting 1-2 weeks',
      more_2_weeks: 'lasting > 2 weeks'
    };
    durationText = ` (${durationLabels[appState.duration] || appState.duration})`;
  }

  metaText.textContent = `Based on selected symptoms: ${selectedNames.join(', ')}${durationText}.`;

  // Association Algorithm
  const candidates = [];

  appState.data.conditions.forEach(condition => {
    const matched = condition.matchedSymptoms.filter(symId => appState.selectedSymptoms.has(symId));
    if (matched.length > 0) {
      const hasPrimaryTrigger = condition.primaryTriggers
        ? condition.primaryTriggers.some(t => appState.selectedSymptoms.has(t))
        : false;

      candidates.push({
        condition,
        matchCount: matched.length,
        hasPrimaryTrigger,
        matchedSymptomIds: matched
      });
    }
  });

  candidates.sort((a, b) => {
    if (a.hasPrimaryTrigger !== b.hasPrimaryTrigger) {
      return a.hasPrimaryTrigger ? -1 : 1;
    }
    return b.matchCount - a.matchCount;
  });

  container.replaceChildren();

  // If no reasonable match exists, display the "Insufficient Evidence" card
  if (candidates.length === 0) {
    const box = document.createElement('div');
    box.className = 'insufficient-box';

    const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    iconSvg.setAttribute('class', 'insufficient-icon');
    iconSvg.setAttribute('viewBox', '0 0 24 24');
    iconSvg.setAttribute('fill', 'none');
    iconSvg.setAttribute('stroke', 'currentColor');
    iconSvg.setAttribute('stroke-width', '2');

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');

    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', '12');
    line1.setAttribute('y1', '8');
    line1.setAttribute('x2', '12');
    line1.setAttribute('y2', '12');

    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', '12');
    line2.setAttribute('y1', '16');
    line2.setAttribute('x2', '12.01');
    line2.setAttribute('y2', '16');

    iconSvg.append(circle, line1, line2);

    const title = document.createElement('h3');
    title.className = 'insufficient-title';
    title.textContent = 'Insufficient Reliable Information';

    const text = document.createElement('p');
    text.className = 'insufficient-text';
    text.textContent = 'The selected combination of symptoms does not match a typical common clinical pattern in our verified reference database. Symptoms alone cannot establish a diagnosis. Please schedule an evaluation with a qualified doctor for a physical examination and personalized guidance.';

    box.append(iconSvg, title, text);
    container.appendChild(box);
    return;
  }

  // Render Candidate Condition Cards with safe DOM nodes
  candidates.forEach(cand => {
    const cond = cand.condition;
    const card = document.createElement('article');
    card.className = 'condition-card';

    // Header
    const header = document.createElement('div');
    header.className = 'condition-header';

    const name = document.createElement('h3');
    name.className = 'condition-name';
    name.textContent = cond.name;

    const chip = document.createElement('span');
    chip.className = 'match-chip';
    chip.textContent = 'Possible Explanation';

    header.append(name, chip);

    // Description
    const desc = document.createElement('p');
    desc.className = 'condition-desc';
    desc.textContent = cond.explanation;

    // Matched symptoms block
    const matchedNames = cand.matchedSymptomIds.map(id => {
      for (const cat of appState.data.categories) {
        const found = cat.symptoms.find(s => s.id === id);
        if (found) return found.name;
      }
      return id;
    });

    const block1 = createDetailBlock('Associated with selected symptoms:', matchedNames.join(', '));
    const block2 = createDetailBlock('Other commonly associated symptoms:', cond.commonAssociatedSymptoms.join(' • '));
    const block3 = createDetailBlock('When professional assessment is recommended:', cond.whenToSeekCare);

    // Reference row
    const refObj = appState.data.references.find(r => r.id === cond.referenceId) || {};
    const refSource = refObj.source || 'Public Health Medical Reference';

    const refRow = document.createElement('div');
    refRow.className = 'reference-link-row';

    const refName = document.createElement('span');
    refName.className = 'ref-source-name';
    refName.textContent = `Reference: ${refSource}`;

    const refLink = document.createElement('a');
    refLink.href = cond.referenceUrl;
    refLink.className = 'ref-url-link ext-link';
    refLink.target = '_blank';
    refLink.rel = 'noopener noreferrer';
    refLink.textContent = `Learn more at ${refObj.organization || 'Reference'} →`;

    refRow.append(refName, refLink);

    card.append(header, desc, block1, block2, block3, refRow);
    container.appendChild(card);
  });
}

function createDetailBlock(labelText, contentText) {
  const block = document.createElement('div');
  block.className = 'condition-detail-block';

  const label = document.createElement('span');
  label.className = 'detail-label';
  label.textContent = labelText;

  const content = document.createElement('div');
  content.className = 'detail-content';
  content.textContent = contentText;

  block.append(label, content);
  return block;
}

/**
 * References View Setup
 */
function renderReferences() {
  const container = document.getElementById('references-list');
  if (!container || !appState.data || !appState.data.references) return;

  container.replaceChildren();

  appState.data.references.forEach(ref => {
    const card = document.createElement('div');
    card.className = 'ref-item-card';

    const title = document.createElement('h3');
    title.className = 'ref-title';
    title.textContent = ref.source;

    const org = document.createElement('div');
    org.className = 'ref-org';
    org.textContent = ref.organization;

    const desc = document.createElement('p');
    desc.className = 'ref-desc';
    desc.textContent = ref.description;

    const link = document.createElement('a');
    link.href = ref.url;
    link.className = 'ref-link-btn ext-link';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const linkSpan = document.createElement('span');
    linkSpan.textContent = 'Visit Official Guide';

    const arrowSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrowSvg.setAttribute('class', 'mini-ext-arrow');
    arrowSvg.setAttribute('viewBox', '0 0 24 24');
    arrowSvg.setAttribute('fill', 'none');
    arrowSvg.setAttribute('stroke', 'currentColor');
    arrowSvg.setAttribute('stroke-width', '2');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3');
    arrowSvg.appendChild(path);

    link.append(linkSpan, arrowSvg);
    card.append(title, org, desc, link);
    container.appendChild(card);
  });
}

function initResultsHandlers() {
  // Handlers registered in initViewRouting
}

/**
 * Cross-browser link handler for external references
 */
function initExternalLinks() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a.ext-link');
    if (!link) return;

    const url = link.getAttribute('href');
    if (!url) return;

    e.preventDefault();

    const browserApi = (typeof browser !== 'undefined' && browser.tabs)
      ? browser
      : (typeof chrome !== 'undefined' && chrome.tabs ? chrome : null);

    if (browserApi && browserApi.tabs && typeof browserApi.tabs.create === 'function') {
      browserApi.tabs.create({ url });
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  });
}
