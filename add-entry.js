// ===== Constants (outside DOMContentLoaded) =====
const socionicsQuadraMap = {
  LII: 'Alpha', ILE: 'Alpha', SEI: 'Alpha', ESE: 'Alpha',
  LSI: 'Beta', SLE: 'Beta', IEI: 'Beta', EIE: 'Beta',
  ESI: 'Gamma', SEE: 'Gamma', ILI: 'Gamma', LIE: 'Gamma',
  EII: 'Delta', IEE: 'Delta', SLI: 'Delta', LSE: 'Delta'
};

const enneagramSubtypes = {
  '1': { SP: 'SP1 - Worry', SX: 'SX1 - Vehemence', SO: 'SO1 - Superiority' },
  '2': { SP: 'SP2 - Privilege', SX: 'SX2 - Seduction', SO: 'SO2 - Ambition' },
  '3': { SP: 'SP3 - Security', SX: 'SX3 - Charisma', SO: 'SO3 - Prestige' },
  '4': { SP: 'SP4 - Tenacity', SX: 'SX4 - Hate', SO: 'SO4 - Shame' },
  '5': { SP: 'SP5 - Shelter', SX: 'SX5 - Trust', SO: 'SO5 - Totem' },
  '6': { SP: 'SP6 - Warmth', SX: 'SX6 - Strength', SO: 'SO6 - Duty' },
  '7': { SP: 'SP7 - Opportunism', SX: 'SX7 - Fascination', SO: 'SO7 - Utopia' },
  '8': { SP: 'SP8 - Satisfaction', SX: 'SX8 - Possession', SO: 'SO8 - Complicity' },
  '9': { SP: 'SP9 - Appetite', SX: 'SX9 - Fusion', SO: 'SO9 - Participation' }
};

const enneagramColors = {
  '1': '#EF7D10',
  '2': '#F05E77',
  '3': '#E5C35F',
  '4': '#BF52B6',
  '5': '#00B0DE',
  '6': '#ADAEB3',
  '7': '#80B24F',
  '8': '#000000',
  '9': '#FFFFFF'
};

// Psychosophy state (global so it persists)
const selectedPsychosophyTypes = new Set();
let psychoUnsure = false;

document.addEventListener('DOMContentLoaded', () => {
  // ===== Floating dots =====
  const dotsContainer = document.getElementById('dots-container');
  const dotCount = 20;
  for (let i = 0; i < dotCount; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot';
    const size = Math.random() * 9 + 5;
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    dot.style.left = Math.random() * 100 + '%';
    dot.style.top = Math.random() * 100 + '%';
    const duration = Math.random() * 15 + 10;
    dot.style.animationDuration = duration + 's';
    dot.style.animationDelay = Math.random() * 5 + 's';
    const dx = (Math.random() - 0.5) * 50;
    const dy = (Math.random() - 0.5) * 50;
    dot.style.setProperty('--dx', dx + 'px');
    dot.style.setProperty('--dy', dy + 'px');
    dotsContainer.appendChild(dot);
  }

  // ===== DOM elements =====
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const imagePreview = document.getElementById('image-preview');
  const changeImageBtn = document.getElementById('change-image');
  const entryForm = document.getElementById('entry-form');
  const entryName = document.getElementById('entry-name');
  const newSeriesRadio = document.querySelectorAll('input[name="new-series"]');
  const existingSeriesContainer = document.getElementById('existing-series-container');
  const newSeriesContainer = document.getElementById('new-series-container');
  const existingSeriesSelect = document.getElementById('existing-series');
  const newSeriesInput = document.getElementById('new-series');
  const socionicsButtons = document.querySelectorAll('.type-btn');
  const unsureBtn = document.getElementById('unsure-btn');
  const selectedSocionicsCount = document.getElementById('selected-socionics-count');

  let selectedImageUrl = null;
  let unsureMode = false;
  const selectedSocionics = new Set();

  // ===== Enneagram state =====
  const selectedEnneagramTypes = new Set();
  const selectedEnneagramSubtypes = new Set();
  let currentEnneagramType = null;
  let enneagramUnsure = false;

  // ===== Edit mode detection =====
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('id');
  const isEditMode = !!editId;

  if (isEditMode) {
    // Change submit button text
    const submitBtn = document.querySelector('.submit-btn');
    if (submitBtn) submitBtn.textContent = 'Update Entry';
  }


  // ===== Image handling =====
  dropZone.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) processImage(file);
  });

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file);
    } else {
      alert('Please drop a valid image file.');
    }
  });

  async function processImage(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:8000/api/upload-image', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) {
        throw new Error('Image upload failed');
      }
      const data = await res.json();
      selectedImageUrl = data.url;

      // Update preview
      imagePreview.src = selectedImageUrl;
      imagePreview.classList.remove('hidden');
      changeImageBtn.classList.remove('hidden');
      dropZone.querySelector('p').classList.add('hidden');
      entryForm.classList.remove('hidden');
      loadSeries();
    } catch (err) {
      console.error(err);
      alert('Error uploading image: ' + err.message);
    }
  }


  changeImageBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  // ===== Series toggle =====
  newSeriesRadio.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.value === 'yes') {
        existingSeriesContainer.classList.add('hidden');
        newSeriesContainer.classList.remove('hidden');
      } else {
        existingSeriesContainer.classList.remove('hidden');
        newSeriesContainer.classList.add('hidden');
        loadSeries();
      }
    });
  });

  async function loadSeries() {
    try {
      const res = await fetch('http://localhost:8000/api/characters/series/');
      if (!res.ok) throw new Error('Failed to fetch series');
      const series = await res.json();
      existingSeriesSelect.innerHTML = '<option value="">Select a series...</option>';
      series.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        existingSeriesSelect.appendChild(opt);
      });
    } catch (err) {
      console.error(err);
      existingSeriesSelect.innerHTML = '<option value="">Error loading series</option>';
    }
  }

  async function loadEntryForEdit(id) {
    try {
      const res = await fetch(`http://localhost:8000/api/characters/${id}`);
      if (!res.ok) throw new Error('Failed to fetch entry');
      const char = await res.json();

      // Set image preview
      selectedImageUrl = char.image || null;
      if (selectedImageUrl) {
        imagePreview.src = selectedImageUrl;   // full URL stored in DB
        imagePreview.classList.remove('hidden');
        changeImageBtn.classList.remove('hidden');
        dropZone.querySelector('p').classList.add('hidden');
        entryForm.classList.remove('hidden');
      }

      // Set name
      entryName.value = char.name || '';

      // Set series
      if (char.series) {
        // Mark as existing series by default; we'll select after loadSeries populates
        document.querySelector('input[name="new-series"][value="no"]').checked = true;
        existingSeriesContainer.classList.remove('hidden');
        newSeriesContainer.classList.add('hidden');
        // Wait for series to load then select
        await loadSeries(); // ensure dropdown populated
        const seriesExists = Array.from(existingSeriesSelect.options).some(opt => opt.value === char.series);
        if (seriesExists) {
          existingSeriesSelect.value = char.series;
        } else {
          // series not in dropdown; switch to new series
          document.querySelector('input[name="new-series"][value="yes"]').checked = true;
          existingSeriesContainer.classList.add('hidden');
          newSeriesContainer.classList.remove('hidden');
          newSeriesInput.value = char.series;
        }
      }

      // Set Socionics selections
      if (char.typology?.socionics?.types) {
        char.typology.socionics.types.forEach(type => {
          const btn = document.querySelector(`.type-btn[data-type="${type}"]`);
          if (btn) {
            btn.classList.add('selected');
            selectedSocionics.add(type);
          }
        });
        updateSocionicsCount();
      }

      // Set Enneagram selections
      if (char.typology?.enneagram?.types) {
        char.typology.enneagram.types.forEach(t => selectedEnneagramTypes.add(t));
      }
      if (char.typology?.enneagram?.subtypes) {
        char.typology.enneagram.subtypes.forEach(s => selectedEnneagramSubtypes.add(s));
      }
      if (selectedEnneagramTypes.size > 0) {
        currentEnneagramType = Array.from(selectedEnneagramTypes)[0];
      }
      refreshEnneagramButtons();
      updateSubtypeLabels();
      updateEnneagramCounts();

      // Set Psychosophy selections
      if (char.typology?.psychosophy?.types) {
        char.typology.psychosophy.types.forEach(type => {
          const btn = document.querySelector(`.psycho-type-btn[data-type="${type}"]`);
          if (btn) {
            btn.classList.add('selected');
            selectedPsychosophyTypes.add(type);
          }
        });
        updatePsychoCount();
      }
    } catch (err) {
      console.error(err);
      alert('Error loading entry for editing: ' + err.message);
    }
  }

  // ===== Socionics selection =====
  socionicsButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      if (!unsureMode) {
        socionicsButtons.forEach(b => b.classList.remove('selected'));
        selectedSocionics.clear();
        selectedSocionics.add(type);
        btn.classList.add('selected');
      } else {
        if (btn.classList.contains('selected')) {
          btn.classList.remove('selected');
          selectedSocionics.delete(type);
        } else {
          btn.classList.add('selected');
          selectedSocionics.add(type);
        }
      }
      updateSocionicsCount();
    });
  });

  unsureBtn.addEventListener('click', () => {
    unsureMode = !unsureMode;
    unsureBtn.classList.toggle('active', unsureMode);
    if (!unsureMode && selectedSocionics.size > 1) {
      const first = Array.from(selectedSocionics)[0];
      socionicsButtons.forEach(b => b.classList.remove('selected'));
      selectedSocionics.clear();
      selectedSocionics.add(first);
      document.querySelector(`.type-btn[data-type="${first}"]`).classList.add('selected');
    }
    updateSocionicsCount();
  });

  function updateSocionicsCount() {
    selectedSocionicsCount.textContent = selectedSocionics.size;
  }

  // ===== Enneagram interaction =====
  const enneagramNumberBtns = document.querySelectorAll('.enneagram-number');
  const subtypeBtns = document.querySelectorAll('.subtype-btn');
  const enneagramUnsureBtn = document.getElementById('enneagram-unsure');
  const selectedEnneagramCount = document.getElementById('selected-enneagram-count');
  const selectedSubtypeCount = document.getElementById('selected-subtype-count');

  function updateSubtypeLabels() {
    subtypeBtns.forEach(btn => {
      const instinct = btn.dataset.instinct;
      if (currentEnneagramType && enneagramSubtypes[currentEnneagramType]) {
        btn.textContent = enneagramSubtypes[currentEnneagramType][instinct];
      } else {
        btn.textContent = instinct;
      }
      const subtypeCode = currentEnneagramType ? instinct + currentEnneagramType : null;
      if (subtypeCode && selectedEnneagramSubtypes.has(subtypeCode)) {
        btn.classList.add('selected');
      } else {
        btn.classList.remove('selected');
      }
    });
  }

  function updateEnneagramCounts() {
    selectedEnneagramCount.textContent = selectedEnneagramTypes.size;
    selectedSubtypeCount.textContent = selectedEnneagramSubtypes.size;
  }

  function refreshEnneagramButtons() {
    enneagramNumberBtns.forEach(btn => {
      const type = btn.dataset.type;
      if (selectedEnneagramTypes.has(type)) {
        btn.classList.add('selected');
        btn.style.background = enneagramColors[type];
        btn.style.color = (type === '9') ? '#000' : '#fff'; // white background -> black text
      } else {
        btn.classList.remove('selected');
        btn.style.background = 'rgba(255,255,255,0.1)';
        btn.style.color = '#fff';
      }
    });
  }

  // Number button clicks
  enneagramNumberBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;

      if (!enneagramUnsure) {
        // Single‑select: clear all, select this one
        selectedEnneagramTypes.clear();
        selectedEnneagramTypes.add(type);
        if (currentEnneagramType !== type) {
          selectedEnneagramSubtypes.clear();
        }
      } else {
        // Multi‑select toggle
        if (selectedEnneagramTypes.has(type)) {
          selectedEnneagramTypes.delete(type);
        } else {
          selectedEnneagramTypes.add(type);
        }
      }

      currentEnneagramType = type;
      refreshEnneagramButtons();
      updateSubtypeLabels();
      updateEnneagramCounts();
    });
  });

  // Subtype button clicks
  subtypeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!currentEnneagramType) {
        alert('Please select an Enneagram type first.');
        return;
      }
      const instinct = btn.dataset.instinct;
      const subtypeCode = instinct + currentEnneagramType;

      if (selectedEnneagramSubtypes.has(subtypeCode)) {
        selectedEnneagramSubtypes.delete(subtypeCode);
      } else {
        selectedEnneagramSubtypes.add(subtypeCode);
      }
      updateSubtypeLabels();
      updateEnneagramCounts();
    });
  });

  // Enneagram unsure toggle
  enneagramUnsureBtn.addEventListener('click', () => {
    enneagramUnsure = !enneagramUnsure;
    enneagramUnsureBtn.classList.toggle('active', enneagramUnsure);
    if (!enneagramUnsure && selectedEnneagramTypes.size > 1) {
      const first = Array.from(selectedEnneagramTypes)[0];
      selectedEnneagramTypes.clear();
      selectedEnneagramTypes.add(first);
      // Remove subtypes that don't belong to the first type
      [...selectedEnneagramSubtypes].forEach(code => {
        if (!code.endsWith(first)) selectedEnneagramSubtypes.delete(code);
      });
    }
    refreshEnneagramButtons();
    updateSubtypeLabels();
    updateEnneagramCounts();
  });

  // Initial refresh
  refreshEnneagramButtons();
  updateSubtypeLabels();
  updateEnneagramCounts();

  // ===== Psychosophy selection =====
  const psychoTypeButtons = document.querySelectorAll('.psycho-type-btn');
  const psychoUnsureBtn = document.getElementById('psycho-unsure');
  const selectedPsychoCount = document.getElementById('selected-psycho-count');

  function updatePsychoCount() {
    selectedPsychoCount.textContent = selectedPsychosophyTypes.size;
  }

  psychoTypeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      if (!psychoUnsure) {
        psychoTypeButtons.forEach(b => b.classList.remove('selected'));
        selectedPsychosophyTypes.clear();
        selectedPsychosophyTypes.add(type);
        btn.classList.add('selected');
      } else {
        if (btn.classList.contains('selected')) {
          btn.classList.remove('selected');
          selectedPsychosophyTypes.delete(type);
        } else {
          btn.classList.add('selected');
          selectedPsychosophyTypes.add(type);
        }
      }
      updatePsychoCount();
    });
  });

  psychoUnsureBtn.addEventListener('click', () => {
    psychoUnsure = !psychoUnsure;
    psychoUnsureBtn.classList.toggle('active', psychoUnsure);
    if (!psychoUnsure && selectedPsychosophyTypes.size > 1) {
      const first = Array.from(selectedPsychosophyTypes)[0];
      psychoTypeButtons.forEach(b => {
        b.classList.remove('selected');
        if (b.dataset.type === first) b.classList.add('selected');
      });
      selectedPsychosophyTypes.clear();
      selectedPsychosophyTypes.add(first);
    }
    updatePsychoCount();
  });

  updatePsychoCount();

  // ===== Form submission =====
  entryForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = entryName.value.trim();
    if (!name) {
      alert('Entry name is required.');
      return;
    }

    const isNewSeries = document.querySelector('input[name="new-series"]:checked').value === 'yes';
    const series = isNewSeries ? newSeriesInput.value.trim() : existingSeriesSelect.value;
    if (!series) {
      alert('Please select or enter a series.');
      return;
    }

    const selectedTypes = Array.from(selectedSocionics);
    const quadras = [...new Set(selectedTypes.map(type => socionicsQuadraMap[type]))];

    const entryData = {
      name: name,
      series: series,
      image: selectedImageUrl,
      typology: {
        enneagram: {
          types: Array.from(selectedEnneagramTypes),
          subtypes: Array.from(selectedEnneagramSubtypes)
        },
        socionics: {
          types: selectedTypes,
          quadras: quadras
        },
        psychosophy: {
          types: Array.from(selectedPsychosophyTypes)
        }
      },
      tags: [...quadras, ...Array.from(selectedEnneagramTypes).map(t => 'E' + t)]
    };

    const url = isEditMode ? `http://localhost:8000/api/characters/${editId}` : 'http://localhost:8000/api/characters';
    const method = isEditMode ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entryData)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to save');
      }
      alert('Entry saved successfully!');
      window.location.href = 'database.html';
    } catch (err) {
      console.error(err);
      alert('Error saving entry: ' + err.message);
    }
  });

  if (isEditMode) {
    // Wait a tiny bit for everything to be ready
    setTimeout(() => loadEntryForEdit(editId), 100);
  }
});