import { expect, test } from '@playwright/test';
import { openSettings, startFreshOwner } from './e2e-helpers';

test.use({ serviceWorkers: 'block' });

test('settings edits the shop profile and a full reset returns to onboarding', async ({ page }) => {
  test.setTimeout(120000);
  await startFreshOwner(page, 'Tigist Shop');
  await openSettings(page);

  await page.getByRole('button', { name: /shop profile/i }).click();
  const nameInput = page.getByRole('textbox', { name: 'Enter your name' });
  await expect(nameInput).toHaveValue('Tigist Shop');
  await nameInput.fill('Tigist Shop Updated');
  const saveChanges = page.getByRole('button', { name: 'Save Changes', exact: true });
  await expect(saveChanges).toBeVisible();
  await saveChanges.click();
  await expect(page.getByRole('button', { name: /saved/i })).toBeVisible();

  await page.getByRole('tab', { name: 'Data', exact: true }).click();
  await page.getByRole('button', { name: /your data/i }).click();
  const startOver = page.getByRole('button', { name: /start over on this phone/i });
  await expect(startOver).toBeVisible();
  await startOver.click();

  await expect(page.getByRole('heading', { name: 'Start over on this phone?' })).toBeVisible();
  await expect(page.getByText(/this will delete 0 entries and 0 customer ledgers/i)).toBeVisible();
  await page.getByRole('button', { name: /continue/i }).click();

  await expect(page.getByRole('heading', { name: 'Are you sure?' })).toBeVisible();
  await page.getByRole('button', { name: /yes, delete everything/i }).click();

  await expect(page.getByRole('button', { name: /shop owner/i })).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /shop owner/i }).click();
  await expect(page.getByPlaceholder(/enter your name/i)).toHaveValue('');
});
