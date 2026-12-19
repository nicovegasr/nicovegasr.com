import { expect, test } from '@playwright/test';
import { POST_EDITOR_ENDPOINT, POST_EDITOR_HEADER } from '@/features/posts/editor/post-editor-contract';

// The local editor must never reach the published site: these tests run against the static build.
test.describe('the local post editor in the published site', () => {
  test('is not on the page', async ({ page }) => {
    await page.goto('/blog/antes-del-iceberg-de-kubernetes/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-post-editor]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Editar/ })).toHaveCount(0);
    const stylesheets = await page.evaluate(() =>
      [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText)).join('\n'),
    );
    expect(stylesheets).not.toContain('post-editor');
  });

  test('cannot save anything', async ({ request }) => {
    const response = await request.post(POST_EDITOR_ENDPOINT, {
      headers: { [POST_EDITOR_HEADER]: '1' },
      data: { locale: 'es', slug: 'antes-del-iceberg-de-kubernetes', body: 'overwritten' },
    });

    expect(response.ok()).toBe(false);
  });
});
