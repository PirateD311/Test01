import { test, expect } from '@playwright/test';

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

  // Delete the task.
  await doneColumn.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Buy milk')).toHaveCount(0);
  await expect(page.locator('[data-count="done"]')).toHaveText('0');
});
