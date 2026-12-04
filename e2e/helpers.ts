import { expect, type Page } from '@playwright/test';

/** Routes use hash routing so the static build runs on any host. */
export async function open(page: Page, route: string) {
  await page.goto(`/#${route}`);
  await expect(page.locator('main h1')).toBeVisible();
}

export async function freshStart(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
}
