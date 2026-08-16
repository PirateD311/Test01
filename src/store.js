import { randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export const STATUSES = ['todo', 'doing', 'done'];

/**
 * Simple task store with optional JSON-file persistence.
 * When `filePath` is null the store stays purely in-memory,
 * which keeps tests fast and isolated.
 */
export class TaskStore {
  constructor({ filePath = null } = {}) {
    this.filePath = filePath;
    this.tasks = [];
    this.loaded = false;
  }

  async load() {
    if (this.loaded) return;
    if (this.filePath) {
      try {
        const raw = await readFile(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) this.tasks = parsed;
      } catch (err) {
        // A missing file is expected on first boot; anything else is unexpected.
        if (err.code !== 'ENOENT') throw err;
      }
    }
    this.loaded = true;
  }

  async persist() {
    if (!this.filePath) return;
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(this.tasks, null, 2), 'utf8');
  }

  list() {
    return [...this.tasks];
  }

  async create({ title }) {
    const trimmed = typeof title === 'string' ? title.trim() : '';
    if (!trimmed) {
      const error = new Error('Title is required');
      error.status = 400;
      throw error;
    }
    const task = {
      id: randomUUID(),
      title: trimmed,
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    await this.persist();
    return task;
  }

  async update(id, patch) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      const error = new Error('Task not found');
      error.status = 404;
      throw error;
    }
    if (patch.title !== undefined) {
      const trimmed = String(patch.title).trim();
      if (!trimmed) {
        const error = new Error('Title cannot be empty');
        error.status = 400;
        throw error;
      }
      task.title = trimmed;
    }
    if (patch.status !== undefined) {
      if (!STATUSES.includes(patch.status)) {
        const error = new Error(`Status must be one of: ${STATUSES.join(', ')}`);
        error.status = 400;
        throw error;
      }
      task.status = patch.status;
    }
    await this.persist();
    return task;
  }

  async remove(id) {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      const error = new Error('Task not found');
      error.status = 404;
      throw error;
    }
    const [removed] = this.tasks.splice(index, 1);
    await this.persist();
    return removed;
  }
}
