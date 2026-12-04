import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { freshStart, open } from './helpers';

test.beforeEach(async ({ page }) => freshStart(page));

// @axe-core/playwright pins an older Page type; the runtime object is compatible.
type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

const ROUTES = ['/', '/decision/d-1042', '/decision/d-1042/override', '/bulk', '/audit'];

for (const route of ROUTES) {
  test(`no serious or critical axe issues on ${route}`, async ({ page }) => {
    await open(page, route);
    if (route.endsWith('/override')) await expect(page.getByRole('dialog')).toBeVisible();
    const results = await new AxeBuilder({ page: page as unknown as AxePage })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual(
      [],
    );
  });
}

test('skip link is the first stop and every focus is visible', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      const ringOnLabel = el.closest('label')
        ? getComputedStyle(el.closest('label')!).outlineStyle
        : 'none';
      return cs.outlineStyle !== 'none' || cs.boxShadow !== 'none' || ringOnLabel !== 'none';
    });
    expect(outline).toBe(true);
  }
});

test('one h1 per page and no horizontal scroll at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of ROUTES) {
    await open(page, route);
    expect(await page.locator('h1').count(), route).toBe(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});
