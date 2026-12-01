import './styles/main.css';
import { FEATURES } from './data/features.js';
import {
  DELUXE_COLORS,
  FREE_PERKS,
  DELUXE_PERKS,
  DELUXE_PLANS,
  APP_UPDATES,
} from './data/content.js';
import { BoardScene } from './scene/BoardScene.js';

const DIE_FACES = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function initApp() {
  const header = document.getElementById('site-header');
  const stage = document.getElementById('accueil');
  const stagePin = document.getElementById('stage-pin');
  const canvas = document.getElementById('board-canvas');
  const fallback = document.getElementById('webgl-fallback');
  const boardHint = document.getElementById('board-hint');

  const heroCopy = document.querySelector('.hero-copy');
  const featureCard = document.getElementById('feature-card');
  const featureStep = document.getElementById('feature-step');
  const featureTitle = document.getElementById('feature-title');
  const featureDesc = document.getElementById('feature-desc');
  const featureVisual = document.getElementById('feature-visual');
  const featureImg = document.getElementById('feature-img');
  const featureHeart = document.getElementById('feature-heart');

  const btnRoll = document.getElementById('btn-roll');
  const uiDie = document.getElementById('ui-die');
  const rollStatus = document.getElementById('roll-status');
  const heroRollTrigger = document.getElementById('hero-roll-trigger');
  const btnPrev = document.getElementById('btn-prev-tile');
  const btnNext = document.getElementById('btn-next-tile');
  const tileDotsWrap = document.getElementById('tile-dots');

  let currentTile = 0;
  let scene = null;
  let hasInteracted = false;
  let desktopScrollProgress = 0;

  // Build 8 quick-jump buttons in the card
  const dotButtons = FEATURES.map((feat, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile-dot';
    btn.role = 'tab';
    btn.textContent = String(feat.step);
    btn.title = feat.name;
    btn.setAttribute('aria-label', `Case ${feat.step} : ${feat.name}`);
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.style.setProperty('--dot-color', feat.hex);
    btn.style.setProperty('--dot-ink', feat.inkHex);
    btn.addEventListener('click', () => {
      markInteracted();
      if (scene) {
        scene.jumpToTile(idx, false);
      } else {
        renderFeature(idx);
      }
    });
    tileDotsWrap.appendChild(btn);
    return btn;
  });

  function setUiDieFace(value) {
    const pips = uiDie.children;
    const on = DIE_FACES[value] || DIE_FACES[5];
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('is-on', on.includes(i));
    }
  }

  function markInteracted() {
    if (hasInteracted) return;
    hasInteracted = true;
    boardHint.classList.add('is-faded');
  }

  function ensureExplorerVisible() {
    if (window.innerWidth >= 960) {
      if (desktopScrollProgress < 0.72) {
        const targetY = stage.offsetTop + (stage.offsetHeight - window.innerHeight) * 0.88;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
      return;
    }

    // On mobile, scroll just enough so the Feature Card below the 3D board is comfortably visible
    const rect = featureCard.getBoundingClientRect();
    if (rect.top > window.innerHeight - 160 || rect.bottom < 80) {
      featureCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function renderFeature(index, isIntermediateStep = false) {
    currentTile = index;
    const feat = FEATURES[index];

    featureCard.dataset.color = feat.colorKey;
    featureStep.textContent = `Case ${feat.step} / 8 · ${feat.tag}`;
    featureTitle.textContent = feat.name;
    featureDesc.textContent = feat.description;

    dotButtons.forEach((btn, i) => {
      btn.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });

    if (isIntermediateStep) return;

    if (feat.screenshot) {
      featureHeart.hidden = true;
      featureImg.hidden = false;
      const cropY = feat.cropY || 0;
      if (featureImg.getAttribute('src') !== feat.screenshot) {
        featureVisual.classList.add('is-swapping');
        window.setTimeout(() => {
          featureImg.src = feat.screenshot;
          featureImg.alt = feat.alt;
          featureVisual.style.setProperty('--crop-y', `${cropY}%`);
          featureVisual.classList.remove('is-swapping');
        }, 120);
      } else {
        featureVisual.style.setProperty('--crop-y', `${cropY}%`);
      }
    } else {
      featureImg.hidden = true;
      featureHeart.hidden = false;
    }
  }

  function triggerRoll() {
    markInteracted();
    ensureExplorerVisible();
    if (scene) {
      scene.rollDie();
      return;
    }

    // Fallback roll if WebGL isn't available
    btnRoll.disabled = true;
    uiDie.classList.add('is-rolling');
    rollStatus.textContent = 'Le dé roule…';
    const rolled = 1 + Math.floor(Math.random() * 6);
    window.setTimeout(() => {
      uiDie.classList.remove('is-rolling');
      setUiDieFace(rolled);
      const next = (currentTile + rolled) % FEATURES.length;
      renderFeature(next);
      rollStatus.textContent = `${rolled} ! Case « ${FEATURES[next].name} »`;
      btnRoll.disabled = false;
    }, 520);
  }

  // Render Édition Deluxe & App Updates sections from src/data/content.js
  function renderEditorialSections() {
    const freeList = document.getElementById('deluxe-free-list');
    if (freeList) {
      FREE_PERKS.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        freeList.appendChild(li);
      });
    }

    const deluxeList = document.getElementById('deluxe-perks-list');
    if (deluxeList) {
      DELUXE_PERKS.forEach(({ title, detail }) => {
        const li = document.createElement('li');
        const strong = document.createElement('strong');
        strong.textContent = title;
        const span = document.createElement('span');
        span.textContent = detail;
        li.append(strong, span);
        deluxeList.appendChild(li);
      });
    }

    const plansWrap = document.getElementById('deluxe-plans');
    if (plansWrap) {
      DELUXE_PLANS.forEach((plan) => {
        const card = document.createElement('div');
        card.className = `offer-pill${plan.featured ? ' offer-pill--featured' : ''}`;
        card.innerHTML = `
          <span class="offer-label">${plan.label}</span>
          <strong class="offer-price">${plan.price}</strong>
          <span class="offer-unit">${plan.unit}</span>
          <small class="offer-note">${plan.note}</small>
        `;
        plansWrap.appendChild(card);
      });
    }

    const swatchesWrap = document.getElementById('deluxe-swatches');
    const swatchCaption = document.getElementById('swatch-caption');
    if (swatchesWrap && swatchCaption) {
      const swatchBtns = DELUXE_COLORS.map((c, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'swatch-btn';
        btn.role = 'radio';
        btn.setAttribute('aria-checked', idx === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', c.label);
        btn.title = c.label;
        btn.style.setProperty('--swatch', c.hex);
        btn.addEventListener('click', () => {
          swatchBtns.forEach((b, i) => b.setAttribute('aria-checked', i === idx ? 'true' : 'false'));
          if (scene) {
            scene.setPawnColor(c.hex, c.rimHex || null);
          }
          swatchCaption.textContent = c.isDefault
            ? 'Violet (par défaut) — appliqué sur le pion 3D'
            : `${c.label} (Édition Deluxe) — appliqué sur le pion 3D`;
        });
        swatchesWrap.appendChild(btn);
        return btn;
      });
    }

    const updatesGrid = document.getElementById('updates-grid');
    if (updatesGrid) {
      APP_UPDATES.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'update-card';
        li.innerHTML = `
          <div class="update-meta">
            <span class="update-version">v${item.version}</span>
            <span class="update-tag">${item.tag}</span>
          </div>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
        `;
        updatesGrid.appendChild(li);
      });
    }
  }

  renderEditorialSections();

  // Initialize Three.js scene with graceful fallback
  try {
    scene = new BoardScene(canvas, {
      onInteract: () => {
        markInteracted();
      },
      onTilePreview: (idx) => {
        renderFeature(idx, false);
        rollStatus.textContent = `Déposer sur « ${FEATURES[idx].name} »`;
      },
      onRollStart: () => {
        markInteracted();
        ensureExplorerVisible();
        btnRoll.disabled = true;
        uiDie.classList.add('is-rolling');
        rollStatus.textContent = 'Le dé roule sur le plateau…';
      },
      onRollResult: (rolled) => {
        uiDie.classList.remove('is-rolling');
        setUiDieFace(rolled);
        rollStatus.textContent = `Tu fais ${rolled} ! Le pion avance…`;
      },
      onTileChange: (idx, isIntermediate, shouldReveal = false) => {
        renderFeature(idx, isIntermediate);
        if (!isIntermediate) {
          rollStatus.textContent = `Case ${idx + 1} · ${FEATURES[idx].name}`;
        }
        if (shouldReveal) {
          ensureExplorerVisible();
        }
      },
      onRollComplete: (idx) => {
        btnRoll.disabled = false;
        rollStatus.textContent = `Case ${idx + 1} · ${FEATURES[idx].name}`;
      },
    });
  } catch (err) {
    console.warn('WebGL indisponible, affichage du plateau statique.', err);
    canvas.hidden = true;
    boardHint.hidden = true;
    fallback.hidden = false;
  }

  // Controls wiring
  btnRoll.addEventListener('click', triggerRoll);

  heroRollTrigger.addEventListener('click', () => {
    triggerRoll();
  });

  btnPrev.addEventListener('click', () => {
    markInteracted();
    const prev = (currentTile - 1 + FEATURES.length) % FEATURES.length;
    if (scene) scene.jumpToTile(prev, false);
    else renderFeature(prev);
  });

  btnNext.addEventListener('click', () => {
    markInteracted();
    const next = (currentTile + 1) % FEATURES.length;
    if (scene) scene.jumpToTile(next, false);
    else renderFeature(next);
  });

  // Smooth anchor scroll to explorer state on desktop
  document.querySelectorAll('a[href="#explorer"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth >= 960) {
        e.preventDefault();
        const targetY = stage.offsetTop + (stage.offsetHeight - window.innerHeight) * 0.88;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  // Scroll choreography: header frosted state + desktop sticky hero -> explorer crossfade
  let ticking = false;
  function updateOnScroll() {
    ticking = false;
    const scrollY = window.scrollY;
    header.classList.toggle('is-scrolled', scrollY > 18);

    if (window.innerWidth < 960) {
      heroCopy.style.removeProperty('opacity');
      heroCopy.style.removeProperty('transform');
      heroCopy.style.removeProperty('visibility');
      featureCard.style.removeProperty('opacity');
      featureCard.style.removeProperty('transform');
      featureCard.style.removeProperty('visibility');
      if (scene) scene.setScrollProgress(0);
      return;
    }

    const range = Math.max(1, stage.offsetHeight - stagePin.offsetHeight);
    const raw = clamp((scrollY - stage.offsetTop) / range, 0, 1);
    desktopScrollProgress = raw;

    if (scene) {
      scene.setScrollProgress(raw);
    }

    // Hero copy glides gently upward and fades between 0.04 and 0.44
    const heroFade = clamp(1 - (raw - 0.04) / 0.38, 0, 1);
    heroCopy.style.opacity = heroFade.toFixed(3);
    heroCopy.style.transform = `translateY(${(-raw * 72).toFixed(1)}px)`;
    heroCopy.style.visibility = heroFade <= 0.01 ? 'hidden' : 'visible';

    // Feature explorer card glides into place between 0.38 and 0.78
    const cardReveal = clamp((raw - 0.36) / 0.38, 0, 1);
    featureCard.style.opacity = cardReveal.toFixed(3);
    featureCard.style.transform = `translateY(${((1 - cardReveal) * 38).toFixed(1)}px)`;
    featureCard.style.visibility = cardReveal <= 0.01 ? 'hidden' : 'visible';
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }

  setUiDieFace(5);
  renderFeature(0);
  updateOnScroll();

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
}

initApp();
