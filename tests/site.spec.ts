import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage renders required sections and navigates to enquiry', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');

  await expect(page).toHaveTitle(/Scent Avenue/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A more personal way to discover scent.');
  for (const id of ['about', 'scent-families', 'collection', 'gift-box', 'how-to-order', 'location', 'enquire']) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await expect(page.getByText('Botpress integration pending')).toBeVisible();
  await expect(page.getByText('Shared form URL · awaiting confirmation')).toBeVisible();
  await expect(page.locator('img')).toHaveCount(4);

  await page.locator('.hero-copy').getByRole('link', { name: /Enquire \/ Book/ }).click();
  await expect(page).toHaveURL(/#enquire$/);
  expect(errors).toEqual([]);
});

test('mobile navigation opens and closes accessibly', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile navigation check runs on the mobile project.');
  await page.goto('/');
  const toggle = page.locator('.menu-toggle');
  await expect(toggle).toHaveAccessibleName('Open navigation menu');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName('Close navigation menu');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName('Open navigation menu');
});

test('all local navigation targets exist and all four images load', async ({ page }) => {
  await page.goto('/');
  const brokenTargets = await page.locator('a[href^="#"]').evaluateAll((links) =>
    links
      .map((link) => (link as HTMLAnchorElement).getAttribute('href')!)
      .filter((href) => !document.querySelector(href)),
  );
  expect(brokenTargets).toEqual([]);
  const enquiryButtonTargets = await page.locator('a.button').evaluateAll((links) =>
    links.map((link) => (link as HTMLAnchorElement).getAttribute('href')),
  );
  expect(enquiryButtonTargets.length).toBeGreaterThanOrEqual(5);
  expect(enquiryButtonTargets.every((href) => href === '#enquire')).toBe(true);
  const images = page.locator('img');
  await expect(images).toHaveCount(4);
  for (const image of await images.all()) {
    await expect(image).toHaveAttribute('alt', /AI-generated/);
    await expect(image).toHaveJSProperty('complete', true);
    const dimensions = await image.evaluate((element: HTMLImageElement) => ({
      width: element.naturalWidth,
      height: element.naturalHeight,
    }));
    expect(dimensions.width).toBeGreaterThan(0);
    expect(dimensions.height).toBeGreaterThan(0);
  }
  await expect(page.locator('script[src*="botpress"]')).toHaveCount(0);
});

test('no horizontal overflow and no accessibility violations', async ({ page }, testInfo) => {
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);

  const accessibility = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(accessibility.violations).toEqual([]);

  if (process.env.SA_SCREENSHOT_DIR) {
    await page.screenshot({
      path: `${process.env.SA_SCREENSHOT_DIR}/${testInfo.project.name}-full.png`,
      fullPage: true,
    });
    await page.screenshot({
      path: `${process.env.SA_SCREENSHOT_DIR}/${testInfo.project.name}-viewport.png`,
    });
  }
});
