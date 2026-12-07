import { expect, test } from '@playwright/test'

// One user journey through the real app in a real browser: what unit tests can't check
// (the production build, the browser, localStorage across a reload).
// Each test starts with a fresh browser context, so localStorage is empty.
test('add, complete and clear tasks; the list survives a reload', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('No tasks yet. Add one above.')).toBeVisible()

  const input = page.getByRole('textbox', { name: 'New task' })
  await input.fill('Write Jenkinsfile')
  await input.press('Enter')
  await input.fill('Run E2E tests')
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText('2 tasks left')).toBeVisible()

  await page.getByRole('checkbox', { name: 'Write Jenkinsfile' }).check()
  await expect(page.getByText('0 tasks left')).toBeVisible()

  // The list is saved in localStorage, so a reload keeps both tasks and the checked box.
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Write Jenkinsfile' })).toBeChecked()

  await page.getByRole('button', { name: 'Clear completed' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('listitem')).toContainText('Run E2E tests')
})
