import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { freshStart, open } from './helpers';

test.beforeEach(async ({ page }) => freshStart(page));

test('filters change the list and the counts', async ({ page }) => {
  await open(page, '/audit');
  await expect(page.getByText('Today · showing 7 of 61')).toBeVisible();
  await expect(page.getByRole('listitem').first()).toContainText('Sara Lund');

  await page.getByRole('button', { name: 'People' }).click();
  await expect(page.getByText('Today · showing 7 of 13')).toBeVisible();
  await page.getByRole('button', { name: 'Agent' }).click();
  await expect(page.getByText('Today · showing 7 of 48')).toBeVisible();
  await page.getByRole('button', { name: 'Load more' }).click();
  await expect(page.getByText('Today · showing 14 of 48')).toBeVisible();
  await page.getByRole('button', { name: 'Everyone' }).click();
  await expect(page.getByText('Today · showing 7 of 61')).toBeVisible();
});

test('export CSV contains only the filtered rows', async ({ page }) => {
  await open(page, '/audit');
  await page.getByRole('button', { name: 'People' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ]);
  const csv = await readFile((await download.path())!, 'utf8');
  const lines = csv.trim().split('\r\n');
  expect(lines[0]).toBe(
    'time,actor,actor type,action,decision id,decision title,amount,outcome,reason',
  );
  expect(lines).toHaveLength(14);
  expect(lines.slice(1).every((l) => l.includes(',person,'))).toBe(true);
});

test('row click opens the decision read-only', async ({ page }) => {
  await open(page, '/audit');
  await page.getByRole('button', { name: 'People' }).click();
  await page.getByRole('link', { name: /overrode/ }).click();
  await expect(page.getByRole('note')).toContainText(
    'Sara Lund overrode this decision at 09:41 today.',
  );
  await expect(page.getByRole('note')).toContainText('Reason: Photo shows packaging damage only.');
  await expect(page.getByRole('button', { name: 'Keep decision and mark reviewed' })).toHaveCount(
    0,
  );
  await page.getByRole('link', { name: 'Audit trail' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Everything that happened today.',
  );
});

test('a kept decision appears at the top with a highlight', async ({ page }) => {
  await open(page, '/decision/d-1044');
  await page.getByRole('button', { name: 'Keep decision and mark reviewed' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Audit trail' }).click();
  const top = page.getByRole('listitem').first();
  await expect(top).toContainText('Sara Lund reviewed Return approved: Kvist Logistics');
  await expect(top).toContainText('New');
  await expect(page.getByText('New entry added')).toBeAttached();
});
