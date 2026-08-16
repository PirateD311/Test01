import { test, expect } from '@playwright/test';

// The Playwright webServer is a single shared process, so reset state
// before each test to keep column counts deterministic.
test.beforeEach(async ({ request }) => {
  const tasks = await (await request.get('/api/tasks')).json();
  for (const task of tasks) await request.delete(`/api/tasks/${task.id}`);
});

// Regression guard: advancing a specific task must move exactly that task,
// even when multiple tasks share the same status/action label.
test('advancing the second task moves only that task', async ({ page }) => {
  await page.goto('/');

  const input = page.getByPlaceholder('Add a new task…');
  const addButton = page.getByRole('button', { name: 'Add task' });

  const todoColumn = page.locator('.column[data-status="todo"]');

  await input.fill('First task');
  await addButton.click();
  await expect(todoColumn.getByText('First task')).toBeVisible();

  await input.fill('Second task');
  await addButton.click();
  await expect(todoColumn.getByText('Second task')).toBeVisible();

  await expect(todoColumn.locator('.task')).toHaveCount(2);

  // Click "Start →" on the SECOND task specifically.
  const secondTask = todoColumn.locator('.task', { hasText: 'Second task' });
  await secondTask.getByRole('button', { name: 'Start →' }).click();

  const doingColumn = page.locator('.column[data-status="doing"]');
  // Exactly the second task should have moved.
  await expect(doingColumn.getByText('Second task')).toBeVisible();
  await expect(doingColumn.getByText('First task')).toHaveCount(0);
  // First task should remain in To do.
  await expect(todoColumn.getByText('First task')).toBeVisible();
  await expect(todoColumn.getByText('Second task')).toHaveCount(0);
});
