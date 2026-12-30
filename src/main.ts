import { configure } from 'kine';
import { createRouteProgress, createRouteTransition, type TransitionPresetName } from 'kine/spa';
import { toast, type KineCommandElement } from 'kine/components';

import type { DemoDefinition } from './demos/types';
import { mountSaasDashboard } from './demos/saas-dashboard';
import { mountKanbanFlip } from './demos/kanban-flip';
import { mountPhysicsLab } from './demos/physics-lab';
import { mountStorefront } from './demos/storefront';
import { mountTimelineDirector } from './demos/timeline-director';
import { mountScrollStory } from './demos/scroll-story';

const DEMOS: DemoDefinition[] = [
  {
    id: 'saas',
    number: '01',
    title: 'SaaS Command Center',
    shortDesc: 'KPI counters, sliding tabs, skeletons, drawer & promise toasts',
    mount: mountSaasDashboard,
  },
  {
    id: 'kanban',
    number: '02',
    title: 'Kanban FLIP Board',
    shortDesc: 'Cross-column FLIP layout spring reflow & optimistic tasks',
    mount: mountKanbanFlip,
  },
  {
    id: 'physics',
    number: '03',
    title: 'Spring Physics Lab',
    shortDesc: 'Live analytical curve plotter & velocity retargeting arena',
    mount: mountPhysicsLab,
  },
  {
    id: 'storefront',
    number: '04',
    title: 'Storefront & Bag Sheet',
    shortDesc: '3D glare tilt cards, FLIP filters, quick-view modal & cart',
    mount: mountStorefront,
  },
  {
    id: 'timeline',
    number: '05',
    title: 'Timeline Motion Director',
    shortDesc: 'Multi-track choreography with playhead & live scrubbing',
    mount: mountTimelineDirector,
  },
  {
    id: 'scroll',
    number: '06',
    title: 'Scroll Story & Parallax',
    shortDesc: 'Nested scroll progress, parallax depth, accordion & magnetic CTA',
    mount: mountScrollStory,
  },
];

const navEl = document.getElementById('demo-nav')!;
const outletEl = document.getElementById('demo-outlet')!;
const eyebrowEl = document.getElementById('demo-eyebrow')!;
const titleEl = document.getElementById('demo-title')!;
const transitionSelect = document.getElementById('transition-select') as HTMLSelectElement;
const slowmoToggle = document.getElementById('slowmo-toggle') as HTMLInputElement;
const cmdEl = document.getElementById('studio-command') as KineCommandElement;

const topLoader = createRouteProgress();
const router = createRouteTransition(outletEl, { preset: 'fade-up' });

let activeDemoId = DEMOS[0].id;
let activeCleanup: (() => void) | null = null;

// Build sidebar navigation
navEl.innerHTML = DEMOS.map(
  (d) => `
  <button class="nav-item" type="button" data-demo="${d.id}" data-active="${d.id === activeDemoId}">
    <span class="nav-num">${d.number}</span>
    <div>
      <strong>${d.title}</strong>
      <span class="nav-desc">${d.shortDesc}</span>
    </div>
  </button>`
).join('');

async function loadDemo(id: string, animated = true) {
  const demo = DEMOS.find((d) => d.id === id) ?? DEMOS[0];
  activeDemoId = demo.id;
  window.location.hash = demo.id;

  navEl.querySelectorAll<HTMLButtonElement>('.nav-item').forEach((btn) => {
    btn.setAttribute('data-active', String(btn.dataset.demo === demo.id));
  });

  eyebrowEl.textContent = `DEMO ${demo.number} / 0${DEMOS.length}`;
  titleEl.textContent = demo.title;

  const render = () => {
    activeCleanup?.();
    activeCleanup = null;
    outletEl.innerHTML = '';
    activeCleanup = demo.mount(outletEl);
  };

  if (animated) {
    topLoader.start();
    const preset = (transitionSelect.value as TransitionPresetName) || 'fade-up';
    await router.navigate(render, { preset });
    await topLoader.done();
  } else {
    render();
  }
}

navEl.querySelectorAll<HTMLButtonElement>('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.demo!;
    if (id !== activeDemoId) loadDemo(id, true);
  });
});

document.getElementById('replay-demo-btn')?.addEventListener('click', () => {
  loadDemo(activeDemoId, true);
});

slowmoToggle.addEventListener('change', () => {
  const slow = slowmoToggle.checked;
  configure({ timeScale: slow ? 0.35 : 1 });
  toast.info(slow ? 'Slow-motion enabled (0.35x)' : 'Normal playback speed (1.0x)');
});

// Wire Command Palette (Ctrl+K / Cmd+K)
cmdEl.items = [
  ...DEMOS.map((d) => ({
    id: `demo-${d.id}`,
    label: `${d.number} · ${d.title}`,
    group: 'Switch Demo',
    keywords: [d.id, d.shortDesc],
    onSelect: () => loadDemo(d.id, true),
  })),
  {
    id: 'toggle-slowmo',
    label: 'Toggle Slow-Motion Debugging (0.35x)',
    group: 'Studio Controls',
    shortcut: 'S',
    onSelect: () => {
      slowmoToggle.checked = !slowmoToggle.checked;
      slowmoToggle.dispatchEvent(new Event('change'));
    },
  },
  {
    id: 'replay-view',
    label: 'Replay Current Demo View',
    group: 'Studio Controls',
    shortcut: 'R',
    onSelect: () => loadDemo(activeDemoId, true),
  },
];

document.getElementById('global-cmd-btn')?.addEventListener('click', () => cmdEl.open());

// Support deep links via URL hash (e.g. #kanban, #physics)
const initialHash = window.location.hash.replace('#', '');
const initialDemo = DEMOS.some((d) => d.id === initialHash) ? initialHash : DEMOS[0].id;
loadDemo(initialDemo, false);
