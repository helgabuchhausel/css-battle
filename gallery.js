'use strict';

const BASE_WIDTH = 400;
const BASE_HEIGHT = 300;
const SAFE_PATH_RE = /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.html$/;

/**
 * Registry of all CSSBattle visualization files rendered in isolated iframes.
 * Paths are relative to the repository root so both file:// and HTTP work identically.
 */
const SOLUTIONS = [
  {
    path: 'aspect/pokeball.html',
    battle: 'aspect',
    title: 'Pokéball',
    description:
      'Pokéball using two rounded semicircles (bottom rotated 180deg), center stripe, and bordered circle button.',
  },
  {
    path: 'backface/christmas_tree.html',
    battle: 'backface',
    title: 'Christmas Tree',
    description:
      'Three stacked CSS border triangles (width: 0; height: 0; border-bottom).',
  },
  {
    path: 'christmas/giftbox.html',
    battle: 'christmas',
    title: 'Giftbox',
    description:
      'Four square gift quadrants with two bordered teardrop ribbon loops (scaleX(-1)).',
  },
  {
    path: 'christmas/snowman.html',
    battle: 'christmas',
    title: 'Snowman',
    description:
      'Stacked circles for body/head, dark rectangles for hat/eyes, and a bordered pill scarf.',
  },
  {
    path: 'clip/bee.html',
    battle: 'clip',
    title: 'Bee',
    description:
      'Mirrored rounded body/wing halves (scaleX(-1)), three dark stripes, and a circular eye.',
  },
  {
    path: 'clip/hippo.html',
    battle: 'clip',
    title: 'Hippo',
    description:
      'Layered rounded head/snout divs, rotated pill nostrils/ears, and dot eyes.',
  },
  {
    path: 'conic/equals.html',
    battle: 'conic',
    title: 'Equals',
    description:
      'Two opposing vertical semicircles, right half rotated 180deg.',
  },
  {
    path: 'grid/eclipse.html',
    battle: 'grid',
    title: 'Eclipse',
    description:
      'Crescent moon masked by an offset background: inherit circle over a 45deg-rotated square mountain.',
  },
  {
    path: 'grid/lamp.html',
    battle: 'grid',
    title: 'Lamp',
    description:
      'Vertical stand with a trapezoid lampshade built from transparent side borders and a solid bottom border.',
  },
  {
    path: 'grid/lotus.html',
    battle: 'grid',
    title: 'Lotus',
    description:
      'Three leaf petals (border-radius: 100px 0 100px) arranged via rotate(-50deg) and scaleX(-1).',
  },
  {
    path: 'grid/wig.html',
    battle: 'grid',
    title: 'Wig',
    description:
      'Two mirrored asymmetrically rounded rectangles (scaleX(-1)).',
  },
  {
    path: 'hover/pacman.html',
    battle: 'hover',
    title: 'Pac-Man',
    description:
      'Yellow circle notched with a 45deg black square mouth, three pellets, and a ghost with three 45deg bottom cutouts.',
  },
  {
    path: 'hover/tetris.html',
    battle: 'hover',
    title: 'Tetris',
    description:
      '22 fixed 45x45px tiles placed on explicit row/column coordinates with color classes.',
  },
  {
    path: 'inline/horizon.html',
    battle: 'inline',
    title: 'Horizon',
    description:
      'Four full-viewport stacked horizontal color bands offset by top.',
  },
  {
    path: 'inline/suffocate.html',
    battle: 'inline',
    title: 'Suffocate',
    description:
      'Four-pointed star carved by four background-colored circles over a 45deg-rotated dark square.',
  },
  {
    path: 'pilot/acid_rain.html',
    battle: 'pilot',
    title: 'Acid Rain',
    description:
      'Diagonal stack of one circle and two teardrop shapes (border-radius: 100px 0 100px 100px).',
  },
  {
    path: 'pilot/carrom.html',
    battle: 'pilot',
    title: 'Carrom',
    description: 'Four 50x50px corner squares.',
  },
  {
    path: 'pilot/cloaked_spirits.html',
    battle: 'pilot',
    title: 'Cloaked Spirits',
    description:
      'Three arched pillars topped with thick-bordered circular rings.',
  },
  {
    path: 'pilot/forking_crazy.html',
    battle: 'pilot',
    title: 'Forking Crazy',
    description:
      'Fork head, handle, four rounded tines, and three inverted background-colored slot masks.',
  },
  {
    path: 'pilot/leafy_trail.html',
    battle: 'pilot',
    title: 'Leafy Trail',
    description:
      'Three horizontally overlapping leaf shapes (border-radius: 100px 0).',
  },
  {
    path: 'pilot/missing_slice.html',
    battle: 'pilot',
    title: 'Missing Slice',
    description:
      'Three quarter-circle pie wedges positioned via scaleX(-1) and rotate(180deg).',
  },
  {
    path: 'pilot/push_button.html',
    battle: 'pilot',
    title: 'Push Button',
    description:
      'Rectangle masked by a centered background circle and a thick-bordered inner circle.',
  },
  {
    path: 'pilot/simply_square.html',
    battle: 'pilot',
    title: 'Simply Square',
    description: 'Single 200x200px top-left square.',
  },
  {
    path: 'pilot/ups_and_downs.html',
    battle: 'pilot',
    title: 'Ups and Downs',
    description:
      'Three alternating semicircles flipped with transform: scale(1, -1).',
  },
  {
    path: 'rotate/letterb.html',
    battle: 'rotate',
    title: 'Letter B',
    description:
      'Rounded half-bowl flipped with scaleY(-1) (partial: CSS defines .a/.b/.c, markup renders one div).',
  },
  {
    path: 'rotate/lettero.html',
    battle: 'rotate',
    title: 'Letter O',
    description:
      'Single pill div with 20px border and outer/inset box-shadow for 3D depth.',
  },
  {
    path: 'spacing/raindrop.html',
    battle: 'spacing',
    title: 'Raindrop',
    description:
      'Three teardrop shapes rotated to 45deg, -45deg, and 225deg.',
  },
  {
    path: 'spacing/sunrays.html',
    battle: 'spacing',
    title: 'Sunrays',
    description:
      'Seven thin rounded bars arranged radially with explicit top/left and rotate(...).',
  },
  {
    path: 'zindex_piano.html',
    battle: 'zindex',
    title: 'Piano',
    description:
      'Dark piano base layered beneath seven white keys and five black keys in DOM paint order.',
  },
];

/**
 * Validates that a candidate path is a safe relative `.html` path within the workspace.
 * @param {unknown} value
 * @returns {boolean}
 */
function isSafeRelativeHtmlPath(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return false;
  }
  if (value.includes('..') || value.includes('\\') || value.includes(':')) {
    return false;
  }
  return SAFE_PATH_RE.test(value);
}

/**
 * Validates and freezes a solution catalog, rejecting malformed or duplicate entries.
 * @param {unknown} list
 * @returns {ReadonlyArray<{path: string, battle: string, title: string, description: string}>}
 */
function validateSolutions(list) {
  if (!Array.isArray(list) || list.length === 0) {
    throw new TypeError('SOLUTIONS must be a non-empty array.');
  }

  const seenPaths = new Set();
  const validated = list.map((item, idx) => {
    if (item === null || typeof item !== 'object' || Array.isArray(item)) {
      throw new TypeError(`Solution at index ${idx} must be a plain object.`);
    }

    const { path, battle, title, description } = item;
    if (!isSafeRelativeHtmlPath(path)) {
      throw new RangeError(`Invalid relative HTML path at index ${idx}: ${String(path)}`);
    }
    if (seenPaths.has(path)) {
      throw new RangeError(`Duplicate solution path: ${path}`);
    }
    seenPaths.add(path);

    for (const [field, val] of [
      ['battle', battle],
      ['title', title],
      ['description', description],
    ]) {
      if (typeof val !== 'string' || val.trim().length === 0) {
        throw new TypeError(`Solution "${path}" has invalid ${field}.`);
      }
    }

    return Object.freeze({
      path,
      battle: battle.trim(),
      title: title.trim(),
      description: description.trim(),
    });
  });

  return Object.freeze(validated);
}

/**
 * Computes the CSS transform scale factor for a fixed 400x300 iframe stage.
 * Returns 0 for non-positive or non-finite stage widths so CSS transforms never emit NaN/Infinity.
 * @param {number} stageWidth
 * @param {number} [baseWidth=BASE_WIDTH]
 * @returns {number}
 */
function computeIframeScale(stageWidth, baseWidth = BASE_WIDTH) {
  if (typeof baseWidth !== 'number' || !Number.isFinite(baseWidth) || baseWidth <= 0) {
    throw new RangeError(`baseWidth must be a finite positive number; got ${String(baseWidth)}`);
  }
  if (typeof stageWidth !== 'number' || !Number.isFinite(stageWidth) || stageWidth <= 0) {
    return 0;
  }
  return stageWidth / baseWidth;
}

/**
 * Counts solutions per battle name in alphabetical order.
 * @param {ReadonlyArray<{battle: string}>} solutions
 * @returns {Record<string, number>}
 */
function getBattleCounts(solutions) {
  if (!Array.isArray(solutions) || solutions.length === 0) {
    return {};
  }

  const counts = Object.create(null);
  for (const item of solutions) {
    if (item && typeof item.battle === 'string' && item.battle.trim().length > 0) {
      const key = item.battle.trim();
      counts[key] = (counts[key] || 0) + 1;
    }
  }

  const sorted = {};
  for (const key of Object.keys(counts).sort()) {
    sorted[key] = counts[key];
  }
  return sorted;
}

/**
 * Filters solutions by exact battle (or 'all') and case-insensitive substring query.
 * @param {ReadonlyArray<{path: string, battle: string, title: string, description: string}>} solutions
 * @param {{battle?: unknown, query?: unknown}} [options]
 * @returns {Array<{path: string, battle: string, title: string, description: string}>}
 */
function filterSolutions(solutions, options = {}) {
  if (!Array.isArray(solutions) || solutions.length === 0) {
    return [];
  }

  const opts = options && typeof options === 'object' ? options : {};
  const rawBattle = typeof opts.battle === 'string' ? opts.battle.trim() : 'all';
  const activeBattle = rawBattle.length === 0 ? 'all' : rawBattle;
  const normalizedQuery =
    typeof opts.query === 'string' ? opts.query.trim().toLowerCase() : '';

  return solutions.filter((item) => {
    if (!item || typeof item !== 'object') {
      return false;
    }
    if (activeBattle !== 'all' && item.battle !== activeBattle) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.battle.toLowerCase().includes(normalizedQuery) ||
      item.path.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery)
    );
  });
}

/**
 * Best-effort scrollbar suppression for same-origin iframes (e.g. position: relative targets).
 * Silently ignored under file:// where browsers treat sibling HTML files as cross-origin.
 * @param {HTMLIFrameElement} iframe
 */
function suppressIframeScrollbars(iframe) {
  try {
    const doc = iframe.contentDocument;
    if (doc && doc.documentElement) {
      doc.documentElement.style.overflow = 'hidden';
    }
  } catch {
    // Expected under file:// origin isolation; scrolling="no" handles visual clipping.
  }
}

/**
 * Creates a sandboxed 400x300 iframe pointing directly at the existing solution HTML file.
 * @param {{path: string, title: string, battle: string}} item
 * @param {{lazy?: boolean}} [opts]
 * @returns {HTMLIFrameElement}
 */
function createSolutionIframe(item, opts = {}) {
  const iframe = document.createElement('iframe');
  iframe.src = item.path;
  iframe.width = String(BASE_WIDTH);
  iframe.height = String(BASE_HEIGHT);
  iframe.setAttribute('scrolling', 'no');
  iframe.setAttribute('sandbox', 'allow-same-origin');
  iframe.loading = opts.lazy === false ? 'eager' : 'lazy';
  iframe.title = `${item.title} (${item.battle})`;
  iframe.tabIndex = -1;
  iframe.addEventListener('load', () => suppressIframeScrollbars(iframe));
  return iframe;
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const catalog = validateSolutions(SOLUTIONS);
    const battleCounts = getBattleCounts(catalog);

    const gridEl = document.getElementById('gallery-grid');
    const filtersEl = document.getElementById('battle-filters');
    const searchInputEl = document.getElementById('search-input');
    const clearSearchEl = document.getElementById('clear-search');
    const countBadgeEl = document.getElementById('result-count');
    const emptyStateEl = document.getElementById('empty-state');
    const resetFiltersEl = document.getElementById('reset-filters');

    const dialogEl = document.getElementById('inspect-dialog');
    const modalTitleEl = document.getElementById('modal-title');
    const modalBattleEl = document.getElementById('modal-battle');
    const modalDescEl = document.getElementById('modal-description');
    const modalPathEl = document.getElementById('modal-path');
    const modalRawLinkEl = document.getElementById('modal-raw-link');
    const modalStageEl = document.getElementById('modal-stage');
    const modalPrevEl = document.getElementById('modal-prev');
    const modalNextEl = document.getElementById('modal-next');
    const modalCloseEl = document.getElementById('modal-close');

    if (
      !gridEl ||
      !filtersEl ||
      !searchInputEl ||
      !clearSearchEl ||
      !countBadgeEl ||
      !emptyStateEl ||
      !resetFiltersEl ||
      !dialogEl
    ) {
      return;
    }

    const state = {
      battle: 'all',
      query: '',
      filtered: catalog.slice(),
      activeIndex: -1,
    };

    const cardByPath = new Map();

    function syncStageScale() {
      const visibleCard = gridEl.querySelector('.card:not([hidden]) .card-stage');
      if (!visibleCard) {
        return;
      }
      const width = visibleCard.getBoundingClientRect().width;
      const scale = computeIframeScale(width, BASE_WIDTH);
      if (scale > 0) {
        gridEl.style.setProperty('--stage-scale', scale.toFixed(6));
      }
    }

    function buildCard(item) {
      const card = document.createElement('article');
      card.className = 'card';
      card.dataset.path = item.path;
      card.dataset.battle = item.battle;

      const stageBtn = document.createElement('button');
      stageBtn.type = 'button';
      stageBtn.className = 'card-stage';
      stageBtn.setAttribute('aria-label', `Inspect ${item.title} at 1:1 scale`);
      stageBtn.appendChild(createSolutionIframe(item, { lazy: true }));
      stageBtn.addEventListener('click', () => openModalForPath(item.path));

      const meta = document.createElement('div');
      meta.className = 'card-meta';

      const headerRow = document.createElement('div');
      headerRow.className = 'card-header-row';

      const title = document.createElement('h2');
      title.className = 'card-title';
      title.textContent = item.title;

      const battleBadge = document.createElement('span');
      battleBadge.className = 'battle-badge';
      battleBadge.textContent = item.battle;

      headerRow.append(title, battleBadge);

      const desc = document.createElement('p');
      desc.className = 'card-desc';
      desc.textContent = item.description;

      const footerRow = document.createElement('div');
      footerRow.className = 'card-footer-row';

      const fileLink = document.createElement('a');
      fileLink.className = 'file-link';
      fileLink.href = item.path;
      fileLink.target = '_blank';
      fileLink.rel = 'noopener';
      fileLink.textContent = item.path;

      const inspectBtn = document.createElement('button');
      inspectBtn.type = 'button';
      inspectBtn.className = 'inspect-btn';
      inspectBtn.textContent = '1:1';
      inspectBtn.setAttribute('aria-label', `Open ${item.title} in 1:1 viewer`);
      inspectBtn.addEventListener('click', () => openModalForPath(item.path));

      footerRow.append(fileLink, inspectBtn);
      meta.append(headerRow, desc, footerRow);
      card.append(stageBtn, meta);
      return card;
    }

    function renderFilterPills() {
      filtersEl.replaceChildren();
      const entries = [['all', catalog.length], ...Object.entries(battleCounts)];

      for (const [battle, count] of entries) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.dataset.battle = battle;
        btn.setAttribute('aria-pressed', battle === state.battle ? 'true' : 'false');
        if (battle === state.battle) {
          btn.classList.add('is-active');
        }
        const label = battle === 'all' ? 'All' : battle;
        btn.textContent = `${label} (${count})`;
        btn.addEventListener('click', () => {
          state.battle = battle;
          updateFilterPillState();
          applyFilters();
        });
        filtersEl.appendChild(btn);
      }
    }

    function updateFilterPillState() {
      const buttons = filtersEl.querySelectorAll('.filter-pill');
      for (const btn of buttons) {
        const active = btn.dataset.battle === state.battle;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    function applyFilters() {
      state.filtered = filterSolutions(catalog, {
        battle: state.battle,
        query: state.query,
      });

      const visiblePaths = new Set(state.filtered.map((item) => item.path));
      for (const [path, card] of cardByPath.entries()) {
        card.hidden = !visiblePaths.has(path);
      }

      const total = catalog.length;
      const shown = state.filtered.length;
      countBadgeEl.textContent =
        shown === total ? `${total} visualizations` : `${shown} of ${total} visualizations`;

      emptyStateEl.hidden = shown > 0;
      clearSearchEl.hidden = state.query.length === 0;

      if (shown > 0) {
        requestAnimationFrame(syncStageScale);
      }
    }

    function renderModalContent(index) {
      if (index < 0 || index >= state.filtered.length) {
        return;
      }
      state.activeIndex = index;
      const item = state.filtered[index];

      modalTitleEl.textContent = item.title;
      modalBattleEl.textContent = item.battle;
      modalDescEl.textContent = item.description;
      modalPathEl.textContent = `${item.path} (${index + 1}/${state.filtered.length})`;
      modalRawLinkEl.href = item.path;

      modalStageEl.replaceChildren(createSolutionIframe(item, { lazy: false }));

      const hasMultiple = state.filtered.length > 1;
      modalPrevEl.disabled = !hasMultiple;
      modalNextEl.disabled = !hasMultiple;
    }

    function openModalForPath(path) {
      const idx = state.filtered.findIndex((item) => item.path === path);
      if (idx === -1) {
        return;
      }
      renderModalContent(idx);
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    }

    function stepModal(delta) {
      if (!dialogEl.open || state.filtered.length === 0) {
        return;
      }
      const len = state.filtered.length;
      const nextIdx = (state.activeIndex + delta + len) % len;
      renderModalContent(nextIdx);
    }

    // Build all cards once so iframes remain mounted and preserve load state across filter changes.
    for (const item of catalog) {
      const card = buildCard(item);
      cardByPath.set(item.path, card);
      gridEl.appendChild(card);
    }

    renderFilterPills();
    applyFilters();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => syncStageScale());
      observer.observe(gridEl);
    }
    window.addEventListener('resize', syncStageScale);

    searchInputEl.addEventListener('input', (event) => {
      state.query = event.target.value;
      applyFilters();
    });

    clearSearchEl.addEventListener('click', () => {
      state.query = '';
      searchInputEl.value = '';
      applyFilters();
      searchInputEl.focus();
    });

    resetFiltersEl.addEventListener('click', () => {
      state.battle = 'all';
      state.query = '';
      searchInputEl.value = '';
      updateFilterPillState();
      applyFilters();
    });

    modalPrevEl.addEventListener('click', () => stepModal(-1));
    modalNextEl.addEventListener('click', () => stepModal(1));
    modalCloseEl.addEventListener('click', () => dialogEl.close());

    dialogEl.addEventListener('click', (event) => {
      if (event.target === dialogEl) {
        dialogEl.close();
      }
    });

    dialogEl.addEventListener('close', () => {
      state.activeIndex = -1;
      modalStageEl.replaceChildren();
    });

    document.addEventListener('keydown', (event) => {
      if (dialogEl.open) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          stepModal(-1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          stepModal(1);
        }
        return;
      }

      if (
        event.key === '/' &&
        document.activeElement !== searchInputEl &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchInputEl.focus();
        searchInputEl.select();
      } else if (
        event.key === 'Escape' &&
        document.activeElement === searchInputEl &&
        state.query.length > 0
      ) {
        state.query = '';
        searchInputEl.value = '';
        applyFilters();
      }
    });
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    BASE_WIDTH,
    BASE_HEIGHT,
    SOLUTIONS,
    isSafeRelativeHtmlPath,
    validateSolutions,
    computeIframeScale,
    getBattleCounts,
    filterSolutions,
  };
}
