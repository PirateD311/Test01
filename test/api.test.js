import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { TaskStore } from '../src/store.js';

function buildApp() {
  return createApp({ store: new TaskStore() });
}

describe('Task Board API', () => {
  let app;

  beforeEach(() => {
    app = buildApp();
  });

  test('health endpoint reports ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.tasks, 0);
  });

  test('starts with an empty task list', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  });

  test('creates a task with default status todo', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Write docs' });
    assert.equal(res.status, 201);
    assert.equal(res.body.title, 'Write docs');
    assert.equal(res.body.status, 'todo');
    assert.ok(res.body.id);
  });

  test('rejects a task with an empty title', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '   ' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /title/i);
  });

  test('advances a task through the status flow', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Ship it' });
    const id = created.body.id;

    const doing = await request(app).patch(`/api/tasks/${id}`).send({ status: 'doing' });
    assert.equal(doing.status, 200);
    assert.equal(doing.body.status, 'doing');

    const done = await request(app).patch(`/api/tasks/${id}`).send({ status: 'done' });
    assert.equal(done.body.status, 'done');
  });

  test('rejects an invalid status', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Task' });
    const res = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ status: 'archived' });
    assert.equal(res.status, 400);
  });

  test('returns 404 when updating a missing task', async () => {
    const res = await request(app).patch('/api/tasks/does-not-exist').send({ status: 'done' });
    assert.equal(res.status, 404);
  });

  test('deletes a task', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Delete me' });
    const del = await request(app).delete(`/api/tasks/${created.body.id}`);
    assert.equal(del.status, 204);

    const list = await request(app).get('/api/tasks');
    assert.deepEqual(list.body, []);
  });

  test('returns 404 when deleting a missing task', async () => {
    const res = await request(app).delete('/api/tasks/nope');
    assert.equal(res.status, 404);
  });
});
