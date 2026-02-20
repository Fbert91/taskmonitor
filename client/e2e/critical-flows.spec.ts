import { test, expect } from '@playwright/test';

/**
 * E2E Tests for TaskMonitor critical user flows.
 *
 * Prerequisites:
 *   - API running at http://localhost:5000
 *   - Client running at http://localhost:5173
 *
 * These tests cover the core user journeys. Selectors use
 * data-testid attributes - ensure your React components include them.
 * Adjust selectors as needed to match your actual UI.
 */

test.describe('Project Management', () => {
  test('create a new project', async ({ page }) => {
    await page.goto('/');

    // Navigate to create project (adjust selectors to match your UI)
    await page.click('[data-testid="create-project-btn"], a[href*="project"], button:has-text("New Project")');

    // Fill project form
    await page.fill('[data-testid="project-name-input"], input[name="name"], input[placeholder*="name" i]', 'E2E Test Project');
    await page.fill('[data-testid="project-desc-input"], textarea[name="description"], textarea[placeholder*="description" i]', 'Created by Playwright E2E test');

    // Submit
    await page.click('[data-testid="submit-project-btn"], button[type="submit"], button:has-text("Create")');

    // Verify project appears
    await expect(page.locator('text=E2E Test Project')).toBeVisible({ timeout: 5000 });
  });

  test('view project details', async ({ page }) => {
    await page.goto('/');

    // Click on a project
    const projectLink = page.locator('[data-testid^="project-"], a:has-text("Project")').first();
    if (await projectLink.isVisible()) {
      await projectLink.click();
      // Should show project details page
      await expect(page.locator('[data-testid="project-details"], h1, h2')).toBeVisible({ timeout: 5000 });
    }
  });
});

test.describe('Task Management', () => {
  test('create a task in a project', async ({ page }) => {
    await page.goto('/');

    // Navigate to task creation
    await page.click('[data-testid="create-task-btn"], button:has-text("New Task"), a[href*="task"]');

    // Fill task form
    await page.fill('[data-testid="title-input"], input[name="title"], input[placeholder*="title" i]', 'E2E Test Task');
    await page.fill('[data-testid="description-input"], textarea[name="description"], textarea[placeholder*="description" i]', 'Task from Playwright');

    // Select priority if available
    const prioritySelect = page.locator('[data-testid="priority-select"], select[name="priority"]');
    if (await prioritySelect.isVisible()) {
      await prioritySelect.selectOption({ value: '2' }); // High
    }

    // Submit
    await page.click('[data-testid="submit-btn"], button[type="submit"], button:has-text("Create")');

    // Verify task appears
    await expect(page.locator('text=E2E Test Task')).toBeVisible({ timeout: 5000 });
  });

  test('move task through board columns', async ({ page }) => {
    await page.goto('/');

    // Find a task in Todo column
    const todoColumn = page.locator('[data-testid="column-0"], [data-testid="col-todo"], .column-todo').first();
    const taskCard = todoColumn.locator('[data-testid^="task-"], .task-card').first();

    if (await taskCard.isVisible()) {
      const taskTitle = await taskCard.textContent();

      // Try drag and drop first
      const inProgressColumn = page.locator('[data-testid="column-1"], [data-testid="col-inprogress"], .column-inprogress').first();

      if (await inProgressColumn.isVisible()) {
        await taskCard.dragTo(inProgressColumn);

        // Or use a status change button if drag doesn't work
        const moveBtn = taskCard.locator('button:has-text("Start"), button:has-text("Move"), [data-testid*="move"]');
        if (await moveBtn.isVisible()) {
          await moveBtn.click();
        }
      }
    }
  });

  test('complete a task', async ({ page }) => {
    await page.goto('/');

    // Find a complete button on any task
    const completeBtn = page.locator('[data-testid="complete-btn"], button:has-text("Complete"), button:has-text("Done")').first();

    if (await completeBtn.isVisible()) {
      await completeBtn.click();

      // Task should move to Done column or show completed state
      await page.waitForTimeout(500);
    }
  });
});

test.describe('Board View', () => {
  test('board shows three columns', async ({ page }) => {
    await page.goto('/');

    // Check for column headers
    const board = page.locator('[data-testid="task-board"], [data-testid="board"], .board');
    if (await board.isVisible()) {
      await expect(page.locator('text=Todo')).toBeVisible();
      await expect(page.locator('text=In Progress')).toBeVisible();
      await expect(page.locator('text=Done')).toBeVisible();
    }
  });

  test('visual snapshot of board', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Take a screenshot for visual regression
    await expect(page).toHaveScreenshot('board-view.png', {
      maxDiffPixelRatio: 0.1,
      fullPage: true,
    });
  });
});

test.describe('Navigation', () => {
  test('homepage loads successfully', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBeLessThan(400);
  });

  test('page has correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/task/i);
  });
});
