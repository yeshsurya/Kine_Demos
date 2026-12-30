import { stagger, timeline } from 'kine';

export function mountTimelineDirector(container: HTMLElement): () => void {
  container.innerHTML = `
    <div class="card">
      <div class="between" style="margin-bottom:14px">
        <div>
          <h3>Choreographed Hero Sequence</h3>
          <p class="muted" style="margin:0">Multi-track timeline with overlapping offsets (<code>-=200</code>), named labels, and center stagger.</p>
        </div>
        <span class="pill pill-cyan" id="td-time">0ms / 0ms</span>
      </div>

      <div class="director-stage">
        <div class="stage-ring" id="td-ring-1"></div>
        <div class="stage-ring" id="td-ring-2" style="width:300px;height:300px;border-color:rgba(34,211,238,0.35)"></div>
        <span class="pill pill-green" id="td-badge" style="z-index:2">RELEASE 1.0</span>
        <h2 id="td-heading" style="margin:0;font-size:34px;letter-spacing:-0.03em;z-index:2">Kinetic Precision</h2>
        <div class="stage-chips">
          <div class="stage-chip">Springs</div>
          <div class="stage-chip">Timelines</div>
          <div class="stage-chip">FLIP</div>
          <div class="stage-chip">SPA Ready</div>
        </div>
      </div>

      <div class="row" style="margin-top:16px">
        <button id="td-play" class="btn btn-sm btn-primary" type="button">Play</button>
        <button id="td-pause" class="btn btn-sm btn-ghost" type="button">Pause</button>
        <button id="td-reverse" class="btn btn-sm btn-ghost" type="button">Reverse</button>
        <button id="td-restart" class="btn btn-sm btn-cyan" type="button">Restart</button>
        <input id="td-scrub" type="range" min="0" max="1000" value="0" style="flex:1;accent-color:var(--accent)" aria-label="Scrub timeline" />
      </div>

      <div class="tracks-viz" id="td-tracks">
        <div class="track-row">
          <span>Orbital Rings</span>
          <div class="track-lane"><div class="track-clip" style="left:0%;width:52%"></div></div>
        </div>
        <div class="track-row">
          <span>Badge Pill</span>
          <div class="track-lane"><div class="track-clip" style="left:16%;width:32%"></div></div>
        </div>
        <div class="track-row">
          <span>Hero Title</span>
          <div class="track-lane"><div class="track-clip" style="left:28%;width:38%"></div></div>
        </div>
        <div class="track-row">
          <span>Stagger Chips</span>
          <div class="track-lane"><div class="track-clip" style="left:45%;width:55%"></div></div>
        </div>
        <div id="td-playhead" style="position:absolute;top:8px;bottom:8px;left:124px;width:2px;background:#34d399;pointer-events:none;box-shadow:0 0 8px #34d399"></div>
      </div>
    </div>
  `;

  const scrub = container.querySelector('#td-scrub') as HTMLInputElement;
  const timeEl = container.querySelector('#td-time') as HTMLElement;
  const playhead = container.querySelector('#td-playhead') as HTMLElement;
  const tracksViz = container.querySelector('#td-tracks') as HTMLElement;

  const updateReadout = (progress: number) => {
    scrub.value = String(Math.round(progress * 1000));
    const total = Math.round(seq.duration);
    timeEl.textContent = `${Math.round(progress * total)}ms / ${total}ms`;
    const lane = tracksViz.querySelector('.track-lane') as HTMLElement | null;
    if (lane) {
      const startX = lane.offsetLeft;
      const width = lane.offsetWidth;
      playhead.style.left = `${startX + progress * width}px`;
    }
  };

  const seq = timeline({
    onUpdate: updateReadout,
  })
    .add(
      container.querySelector('#td-ring-1'),
      { scale: [0.3, 1], opacity: [0, 0.9], rotate: [-45, 0] },
      { duration: 600, easing: 'easeOutExpo' }
    )
    .add(
      container.querySelector('#td-ring-2'),
      { scale: [0.2, 1], opacity: [0, 0.7], rotate: [55, 0] },
      { duration: 650, easing: 'easeOutExpo' },
      '<'
    )
    .add(
      container.querySelector('#td-badge'),
      { y: [-18, 0], opacity: [0, 1], scale: [0.85, 1] },
      { duration: 360, easing: 'easeOutBack' },
      220
    )
    .add(
      container.querySelector('#td-heading'),
      { y: [26, 0], opacity: [0, 1], letterSpacing: ['0.14em', '-0.03em'] },
      { duration: 480, easing: 'easeOutExpo' },
      360
    )
    .label('chips', 560)
    .add(
      container.querySelectorAll('.stage-chip'),
      { y: [24, 0], opacity: [0, 1], scale: [0.88, 1] },
      { duration: 420, delay: stagger(75, { from: 'center' }), easing: 'easeOutBack' },
      'chips'
    );

  seq.play();

  container.querySelector('#td-play')?.addEventListener('click', () => seq.play());
  container.querySelector('#td-pause')?.addEventListener('click', () => seq.pause());
  container.querySelector('#td-reverse')?.addEventListener('click', () => seq.reverse());
  container.querySelector('#td-restart')?.addEventListener('click', () => {
    seq.seek(0, true);
    seq.play();
  });

  scrub.addEventListener('input', () => {
    seq.pause();
    seq.seek(Number(scrub.value) / 1000, true);
  });

  return () => {
    seq.cancel();
  };
}
