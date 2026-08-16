import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { TaskStore } from './store.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');

/**
 * Builds the Express application. A store can be injected so tests
 * can run against an isolated in-memory store.
 */
export function createApp({ store } = {}) {
  const taskStore = store ?? new TaskStore();
  const app = express();

  app.use(express.json());
  app.locals.store = taskStore;

  const ready = taskStore.load();
  app.use(async (_req, _res, next) => {
    try {
      await ready;
      next();
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', tasks: taskStore.list().length });
  });

  app.get('/api/tasks', (_req, res) => {
    res.json(taskStore.list());
  });

  app.post('/api/tasks', async (req, res, next) => {
    try {
      const task = await taskStore.create({ title: req.body?.title });
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/tasks/:id', async (req, res, next) => {
    try {
      const task = await taskStore.update(req.params.id, {
        title: req.body?.title,
        status: req.body?.status,
      });
      res.json(task);
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      await taskStore.remove(req.params.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  app.use(express.static(publicDir));

  // Centralised error handler keeps route handlers small.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = err.status ?? 500;
    res.status(status).json({ error: err.message ?? 'Internal Server Error' });
  });

  return app;
}
