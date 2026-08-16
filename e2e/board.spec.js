import { test, expect } from '@playwright/test';

// The Playwright webServer is a single shared process, so reset state
// before each test to keep column counts deterministic.
test.beforeEach(async ({ request }) => {
  const tasks = await (await request.get('/api/tasks')).json();
  for (const task of tasks) await request.delete(`/api/tasks/${task.id}`);
});

test('user can add, advance, and delete a task end to end', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Test01 Task Board' })).toBeVisible();

  // Add a task.
  await page.getByPlaceholder('Add a new task…').fill('Buy milk');
  await page.getByRole('button', { name: 'Add task' }).click();

  const todoColumn = page.locator('.column[data-status="todo"]');
  await expect(todoColumn.getByText('Buy milk')).toBeVisible();
  await expect(page.locator('[data-count="todo"]')).toHaveText('1');

  // Advance To do -> In progress.
  await todoColumn.getByRole('button', { name: 'Start →' }).click();
  const doingColumn = page.locator('.column[data-status="doing"]');
  await expect(doingColumn.getByText('Buy milk')).toBeVisible();
  await expect(page.locator('[data-count="doing"]')).toHaveText('1');

  // Advance In progress -> Done.
  await doingColumn.getByRole('button', { name: 'Finish →' }).click();
  const doneColumn = page.locator('.column[data-status="done"]');
  await expect(doneColumn.getByText('Buy milk')).toBeVisible();
  await expect(page.locator('[data-count="done"]')).toHaveText('1');

  // A completed task is marked done (drives the strikethrough styling).
  const doneTask = doneColumn.locator('.task', { hasText: 'Buy milk' });
  await expect(doneTask).toHaveClass(/done/);
  await expect(doneTask.locator('.task-title')).toHaveCSS('text-decoration-line', 'line-through');

  // Delete the task.
  await doneColumn.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Buy milk')).toHaveCount(0);
  await expect(page.locator('[data-count="done"]')).toHaveText('0');
});
