const STATUS_FLOW = {
  todo: { next: 'doing', label: 'Start →' },
  doing: { next: 'done', label: 'Finish →' },
  done: { next: 'todo', label: '↺ Reopen' },
};

const form = document.getElementById('new-task-form');
const titleInput = document.getElementById('new-task-title');
const toastEl = document.getElementById('toast');

let toastTimer;
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore parse errors */
    }
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

function makeTaskNode(task) {
  const li = document.createElement('li');
  li.className = `task ${task.status === 'done' ? 'done' : ''}`;
  li.dataset.id = task.id;

  const title = document.createElement('div');
  title.className = 'task-title';
  title.textContent = task.title;

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const advance = document.createElement('button');
  advance.type = 'button';
  advance.className = 'advance';
  advance.textContent = STATUS_FLOW[task.status].label;
  advance.addEventListener('click', () =>
    updateTask(task.id, { status: STATUS_FLOW[task.status].next }),
  );

  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'delete';
  del.textContent = 'Delete';
  del.addEventListener('click', () => deleteTask(task.id));

  actions.append(advance, del);
  li.append(title, actions);
  return li;
}

function render(tasks) {
  for (const status of Object.keys(STATUS_FLOW)) {
    const list = document.querySelector(`[data-list="${status}"]`);
    const count = document.querySelector(`[data-count="${status}"]`);
    const items = tasks.filter((t) => t.status === status);
    list.innerHTML = '';
    count.textContent = String(items.length);
    if (items.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = 'No tasks yet';
      list.append(empty);
      continue;
    }
    for (const task of items) list.append(makeTaskNode(task));
  }
}

async function refresh() {
  try {
    const tasks = await api('/api/tasks');
    render(tasks);
  } catch (err) {
    toast(err.message);
  }
}

async function updateTask(id, patch) {
  try {
    await api(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    await refresh();
  } catch (err) {
    toast(err.message);
  }
}

async function deleteTask(id) {
  try {
    await api(`/api/tasks/${id}`, { method: 'DELETE' });
    toast('Task deleted');
    await refresh();
  } catch (err) {
    toast(err.message);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  // Clear immediately so typing the next task during the request isn't clobbered.
  titleInput.value = '';
  titleInput.focus();
  try {
    await api('/api/tasks', { method: 'POST', body: JSON.stringify({ title }) });
    toast('Task added');
    await refresh();
  } catch (err) {
    titleInput.value = title;
    toast(err.message);
  }
});

refresh();
