import {
  animate,
  draggable,
  sampleSpring,
  SPRING_PRESETS,
  type SpringPreset,
} from 'kine';
import { toast } from 'kine/components';

export function mountPhysicsLab(container: HTMLElement): () => void {
  let stiffness = 260;
  let damping = 18;
  let mass = 1;

  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="between" style="margin-bottom:10px">
          <div>
            <h3>Interactive Retargeting Arena</h3>
            <p class="muted" style="margin:0">Click anywhere inside the arena (rapidly!) or drag &amp; fling the orb.</p>
          </div>
          <button id="pl-center" class="btn btn-sm btn-ghost" type="button">Center</button>
        </div>

        <div class="physics-arena" id="pl-arena">
          <div class="physics-orb" id="pl-orb">ORB</div>
        </div>

        <div style="margin-top:16px">
          <div class="between" style="margin-bottom:8px">
            <strong style="font-size:13px">Live Analytical Response Curve</strong>
            <span id="pl-duration" class="pill pill-cyan">~640ms</span>
          </div>
          <svg id="pl-curve" viewBox="0 0 420 120" width="100%" height="120" style="background:#090c14;border:1px solid var(--border);border-radius:10px"></svg>
        </div>
      </div>

      <div class="card">
        <h3>Spring Parameters</h3>
        <p class="muted" style="margin-top:0">Tune physical constants or pick a preset to inspect overshoot and settling time.</p>

        <div class="row" style="margin-bottom:16px" id="pl-presets">
          ${Object.keys(SPRING_PRESETS)
            .map((p) => `<button class="btn btn-sm btn-ghost" data-preset="${p}" type="button">${p}</button>`)
            .join('')}
        </div>

        <label class="slider-field">
          <div class="between"><span>Stiffness (tension)</span><strong id="val-stiffness">260</strong></div>
          <input id="in-stiffness" type="range" min="40" max="700" value="260" />
        </label>

        <label class="slider-field">
          <div class="between"><span>Damping (friction)</span><strong id="val-damping">18</strong></div>
          <input id="in-damping" type="range" min="4" max="60" value="18" />
        </label>

        <label class="slider-field">
          <div class="between"><span>Mass (inertia)</span><strong id="val-mass">1.0</strong></div>
          <input id="in-mass" type="range" min="0.4" max="3" step="0.1" value="1" />
        </label>

        <div class="between" style="margin:14px 0 8px">
          <strong style="font-size:13px">Generated Code</strong>
          <button id="pl-copy" class="btn btn-sm btn-cyan" type="button">Copy Snippet</button>
        </div>
        <pre class="code-box" id="pl-code"></pre>
      </div>
    </div>
  `;

  const arena = container.querySelector('#pl-arena') as HTMLElement;
  const orb = container.querySelector('#pl-orb') as HTMLElement;
  const svg = container.querySelector('#pl-curve') as SVGSVGElement;
  const codeBox = container.querySelector('#pl-code') as HTMLElement;
  const durationBadge = container.querySelector('#pl-duration') as HTMLElement;

  const inStiffness = container.querySelector('#in-stiffness') as HTMLInputElement;
  const inDamping = container.querySelector('#in-damping') as HTMLInputElement;
  const inMass = container.querySelector('#in-mass') as HTMLInputElement;
  const valStiffness = container.querySelector('#val-stiffness') as HTMLElement;
  const valDamping = container.querySelector('#val-damping') as HTMLElement;
  const valMass = container.querySelector('#val-mass') as HTMLElement;

  const getConfig = () => ({ stiffness, damping, mass });

  const renderCurveAndCode = () => {
    valStiffness.textContent = String(stiffness);
    valDamping.textContent = String(damping);
    valMass.textContent = mass.toFixed(1);

    const samples = sampleSpring(0, 1, getConfig(), 60);
    const estMs = Math.round((samples.length / 60) * 1000);
    durationBadge.textContent = `~${estMs}ms settle`;

    const w = 420;
    const h = 120;
    const padX = 14;
    const padTop = 24;
    const padBot = 16;
    const targetY = padTop + 26;
    const startY = h - padBot;
    const spanY = startY - targetY;

    const pts = samples.map((v, i) => {
      const x = padX + (i / Math.max(1, samples.length - 1)) * (w - padX * 2);
      const y = startY - v * spanY;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    svg.innerHTML = `
      <line x1="${padX}" y1="${targetY}" x2="${w - padX}" y2="${targetY}" stroke="rgba(34,211,238,0.35)" stroke-dasharray="4 4" />
      <polyline fill="none" stroke="url(#kineCurveGrad)" stroke-width="2.5" points="${pts.join(' ')}" />
      <defs>
        <linearGradient id="kineCurveGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#818cf8" />
          <stop offset="100%" stop-color="#22d3ee" />
        </linearGradient>
      </defs>
    `;

    codeBox.textContent = `animate(element, { x: 160, y: 0 }, {\n  spring: { stiffness: ${stiffness}, damping: ${damping}, mass: ${mass} }\n});`;
  };

  renderCurveAndCode();

  // Click anywhere in arena to retarget orb mid-flight
  arena.addEventListener('pointerdown', (e) => {
    if (e.target === orb) return;
    const rect = arena.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const targetX = e.clientX - rect.left - cx;
    const targetY = e.clientY - rect.top - cy;
    animate(orb, { x: targetX, y: targetY, rotate: targetX * 0.12 }, { spring: getConfig() });
  });

  const cleanupDrag = draggable(orb, {
    snapBack: false,
    onDragEnd: ({ x, y }) => {
      animate(orb, { x: x * 0.85, y: y * 0.85, rotate: 0 }, { spring: getConfig() });
    },
  });

  container.querySelector('#pl-center')?.addEventListener('click', () => {
    animate(orb, { x: 0, y: 0, rotate: 0 }, { spring: getConfig() });
  });

  [inStiffness, inDamping, inMass].forEach((input) => {
    input.addEventListener('input', () => {
      stiffness = Number(inStiffness.value);
      damping = Number(inDamping.value);
      mass = Number(inMass.value);
      renderCurveAndCode();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('#pl-presets button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.preset as SpringPreset;
      const preset = SPRING_PRESETS[name];
      if (!preset) return;
      stiffness = preset.stiffness;
      damping = preset.damping;
      mass = preset.mass;
      inStiffness.value = String(stiffness);
      inDamping.value = String(damping);
      inMass.value = String(mass);
      renderCurveAndCode();
      animate(orb, { x: 0, y: 0, scale: [1.18, 1], rotate: [16, 0] }, { spring: getConfig() });
    });
  });

  container.querySelector('#pl-copy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(codeBox.textContent ?? '');
      toast.success('Copied!', 'Spring config copied to clipboard.');
    } catch {
      toast.info('Snippet ready', 'Select and copy the spring config from the box.');
    }
  });

  return () => {
    cleanupDrag();
  };
}
