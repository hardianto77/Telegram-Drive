import { expect, test } from '@playwright/test';
import { desktopFixture } from './desktop-fixture';

test('sign-in adapts copy for desktop and mobile without donation controls or horizontal overflow', async ({ browser }) => {
  const desktopContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await desktopContext.newPage();
    await desktopFixture(page, { signedOut: true, settings: { language: 'en' } });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'QR-first secure sign in', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue to QR sign in', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Donate', exact: true })).toHaveCount(0);
    await expect(page.locator('img[src*="/donation/"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await desktopContext.close();
  }

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  });
  try {
    const page = await mobileContext.newPage();
    await desktopFixture(page, { signedOut: true, settings: { language: 'en' } });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Phone-first secure sign in', exact: true })).toBeVisible();
    await expect(page.getByText(/Desktop sign-in uses Telegram's QR device flow/)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Continue to phone sign in', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Donate', exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await mobileContext.close();
  }
});

test('dashboard layout, navigation drawer, filters, and settings stay responsive across desktop and mobile', async ({ browser }) => {
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const page = await mobileContext.newPage();
    await desktopFixture(page, { settings: { language: 'en' } });
    await page.goto('/');
    await expect(page.getByText('Holiday folder photo.jpg', { exact: true })).toBeVisible({ timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    const openNav = page.locator('header.desktop-chrome-row').getByRole('button', { name: 'Folders', exact: true });
    await expect(openNav).toBeVisible();
    await openNav.click();

    const savedMessagesButton = page.locator('aside').getByRole('button', { name: 'Saved Messages', exact: true });
    await expect(savedMessagesButton).toBeVisible();
    await savedMessagesButton.click();
    await expect(page.locator('h1', { hasText: 'Saved Messages' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await page.locator('[data-file-filter-trigger]').first().click();
    const filterPanel = page.locator('#search-filter-panel');
    await expect(filterPanel).toBeVisible();
    const filterBox = await filterPanel.boundingBox();
    expect(filterBox).toBeTruthy();
    expect(filterBox!.x).toBeGreaterThanOrEqual(0);
    expect(filterBox!.x + filterBox!.width).toBeLessThanOrEqual(390);
    await filterPanel.getByRole('button', { name: 'Close', exact: true }).click();

    await page.getByRole('button', { name: 'Telegram Drive · Settings', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await mobileContext.close();
  }

  const desktopContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await desktopContext.newPage();
    await desktopFixture(page, { settings: { language: 'en' } });
    await page.goto('/');
    await expect(page.getByText('Holiday folder photo.jpg', { exact: true })).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('aside').getByRole('button', { name: 'Saved Messages', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  } finally {
    await desktopContext.close();
  }
});
