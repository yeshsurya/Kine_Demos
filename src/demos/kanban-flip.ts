import { flip } from 'kine';
import { animateEnter, animateExit } from 'kine/spa';
import { toast } from 'kine/components';

interface Task {
  id: number;
  title: string;
  tag: 'Frontend' | 'Backend' | 'Infra';
  col: 'backlog' | 'progress' | 'done';
}

const COLUMNS: Array<{ id: Task['col']; title: string; badgeClass: string }> = [
  { id: 'backlog', title: 'Backlog', badgeClass: 'pill-amber' },
  { id: 'progress', title: 'In Progress', badgeClass: 'pill-cyan' },
  { id: 'done', title: 'Shipped', badgeClass: 'pill-green' },
];

export function mountKanbanFlip(container: HTMLElement): () => void {
  let nextId = 7;
  let activeFilter: 'All' | Task['tag'] = 'All';

  const tasks: Task[] = [
    { id: 1, title: 'Design OAuth PKCE flow', tag: 'Backend', col: 'backlog' },
    { id: 2, title: 'Add spring-driven sidebar', tag: 'Frontend', col: 'backlog' },
    { id: 3, title: 'Edge rate-limiter middleware', tag: 'Infra', col: 'progress' },
    { id: 4, title: 'FLIP list reordering engine', tag: 'Frontend', col: 'progress' },
    { id: 5, title: 'Zero-downtime DB migration', tag: 'Backend', col: 'done' },
    { id: 6, title: 'CDN Brotli asset pipeline', tag: 'Infra', col: 'done' },
  ];

  container.innerHTML = `
    <div>
      <div class="card">
        <div class="between">
          <div class="row" id="kb-filters">
            <span class="muted">Filter:</span>
            <button class="btn btn-sm btn-primary" data-tag="All">All</button>
            <button class="btn btn-sm btn-ghost" data-tag="Frontend">Frontend</button>
            <button class="btn btn-sm btn-ghost" data-tag="Backend">Backend</button>
            <button class="btn btn-sm btn-ghost" data-tag="Infra">Infra</button>
          </div>
          <form id="kb-add-form" class="row">
            <input id="kb-input" class="text-input" type="text" placeholder="New task title..." required />
            <select id="kb-tag" class="select-input">
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Infra">Infra</option>
            </select>
            <button class="btn btn-sm btn-primary" type="submit">+ Add Task</button>
          </form>
        </div>
      </div>

      <div class="kanban-board">
        ${COLUMNS.map(
          (c) => `
          <section class="kanban-col" data-col="${c.id}">
            <div class="between">
              <strong>${c.title}</strong>
              <span class="pill ${c.badgeClass}" data-count="${c.id}">0</span>
            </div>
            <div class="kanban-list" data-list="${c.id}"></div>
          </section>`
        ).join('')}
      </div>
    </div>
  `;

  const cardNodes = new Map<number, HTMLElement>();

  const tagClass = (tag: Task['tag']) =>
    tag === 'Frontend' ? 'pill' : tag === 'Backend' ? 'pill-cyan' : 'pill-amber';

  const createCardEl = (task: Task): HTMLElement => {
    const el = document.createElement('article');
    el.className = 'task-card';
    el.dataset.kineId = `task-${task.id}`;
    el.innerHTML = `
      <div class="between">
        <span class="pill ${tagClass(task.tag)}">${task.tag}</span>
        <button class="btn btn-sm btn-ghost del-btn" type="button" title="Delete">&times;</button>
      </div>
      <strong>${task.title}</strong>
      <div class="row" style="justify-content:space-between">
        <button class="btn btn-sm btn-ghost prev-btn" type="button">&larr; Prev</button>
        <button class="btn btn-sm btn-ghost next-btn" type="button">Next &rarr;</button>
      </div>
    `;

    el.querySelector('.prev-btn')!.addEventListener('click', () => moveTask(task.id, -1));
    el.querySelector('.next-btn')!.addEventListener('click', () => moveTask(task.id, 1));
    el.querySelector('.del-btn')!.addEventListener('click', () => deleteTask(task.id));
    return el;
  };

  const updateCounts = () => {
    for (const c of COLUMNS) {
      const list = container.querySelector(`[data-list="${c.id}"]`)!;
      const count = container.querySelector(`[data-count="${c.id}"]`)!;
      count.textContent = String(list.children.length);
    }
  };

  const syncBoardWithFlip = async () => {
    const visibleCards = Array.from(container.querySelectorAll<HTMLElement>('.task-card'));
    await flip(
      visibleCards,
      () => {
        for (const task of tasks) {
          const el = cardNodes.get(task.id);
          if (!el) continue;
          const visible = activeFilter === 'All' || task.tag === activeFilter;
          el.style.display = visible ? '' : 'none';
          if (visible) {
            const targetList = container.querySelector(`[data-list="${task.col}"]`)!;
            if (el.parentElement !== targetList) {
              targetList.appendChild(el);
            }
          }
          const colIdx = COLUMNS.findIndex((c) => c.id === task.col);
          (el.querySelector('.prev-btn') as HTMLButtonElement).disabled = colIdx === 0;
          (el.querySelector('.next-btn') as HTMLButtonElement).disabled = colIdx === COLUMNS.length - 1;
        }
        updateCounts();
      },
      { spring: 'snappy' }
    );
  };

  const moveTask = async (id: number, dir: -1 | 1) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const idx = COLUMNS.findIndex((c) => c.id === task.col);
    const nextIdx = Math.max(0, Math.min(COLUMNS.length - 1, idx + dir));
    if (nextIdx === idx) return;
    task.col = COLUMNS[nextIdx].id;
    await syncBoardWithFlip();
    if (task.col === 'done') {
      toast.success('Task shipped!', task.title);
    }
  };

  const deleteTask = async (id: number) => {
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const el = cardNodes.get(id);
    tasks.splice(idx, 1);
    cardNodes.delete(id);
    if (el) {
      await animateExit(el, { preset: 'scale', remove: true, duration: 180 });
      await syncBoardWithFlip();
    }
  };

  // Initial mount
  for (const task of tasks) {
    const el = createCardEl(task);
    cardNodes.set(task.id, el);
    container.querySelector(`[data-list="${task.col}"]`)!.appendChild(el);
    const colIdx = COLUMNS.findIndex((c) => c.id === task.col);
    (el.querySelector('.prev-btn') as HTMLButtonElement).disabled = colIdx === 0;
    (el.querySelector('.next-btn') as HTMLButtonElement).disabled = colIdx === COLUMNS.length - 1;
  }
  updateCounts();

  // Filter buttons
  container.querySelectorAll<HTMLButtonElement>('#kb-filters button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = (btn.dataset.tag as 'All' | Task['tag']) ?? 'All';
      container.querySelectorAll('#kb-filters button').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-ghost', b !== btn);
      });
      syncBoardWithFlip();
    });
  });

  // Add task form
  const form = container.querySelector('#kb-add-form') as HTMLFormElement;
  const input = container.querySelector('#kb-input') as HTMLInputElement;
  const tagSelect = container.querySelector('#kb-tag') as HTMLSelectElement;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    const task: Task = {
      id: nextId++,
      title,
      tag: tagSelect.value as Task['tag'],
      col: 'backlog',
    };
    tasks.unshift(task);
    const el = createCardEl(task);
    cardNodes.set(task.id, el);

    const backlogList = container.querySelector('[data-list="backlog"]')!;
    backlogList.prepend(el);
    (el.querySelector('.prev-btn') as HTMLButtonElement).disabled = true;
    input.value = '';
    updateCounts();
    await animateEnter(el, { preset: 'pop' });
    await syncBoardWithFlip();
  });

  return () => {};
}
