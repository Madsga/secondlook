import { expect, test } from '@playwright/test';
import { freshStart, open } from './helpers';

test.beforeEach(async ({ page }) => freshStart(page));

test('override needs an outcome and a valid reason', async ({ page }) => {
  await open(page, '/decision/d-1042');
  const trigger = page.getByRole('link', { name: 'Override decision' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Override this decision' });
  await expect(dialog).toBeVisible();
  // Detail stays rendered behind the sheet
  await expect(page.getByRole('heading', { level: 1, includeHidden: true })).toHaveText(
    'Return approved: Nordic Fleet Supply',
  );
  await expect(page.getByRole('radio', { name: 'Reject the return' })).toBeFocused();
  const radios = dialog.getByRole('radio');
  for (const r of await radios.all()) await expect(r).not.toBeChecked();

  const confirm = dialog.getByRole('button', { name: 'Override decision' });
  await expect(confirm).toBeDisabled();
  await dialog.getByText('Reject the return').click();
  await expect(confirm).toBeDisabled();

  const reason = dialog.getByLabel('Reason · required');
  await reason.fill('Too short');
  await dialog.getByRole('button', { name: 'Cancel' }).focus();
  await expect(dialog.getByText('Add a reason of at least 10 characters.')).toBeVisible();
  await expect(reason).toHaveAttribute('aria-invalid', 'true');
  await reason.fill('Photo shows packaging damage only. No sign of the claimed defect.');
  await expect(dialog.getByText('Add a reason of at least 10 characters.')).toBeHidden();
  await expect(dialog.getByText('65 of 140')).toBeVisible();
  await reason.fill('x'.repeat(141));
  await expect(confirm).toBeDisabled();
  await reason.fill('Photo shows packaging damage only. No sign of the claimed defect.');
  await expect(confirm).toBeEnabled();

  await confirm.click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('status')).toContainText('Decision overridden.');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '3 decisions needa second look.',
  );
  await expect(page.getByText('Overrides today')).toBeVisible();
  await expect(page.locator('aside').getByText('2', { exact: true })).toBeVisible();

  await open(page, '/audit');
  const top = page.getByRole('listitem').first();
  await expect(top).toContainText('Sara Lund overrode Return approved: Nordic Fleet Supply');
  await expect(top).toContainText('Photo shows packaging damage only.');
});

test('Esc and Cancel close the sheet and restore focus', async ({ page }) => {
  await open(page, '/decision/d-1043');
  const trigger = page.getByRole('link', { name: 'Override decision' });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/#\/decision\/d-1043$/);
  await expect(trigger).toBeFocused();

  await trigger.press('Enter');
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();

  // Browser back closes it too
  await trigger.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('focus is trapped inside the sheet', async ({ page }) => {
  await open(page, '/decision/d-1043/override');
  const dialog = page.getByRole('dialog');
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
});

test('red is used only on the override button', async ({ page }) => {
  for (const route of ['/', '/decision/d-1042', '/bulk', '/audit']) {
    await open(page, route);
    const reds = await page.evaluate(
      () =>
        [...document.querySelectorAll('*')].filter((el) => {
          const cs = getComputedStyle(el);
          return [cs.backgroundColor, cs.color, cs.borderColor].includes('rgb(200, 50, 26)');
        }).length,
    );
    expect(reds, route).toBe(0);
  }
});
