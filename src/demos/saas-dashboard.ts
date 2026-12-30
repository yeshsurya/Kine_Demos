import { animate, ripple, stagger } from 'kine';
import { createRouteProgress } from 'kine/spa';
import {
  toast,
  type KineCounterElement,
  type KineDrawerElement,
  type KineModalElement,
} from 'kine/components';

const TIMEFRAMES: Record<string, { revenue: number; users: number; latency: number; uptime: number; bars: number[] }> = {
  '7d': {
    revenue: 34280,
    users: 12490,
    latency: 13.4,
    uptime: 99.99,
    bars: [42, 65, 58, 82, 74, 91, 86, 68, 79, 95, 88, 92],
  },
  '30d': {
    revenue: 142950,
    users: 48920,
    latency: 14.8,
    uptime: 99.97,
    bars: [55, 62, 71, 68, 84, 79, 92, 87, 74, 88, 94, 98],
  },
  '90d': {
    revenue: 418620,
    users: 136400,
    latency: 15.2,
    uptime: 99.95,
    bars: [35, 48, 52, 61, 66, 72, 78, 84, 81, 89, 93, 96],
  },
};

export function mountSaasDashboard(container: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const progress = createRouteProgress({ parent: container });
  cleanups.push(() => progress.destroy());

  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:18px; position:relative">
      <div class="between">
        <div class="row">
          <button class="btn btn-sm btn-primary tf-btn" data-tf="7d">7 Days</button>
          <button class="btn btn-sm btn-ghost tf-btn" data-tf="30d">30 Days</button>
          <button class="btn btn-sm btn-ghost tf-btn" data-tf="90d">90 Days</button>
        </div>
        <div class="row">
          <button id="saas-refresh" class="btn btn-sm btn-ghost" type="button">Simulate Refetch</button>
          <button id="saas-inspector" class="btn btn-sm btn-cyan" type="button">Open Inspector</button>
          <button id="saas-deploy" class="btn btn-sm btn-primary" type="button">Deploy Release</button>
        </div>
      </div>

      <div class="grid-4" id="saas-kpis">
        <div class="kpi-card">
          <span class="muted">Net Revenue</span>
          <strong class="kpi-val"><kine-counter id="kpi-rev" to="34280" prefix="$" duration="900"></kine-counter></strong>
          <span class="kpi-delta">+18.4% vs prev</span>
        </div>
        <div class="kpi-card">
          <span class="muted">Active Users</span>
          <strong class="kpi-val"><kine-counter id="kpi-users" to="12490" duration="900"></kine-counter></strong>
          <span class="kpi-delta">+9.2% vs prev</span>
        </div>
        <div class="kpi-card">
          <span class="muted">P95 Latency</span>
          <strong class="kpi-val"><kine-counter id="kpi-lat" to="13.4" suffix="ms" decimals="1" duration="900"></kine-counter></strong>
          <span class="kpi-delta">-2.1ms faster</span>
        </div>
        <div class="kpi-card">
          <span class="muted">Edge Uptime</span>
          <strong class="kpi-val"><kine-counter id="kpi-up" to="99.99" suffix="%" decimals="2" duration="900"></kine-counter></strong>
          <span class="kpi-delta">12 regions healthy</span>
        </div>
      </div>

      <div class="card">
        <kine-tabs>
          <button slot="tab" class="tab-btn">Throughput</button>
          <button slot="tab" class="tab-btn">Deployments</button>
          <button slot="tab" class="tab-btn">Settings</button>

          <div slot="panel">
            <div class="between" style="margin-bottom:8px">
              <h3>Edge Request Throughput</h3>
              <span class="pill pill-cyan">Live Telemetry</span>
            </div>
            <div class="bar-chart" id="saas-chart"></div>
          </div>

          <div slot="panel">
            <div class="between" style="margin-bottom:12px">
              <h3>Recent Production Releases</h3>
              <kine-dropdown align="right">
                <button slot="trigger" class="btn btn-sm btn-ghost" type="button">Filter &#9662;</button>
                <button class="btn btn-sm btn-ghost" style="width:100%;justify-content:flex-start" role="menuitem" data-env="all">All Environments</button>
                <button class="btn btn-sm btn-ghost" style="width:100%;justify-content:flex-start" role="menuitem" data-env="prod">Production Only</button>
                <button class="btn btn-sm btn-ghost" style="width:100%;justify-content:flex-start" role="menuitem" data-env="preview">Preview Builds</button>
              </kine-dropdown>
            </div>
            <div id="saas-deploys"></div>
          </div>

          <div slot="panel">
            <h3>Release Safeguards</h3>
            <p class="muted">Test Kine's spring modal dialog and async promise toasts for critical full-stack actions.</p>
            <button id="saas-purge-btn" class="btn btn-sm btn-danger" type="button">Purge Global Edge Cache</button>
          </div>
        </kine-tabs>
      </div>
    </div>

    <kine-modal id="saas-modal">
      <strong slot="header" style="font-size:17px">Purge Global Edge Cache?</strong>
      <p class="muted" style="margin:0 0 16px">This will invalidate cached responses across all 12 edge PoPs immediately.</p>
      <div slot="footer" class="row" style="justify-content:flex-end">
        <button id="saas-modal-cancel" class="btn btn-sm btn-ghost" type="button">Cancel</button>
        <button id="saas-modal-confirm" class="btn btn-sm btn-danger" type="button">Confirm Purge</button>
      </div>
    </kine-modal>

    <kine-drawer id="saas-drawer" side="right">
      <strong slot="header" style="font-size:17px">Cluster Inspector</strong>
      <p class="muted">Spring slide-over drawer for deep resource inspection without leaving the current SPA route.</p>
      <div class="kpi-card" style="margin-top:12px">
        <span class="muted">Primary Cluster</span>
        <strong style="display:block; margin-top:4px">us-east-1 &middot; 16 Workers</strong>
      </div>
      <div class="kpi-card" style="margin-top:10px">
        <span class="muted">Memory Headroom</span>
        <strong style="display:block; margin-top:4px; color:#6ee7b7">72% Available</strong>
      </div>
    </kine-drawer>
  `;

  // Stagger KPI cards on mount
  animate(container.querySelectorAll('.kpi-card'), { opacity: [0, 1], y: [16, 0] }, {
    spring: 'snappy',
    delay: stagger(55),
  });

  // Ripple on primary buttons
  container.querySelectorAll<HTMLElement>('.btn-primary, .btn-cyan').forEach((b) => {
    cleanups.push(ripple(b));
  });

  const chartEl = container.querySelector('#saas-chart') as HTMLElement;
  const deploysEl = container.querySelector('#saas-deploys') as HTMLElement;

  const renderChart = (bars: number[]) => {
    chartEl.innerHTML = bars.map((h) => `<div class="chart-bar" style="height:${h}%"></div>`).join('');
    animate(chartEl.querySelectorAll('.chart-bar'), { scaleY: [0.05, 1], opacity: [0.3, 1] }, {
      spring: 'snappy',
      delay: stagger(32),
    });
  };

  const deployItems = [
    { id: '#421', commit: 'feat: velocity-preserving spring handoff', env: 'prod', time: '2m ago', status: 'Live' },
    { id: '#420', commit: 'perf: tree-shakeable ESM subpath exports', env: 'prod', time: '1h ago', status: 'Live' },
    { id: '#419', commit: 'fix: command palette keyboard focus trap', env: 'preview', time: '3h ago', status: 'Preview' },
  ];

  const renderDeploys = (filter = 'all', loading = false) => {
    if (loading) {
      deploysEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:10px">
          <kine-skeleton variant="rect" height="48px"></kine-skeleton>
          <kine-skeleton variant="rect" height="48px"></kine-skeleton>
          <kine-skeleton variant="rect" height="48px"></kine-skeleton>
        </div>
      `;
      return;
    }
    const list = filter === 'all' ? deployItems : deployItems.filter((d) => d.env === filter);
    deploysEl.innerHTML = list
      .map(
        (d) => `
        <div class="deploy-row">
          <div>
            <strong>${d.id}</strong> <span class="muted">${d.commit}</span>
          </div>
          <div class="row">
            <span class="pill ${d.env === 'prod' ? 'pill-green' : 'pill-amber'}">${d.status}</span>
            <span class="muted">${d.time}</span>
          </div>
        </div>`
      )
      .join('');
    animate(deploysEl.querySelectorAll('.deploy-row'), { opacity: [0, 1], x: [-12, 0] }, {
      duration: 280,
      delay: stagger(45),
    });
  };

  renderChart(TIMEFRAMES['7d'].bars);
  renderDeploys();

  // Timeframe switching updates counters + re-animates bars
  container.querySelectorAll<HTMLButtonElement>('.tf-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tf = btn.dataset.tf ?? '7d';
      const data = TIMEFRAMES[tf];
      container.querySelectorAll('.tf-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-ghost', b !== btn);
      });
      (container.querySelector('#kpi-rev') as KineCounterElement).setAttribute('to', String(data.revenue));
      (container.querySelector('#kpi-users') as KineCounterElement).setAttribute('to', String(data.users));
      (container.querySelector('#kpi-lat') as KineCounterElement).setAttribute('to', String(data.latency));
      (container.querySelector('#kpi-up') as KineCounterElement).setAttribute('to', String(data.uptime));
      renderChart(data.bars);
    });
  });

  // Dropdown filter
  container.querySelectorAll<HTMLButtonElement>('[data-env]').forEach((btn) => {
    btn.addEventListener('click', () => renderDeploys(btn.dataset.env ?? 'all'));
  });

  // Simulated refetch with skeleton shimmer + top progress bar
  container.querySelector('#saas-refresh')?.addEventListener('click', () => {
    progress.start();
    renderDeploys('all', true);
    setTimeout(async () => {
      renderDeploys('all', false);
      await progress.done();
      toast.info('Telemetry synced', 'Fetched latest metrics from edge.');
    }, 850);
  });

  // Trigger deploy promise toast
  let buildNum = 421;
  container.querySelector('#saas-deploy')?.addEventListener('click', () => {
    progress.start();
    const next = ++buildNum;
    toast
      .promise(
        new Promise<string>((res) => setTimeout(() => res(`Release #${next} live globally`), 1100)),
        {
          loading: `Deploying release #${next}...`,
          success: (msg) => msg,
          error: 'Deploy failed',
        }
      )
      .then(() => {
        deployItems.unshift({
          id: `#${next}`,
          commit: 'chore: automated production rollout',
          env: 'prod',
          time: 'just now',
          status: 'Live',
        });
        renderDeploys();
        progress.done();
      });
  });

  // Modal & Drawer controls
  const modal = container.querySelector('#saas-modal') as KineModalElement;
  const drawer = container.querySelector('#saas-drawer') as KineDrawerElement;

  container.querySelector('#saas-inspector')?.addEventListener('click', () => drawer.open());
  container.querySelector('#saas-purge-btn')?.addEventListener('click', () => modal.open());
  container.querySelector('#saas-modal-cancel')?.addEventListener('click', () => modal.close());
  container.querySelector('#saas-modal-confirm')?.addEventListener('click', () => {
    modal.close();
    toast.success('Edge cache purged', 'All 12 edge regions invalidated in 42ms.');
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
