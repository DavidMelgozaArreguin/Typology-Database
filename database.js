let currentPage = 1;
const pageSize = 10;
let totalEntries = 0;

document.addEventListener('DOMContentLoaded', () => {
  // ===== Floating dots =====
  const dotsContainer = document.getElementById('dots-container');
  for (let i = 0; i < 20; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot';
    const size = Math.random() * 9 + 5;
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    dot.style.left = Math.random() * 100 + '%';
    dot.style.top = Math.random() * 100 + '%';
    dot.style.animationDuration = (Math.random() * 15 + 10) + 's';
    dot.style.animationDelay = (Math.random() * 5) + 's';
    dot.style.setProperty('--dx', (Math.random() - 0.5) * 50 + 'px');
    dot.style.setProperty('--dy', (Math.random() - 0.5) * 50 + 'px');
    dotsContainer.appendChild(dot);
  }

  // ===== Dropdowns =====
  const seriesFilter = document.getElementById('series-filter');
  const socionicsFilter = document.getElementById('socionics-filter');
  const enneagramFilter = document.getElementById('enneagram-filter');
  const psychosophyFilter = document.getElementById('psychosophy-filter');
  const entriesContainer = document.getElementById('entries-container');

  // ===== Static data for type filters =====
  const socionicsOptions = [
    { value: 'Alpha', label: 'Alpha Quadra', color: '#8E4EBA' },
    { value: 'Beta', label: 'Beta Quadra', color: '#AF4F4B' },
    { value: 'Gamma', label: 'Gamma Quadra', color: '#82C753' },
    { value: 'Delta', label: 'Delta Quadra', color: '#4FB8BE' },
    { value: 'ILE', label: 'ILE "Don Quixote"' },
    { value: 'LII', label: 'LII "Robespierre"' },
    { value: 'SEI', label: 'SEI "Dumas"' },
    { value: 'ESE', label: 'ESE "Hugo"' },
    { value: 'LSI', label: 'LSI "Maxim"' },
    { value: 'SLE', label: 'SLE "Zhukov"' },
    { value: 'IEI', label: 'IEI "Yesenin"' },
    { value: 'EIE', label: 'EIE "Hamlet"' },
    { value: 'ESI', label: 'ESI "Dreiser"' },
    { value: 'SEE', label: 'SEE "Caesar"' },
    { value: 'ILI', label: 'ILI "Balzac"' },
    { value: 'LIE', label: 'LIE "Jack London"' },
    { value: 'EII', label: 'EII "Dostoevsky"' },
    { value: 'IEE', label: 'IEE "Huxley"' },
    { value: 'SLI', label: 'SLI "Gabin"' },
    { value: 'LSE', label: 'LSE "Stirlitz"' }
  ];

  const enneagramOptions = [
    { value: 'E1', label: 'E1 - Anger' },
    { value: 'E2', label: 'E2 - Pride' },
    { value: 'E3', label: 'E3 - Vanity' },
    { value: 'E4', label: 'E4 - Envy' },
    { value: 'E5', label: 'E5 - Avarice' },
    { value: 'E6', label: 'E6 - Cowardice' },
    { value: 'E7', label: 'E7 - Gluttony' },
    { value: 'E8', label: 'E8 - Lust' },
    { value: 'E9', label: 'E9 - Sloth' },
    { value: 'SP1', label: 'SP1 - Worry' },
    { value: 'SX1', label: 'SX1 - Vehemence' },
    { value: 'SO1', label: 'SO1 - Superiority' },
    // ... (all 27 subtypes: SP2..SO9)
  ];

  // We'll generate the 27 subtypes automatically
  const subtypes = [];
  const instinctNames = {
    SP: ['Worry', 'Privilege', 'Security', 'Tenacity', 'Shelter', 'Warmth', 'Opportunism', 'Satisfaction', 'Appetite'],
    SX: ['Vehemence', 'Seduction', 'Charisma', 'Hate', 'Trust', 'Strength', 'Fascination', 'Possession', 'Fusion'],
    SO: ['Superiority', 'Ambition', 'Prestige', 'Shame', 'Totem', 'Duty', 'Utopia', 'Complicity', 'Participation']
  };
  for (let i = 1; i <= 9; i++) {
    for (const inst of ['SP', 'SX', 'SO']) {
      subtypes.push({ value: `${inst}${i}`, label: `${inst}${i} - ${instinctNames[inst][i - 1]}` });
    }
  }
  // merge subtypes into enneagramOptions after general types
  enneagramOptions.push(...subtypes);

  const psychosophyOptions = [
    { value: 'EVLF', label: 'EVLF "Ghazali"' },
    { value: 'EVFL', label: 'EVFL "Pasternak"' },
    { value: 'ELVF', label: 'ELVF "Andersen"' },
    { value: 'EFVL', label: 'EFVL "Pushkin"' },
    { value: 'EFLV', label: 'EFLV "Bukharin"' },
    { value: 'ELFV', label: 'ELFV "Rousseau"' },
    { value: 'FVLE', label: 'FVLE "Goethe"' },
    { value: 'FVEL', label: 'FVEL "Chekhov"' },
    { value: 'FLVE', label: 'FLVE "Aristippus"' },
    { value: 'FEVL', label: 'FEVL "Dumas"' },
    { value: 'FELV', label: 'FELV "Borgia"' },
    { value: 'FLEV', label: 'FLEV "Epicurus"' },
    { value: 'VFLE', label: 'VFLE "Napoleon"' },
    { value: 'VFEL', label: 'VFEL "Tvardovsky"' },
    { value: 'VLFE', label: 'VLFE "Lenin"' },
    { value: 'VEFL', label: 'VEFL "Tolstoy"' },
    { value: 'VELF', label: 'VELF "Akhmatova"' },
    { value: 'VLEF', label: 'VLEF "Socrates"' },
    { value: 'LVFE', label: 'LVFE "Lao-Tzu"' },
    { value: 'LVEF', label: 'LVEF "Einstein"' },
    { value: 'LFVE', label: 'LFVE "Plato"' },
    { value: 'LEVF', label: 'LEVF "Pascal"' },
    { value: 'LEFV', label: 'LEFV "Augustine"' },
    { value: 'LFEV', label: 'LFEV "Berthier"' }
  ];

  const socionicsLabelMap = Object.fromEntries(socionicsOptions.map(o => [o.value, o.label]));
  const enneagramLabelMap = {
    '1': 'E1 - Anger', '2': 'E2 - Pride', '3': 'E3 - Vanity',
    '4': 'E4 - Envy', '5': 'E5 - Avarice', '6': 'E6 - Cowardice',
    '7': 'E7 - Gluttony', '8': 'E8 - Lust', '9': 'E9 - Sloth'
  };
  const psychosophyLabelMap = Object.fromEntries(psychosophyOptions.map(o => [o.value, o.label]));

  // Colors
  const socionicsQuadraColorMap = {
    'ILE': '#8E4EBA', 'LII': '#8E4EBA', 'SEI': '#8E4EBA', 'ESE': '#8E4EBA',
    'LSI': '#AF4F4B', 'SLE': '#AF4F4B', 'IEI': '#AF4F4B', 'EIE': '#AF4F4B',
    'ESI': '#82C753', 'SEE': '#82C753', 'ILI': '#82C753', 'LIE': '#82C753',
    'EII': '#4FB8BE', 'IEE': '#4FB8BE', 'SLI': '#4FB8BE', 'LSE': '#4FB8BE'
  };
  const enneagramColorMap = {
    '1': '#EF7D10', '2': '#F05E77', '3': '#E5C35F', '4': '#BF52B6',
    '5': '#00B0DE', '6': '#ADAEB3', '7': '#80B24F', '8': '#000000', '9': '#FFFFFF'
  };


  function populateSelect(select, options, defaultLabel) {
    select.innerHTML = `<option value="">${defaultLabel}</option>`;
    options.forEach(opt => {
      const option = document.createElement('option');
      option.value = opt.value;
      option.textContent = opt.label;
      select.appendChild(option);
    });
  }

  populateSelect(socionicsFilter, socionicsOptions, 'Socionics');
  populateSelect(enneagramFilter, enneagramOptions, 'Enneagram');
  populateSelect(psychosophyFilter, psychosophyOptions, 'Psychosophy');

  // ===== Fetch series =====
  async function loadSeries() {
    try {
      const res = await fetch('http://localhost:8000/api/characters/series/');
      if (!res.ok) throw new Error('Failed to load series');
      const series = await res.json();
      populateSelect(seriesFilter, series.map(s => ({ value: s, label: s })), 'All Series');
    } catch (err) {
      console.error(err);
      seriesFilter.innerHTML = '<option value="">Error loading series</option>';
    }
  }
  loadSeries();

  // ===== Fetch and display entries =====
  async function fetchPage(page = currentPage) {
    const params = new URLSearchParams();
    if (seriesFilter.value) params.append('series', seriesFilter.value);
    if (socionicsFilter.value) params.append('socionics', socionicsFilter.value);
    if (enneagramFilter.value) params.append('enneagram', enneagramFilter.value);
    if (psychosophyFilter.value) params.append('psychosophy', psychosophyFilter.value);
    params.append('page', page);
    params.append('page_size', pageSize);

    try {
      const res = await fetch(`http://localhost:8000/api/characters/paginated?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch entries');
      const data = await res.json();
      totalEntries = data.total;
      currentPage = data.page;
      renderEntries(data.entries);
      renderPagination();
    } catch (err) {
      console.error(err);
      entriesContainer.innerHTML = '<p style="text-align:center;">Error loading entries.</p>';
    }
  }


  // Delete button handler (event delegation)
  entriesContainer.addEventListener('click', async (e) => {
    if (e.target.classList.contains('delete-btn')) {
      const id = e.target.dataset.id;
      if (!id) return;
      const confirmDelete = confirm('Are you sure you want to delete this entry?');
      if (!confirmDelete) return;

      try {
        const res = await fetch(`http://localhost:8000/api/characters/${id}`, {
          method: 'DELETE'
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || 'Delete failed');
        }
        // Refresh list
        fetchPage(currentPage);
      } catch (err) {
        console.error(err);
        alert('Error deleting entry: ' + err.message);
      }
    }
  });

  function renderEntries(entries, append = false) {
    if (!append) {
      entriesContainer.innerHTML = '';
    }
    if (entries.length === 0 && !append) {
      entriesContainer.innerHTML = '<p style="text-align:center; opacity:0.7;">No entries found.</p>';
      return;
    }
    entries.forEach(entry => {
      const card = document.createElement('div');
      card.className = 'entry-card';

      // Image
      const img = document.createElement('img');
      img.className = 'entry-image';
      img.src = entry.image || 'placeholder.png'; // fallback
      img.alt = entry.name;
      card.appendChild(img);

      // Info
      const infoDiv = document.createElement('div');
      infoDiv.className = 'entry-info';

      const nameEl = document.createElement('div');
      nameEl.className = 'entry-name';
      nameEl.textContent = entry.name;
      infoDiv.appendChild(nameEl);

      const seriesEl = document.createElement('div');
      seriesEl.className = 'entry-series';
      seriesEl.textContent = entry.series || 'Unknown series';
      infoDiv.appendChild(seriesEl);

      // Type badges
      const typeRow = document.createElement('div');
      typeRow.className = 'entry-type-row';

      // Socionics
      if (entry.typology?.socionics?.types?.length) {
        entry.typology.socionics.types.forEach(type => {
          const badge = createTypeBadge(type, 'socionics');
          typeRow.appendChild(badge);
        });
      }

      // Enneagram
      if (entry.typology?.enneagram?.types?.length) {
        entry.typology.enneagram.types.forEach(t => {
          const badge = createTypeBadge(t, 'enneagram');  // pass digit directly
          typeRow.appendChild(badge);
        });
      }
      if (entry.typology?.enneagram?.subtypes?.length) {
        entry.typology.enneagram.subtypes.forEach(sub => {
          const badge = createTypeBadge(sub, 'enneagram');
          typeRow.appendChild(badge);
        });
      }

      // Psychosophy
      if (entry.typology?.psychosophy?.types?.length) {
        entry.typology.psychosophy.types.forEach(type => {
          const badge = createTypeBadge(type, 'psychosophy');
          typeRow.appendChild(badge);
        });
      }

      infoDiv.appendChild(typeRow);

      // Edit button
      // Buttons container
      const btnContainer = document.createElement('div');
      btnContainer.className = 'btn-container';

      const editLink = document.createElement('a');
      editLink.className = 'edit-btn';
      editLink.href = `add-entry.html?id=${entry.id}`;
      editLink.textContent = 'Edit';
      btnContainer.appendChild(editLink);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.dataset.id = entry.id;
      btnContainer.appendChild(deleteBtn);

      infoDiv.appendChild(btnContainer);

      card.appendChild(infoDiv);
      entriesContainer.appendChild(card);
    });
  }

  function createTypeBadge(type, kind) {
    const badge = document.createElement('span');
    badge.className = 'entry-type-badge';

    let label = '';
    let imgSrc = '';

    if (kind === 'socionics') {
      label = socionicsLabelMap[type] || type;
      imgSrc = `images/socionics/${type}.png`;
      badge.style.backgroundColor = socionicsQuadraColorMap[type] || 'rgba(255,255,255,0.1)';
    } else if (kind === 'enneagram') {
      if (/^[1-9]$/.test(type)) {
        // General type like '5'
        label = enneagramLabelMap[type] || ('E' + type);
        badge.style.backgroundColor = enneagramColorMap[type] || 'rgba(255,255,255,0.1)';
        badge.style.color = (type === '9') ? '#000' : '#fff';
      } else {
        // Subtype like 'SX5'
        const inst = type.slice(0, 2);          // 'SP', 'SX', or 'SO'
        const num = parseInt(type.slice(2));    // e.g., 5
        const subtypeName = instinctNames[inst] && instinctNames[inst][num - 1];
        label = subtypeName ? `${type} - ${subtypeName}` : type;
        const digit = type.slice(-1);
        badge.style.backgroundColor = enneagramColorMap[digit] || 'rgba(255,255,255,0.1)';
        badge.style.color = (digit === '9') ? '#000' : '#fff';
      }
    } else if (kind === 'psychosophy') {
      label = psychosophyLabelMap[type] || type;
      imgSrc = `images/psychosophy/${type}.png`;
      const firstLetter = type.charAt(0);
      const colorMap = { 'E': '#CCB25A', 'F': '#4DAF66', 'V': '#4D66AF', 'L': '#AF4D99' };
      badge.style.backgroundColor = colorMap[firstLetter] || 'rgba(255,255,255,0.1)';
    }

    


    // Add image if available
    if (imgSrc) {
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = type;
      badge.appendChild(img);
    }

    const textSpan = document.createElement('span');
    textSpan.textContent = label;
    badge.appendChild(textSpan);

    return badge;
  }

  function renderPagination() {
      const container = document.getElementById('pagination-controls');
      if (!container) return;

      container.innerHTML = '';

      const totalPages = Math.ceil(totalEntries / pageSize);
      if (totalPages <= 1) return;

      // Previous button
      const prevBtn = document.createElement('button');
      prevBtn.className = 'page-btn';
      prevBtn.textContent = 'Previous';
      prevBtn.disabled = currentPage === 1;
      prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage--;
          fetchPage(currentPage);
        }
      });
      container.appendChild(prevBtn);

      // Page number buttons (with ellipsis for many pages)
      const maxVisible = 5;
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, startPage + maxVisible - 1);
      if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
      }

      if (startPage > 1) {
        const firstBtn = document.createElement('button');
        firstBtn.className = 'page-btn';
        firstBtn.textContent = '1';
        firstBtn.addEventListener('click', () => fetchPage(1));
        container.appendChild(firstBtn);
        if (startPage > 2) {
          const ellipsis = document.createElement('span');
          ellipsis.className = 'ellipsis';
          ellipsis.textContent = '…';
          container.appendChild(ellipsis);
        }
      }

      for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = 'page-btn';
        if (i === currentPage) pageBtn.classList.add('active');
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => fetchPage(i));
        container.appendChild(pageBtn);
      }

      if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
          const ellipsis = document.createElement('span');
          ellipsis.className = 'ellipsis';
          ellipsis.textContent = '…';
          container.appendChild(ellipsis);
        }
        const lastBtn = document.createElement('button');
        lastBtn.className = 'page-btn';
        lastBtn.textContent = totalPages;
        lastBtn.addEventListener('click', () => fetchPage(totalPages));
        container.appendChild(lastBtn);
      }

      // Next button
      const nextBtn = document.createElement('button');
      nextBtn.className = 'page-btn';
      nextBtn.textContent = 'Next';
      nextBtn.disabled = currentPage === totalPages;
      nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
          currentPage++;
          fetchPage(currentPage);
        }
      });
      container.appendChild(nextBtn);
    }

  // Event listeners for filters
  [seriesFilter, socionicsFilter, enneagramFilter, psychosophyFilter].forEach(select => {
    select.addEventListener('change', () => {
      currentPage = 1;
      fetchPage(1);
    });
  });

  // Initial load
  fetchPage(1);
});