import { expect, test } from '@playwright/test'

test.describe('Recipe create → view → scale flow', () => {
  test('creates a recipe, views it, and scales the servings', async ({ page }) => {
    await page.goto('/recipes/new')

    // Fill in the form
    await page.getByLabel('Title *').fill('Spaghetti Bolognese')
    await page.getByLabel('Servings *').fill('4')
    await page.getByLabel('Cuisine').fill('Italian')

    // Fill ingredient
    const qtyInput = page.getByLabel('Quantity').first()
    await qtyInput.fill('400')
    const nameInput = page.getByLabel('Ingredient name').first()
    await nameInput.fill('spaghetti')

    // Fill step
    await page.getByLabel('Step 1').fill('Cook spaghetti until al dente')

    // Submit
    await page.getByRole('button', { name: /save recipe/i }).click()

    // Should navigate to detail page
    await expect(page).toHaveURL(/\/recipes\/[a-f0-9-]+$/)
    await expect(page.getByRole('heading', { name: 'Spaghetti Bolognese' })).toBeVisible()

    // Verify ingredient is shown
    await expect(page.getByText('spaghetti')).toBeVisible()

    // Scale from 4 → 8 servings
    const increaseBtn = page.getByRole('button', { name: /increase servings/i })
    await increaseBtn.click()
    await increaseBtn.click()
    await increaseBtn.click()
    await increaseBtn.click()

    // Servings display should show 8
    await expect(page.getByText('8 srv')).toBeVisible()

    // The ingredient quantity should have doubled (400g → 800g)
    await expect(page.getByText('800')).toBeVisible()
  })
})
