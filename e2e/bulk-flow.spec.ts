import { expect, test } from '@playwright/test';
import { freshStart, open } from './helpers';

test.beforeEach(async ({ page }) => freshStart(page));

test('bulk approve with safe defaults', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('link', { name: 'Review as a group' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Approve low-risk decisions');
  await expect(page.getByText('Ready to approve')).toBeVisible();
  const switches = page.getByRole('switch');
  await expect(switches).toHaveCount(3);
  for (const s of await switches.all()) await expect(s).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByText('In this approval · showing 4 of 35')).toBeVisible();
  const approve = page.getByRole('button', { name: /^Approve \d+ decisions/ });
  await expect(approve).toHaveText('Approve 35 decisions · €3,610');

  // Switch one exception on with the keyboard
  const vik = page.getByRole('switch', { name: 'Return approved: Vik Sport' });
  await vik.focus();
  await page.keyboard.press('Space');
  await expect(vik).toHaveAttribute('aria-checked', 'true');
  await expect(approve).toHaveText('Approve 36 decisions · €3,722');

  await page.getByRole('button', { name: 'Show all 36' }).click();
  await expect(page.getByText('In this approval · showing 36 of 36')).toBeVisible();

  await approve.click();
  await expect(page).toHaveURL(/#\/audit$/);
  await expect(page.getByRole('status').first()).toContainText('36 decisions approved.');
  const top = page.getByRole('listitem').first();
  await expect(top).toContainText('Sara Lund approved 36 decisions');
  await expect(top).toContainText('New');
  await expect(top).toContainText('2 exceptions held back.');
  await expect(top).not.toContainText('New', { timeout: 4000 });

  await open(page, '/');
  await expect(
    page.getByRole('heading', { name: /2\s*standard returns, low risk, €218/ }),
  ).toBeVisible();
});

test('switches reset when the page is reopened, and all-on changes the note', async ({ page }) => {
  await open(page, '/bulk');
  for (const s of await page.getByRole('switch').all()) await s.click();
  await expect(page.getByText('All 38 will be approved.')).toBeVisible();
  await page.getByRole('link', { name: 'Cancel' }).click();
  await open(page, '/bulk');
  for (const s of await page.getByRole('switch').all())
    await expect(s).toHaveAttribute('aria-checked', 'false');
});

test('empty state when the group is approved', async ({ page }) => {
  await open(page, '/bulk');
  for (const s of await page.getByRole('switch').all()) await s.click();
  await page.getByRole('button', { name: 'Approve 38 decisions · €3,940' }).click();
  await open(page, '/bulk');
  await expect(page.getByText('No low-risk decisions waiting.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the review queue' })).toBeVisible();
});
