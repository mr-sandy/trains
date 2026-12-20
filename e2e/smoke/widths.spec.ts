import { expect, type Page, test } from '@playwright/test';

const WIDTHS = [375, 1280] as const;

async function expectNoHorizontalScroll(page: Page) {
  const [scrollWidth, clientWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

for (const width of WIDTHS) {
  test(`sign-in screen has no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.route('**/api/v1/me', (route) => route.fulfill({ status: 401, body: '' }));
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test(`wrong password shows the error without horizontal scroll at ${width}px`, async ({
    page,
  }) => {
    await page.route('**/api/v1/me', (route) => route.fulfill({ status: 401, body: '' }));
    await page.route('**/api/v1/auth/login', (route) =>
      route.fulfill({ status: 401, json: { error: 'wrong password' } }),
    );
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.getByLabel('Password').fill('nope');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toHaveText('Wrong password.');
    await expectNoHorizontalScroll(page);
  });

  test(`signed-in home has no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.route('**/api/v1/me', (route) =>
      route.fulfill({ status: 200, json: { status: 'ok' } }),
    );
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.getByText('Signed in')).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
}
