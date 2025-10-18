import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('should display login page when not authenticated', async ({ page }) => {
    await page.goto('/')

    // Should show login page
    await expect(page.locator('text=Sign in to your account')).toBeVisible()
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })

  test('should allow user to login with valid credentials', async ({
    page,
  }) => {
    await page.goto('/')

    // Fill in login form
    await page.fill('input[type="email"]', 'test@example.com')
    await page.fill('input[type="password"]', 'password123')

    // Click login button
    await page.click('button[type="submit"]')

    // Should redirect to main app
    await expect(page.locator('text=CampusHub')).toBeVisible()
    await expect(page.locator('text=Home')).toBeVisible()
  })

  test('should show validation errors for empty fields', async ({ page }) => {
    await page.goto('/')

    // Try to submit empty form
    await page.click('button[type="submit"]')

    // Should show validation errors
    await expect(
      page.locator('text=Email and password are required')
    ).toBeVisible()
  })
})
