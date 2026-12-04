import { expect, test } from '@playwright/test';
import { freshStart, open } from './helpers';

test.beforeEach(async ({ page }) => freshStart(page));

test('queue shows the seeded counts', async ({ page }) => {
  await open(page, '/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '4 decisions needa second look.',
  );
  await expect(
    page.getByRole('heading', { name: 'High risk · 4 decisions · €9,340' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Medium risk · 6 decisions · €3,870' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show 4 more' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: /38\s*standard returns, low risk, €3,940/ }),
  ).toBeVisible();
  await expect(page.getByText('94%')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Queue 48 unreviewed decisions$/ })).toBeVisible();

  await page.getByRole('button', { name: 'Show 4 more' }).click();
  await expect(page.getByRole('region', { name: /Medium risk/ }).getByRole('listitem')).toHaveCount(
    6,
  );
});

test('keep a decision, then undo it', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('link', { name: /Return approved: Nordic Fleet Supply/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Return approved: Nordic Fleet Supply',
  );
  await expect(page.getByText('€3,200')).toBeVisible();
  await expect(page.getByText('54%')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Unclear' })).toHaveCount(1);

  await page.getByRole('button', { name: 'Keep decision and mark reviewed' }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('status')).toContainText('Marked as reviewed.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '3 decisions needa second look.',
  );
  await expect(
    page.getByRole('heading', { name: 'High risk · 3 decisions · €6,140' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /^Queue 47 unreviewed/ })).toBeVisible();
  await expect(page.getByText('94%')).toBeVisible();

  // Persists across reload
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '3 decisions needa second look.',
  );

  await page.getByRole('link', { name: /Nordic Fleet Supply/ }).waitFor({ state: 'detached' });
  await open(page, '/audit');
  await expect(page.getByText('Today · showing 7 of 62')).toBeVisible();
  await open(page, '/');
});

test('undo from the toast restores the decision and the audit', async ({ page }) => {
  await open(page, '/decision/d-1042');
  await page.getByRole('button', { name: 'Keep decision and mark reviewed' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '4 decisions needa second look.',
  );
  await open(page, '/audit');
  await expect(page.getByText('Today · showing 7 of 61')).toBeVisible();
});

test('empty state when every high-risk decision is reviewed', async ({ page }) => {
  for (const id of ['d-1042', 'd-1043', 'd-1044', 'd-1045']) {
    await open(page, `/decision/${id}`);
    await page.getByRole('button', { name: 'Keep decision and mark reviewed' }).click();
    await expect(page).toHaveURL(/#\/$/);
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nothing needs a second look.');
  await expect(page.getByText('All high-risk decisions are reviewed.')).toBeVisible();
  await page.getByRole('link', { name: 'See the audit trail' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Everything that happened today.',
  );
});

test('unknown decision shows a recovery link', async ({ page }) => {
  await open(page, '/decision/nope');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('We can’t find that decision.');
  await page.getByRole('link', { name: 'Go to the review queue' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('a second look');
});

test('reset demo data restores the seed', async ({ page }) => {
  await open(page, '/decision/d-1042');
  await page.getByRole('button', { name: 'Keep decision and mark reviewed' }).click();
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '4 decisions needa second look.',
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '4 decisions needa second look.',
  );
});

test('corrupt saved data is reset with a message', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('secondlook.v1', '{broken'));
  await page.reload();
  await expect(page.getByRole('status')).toContainText('Saved data was reset.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '4 decisions needa second look.',
  );
});
