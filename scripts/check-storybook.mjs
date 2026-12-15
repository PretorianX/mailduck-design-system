import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const url = 'http://127.0.0.1:6006';
const report = 'coverage/storybook';
await mkdir(report, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  for (const [platform, width, height] of [
    ['ios', 390, 844],
    ['android', 360, 800],
    ['android', 320, 640],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
    });
    for (const story of [
      'sign-in',
      'inbox',
      'compose',
      'calendar',
      'event',
      'contacts',
      'filters',
    ]) {
      const id = 'mobile-' + platform + '--' + story;
      // This page runs axe explicitly. Avoid a concurrent scan from Storybook's
      // afterEach hook without changing accessibility checks in other sessions.
      await page.goto(
        url + '/iframe.html?viewMode=story&globals=a11y.manual:!true&id=' + id,
      );
      await page
        .locator('#storybook-root main.aelo')
        .waitFor({ timeout: 15000 });
      await page.evaluate(() => document.fonts.ready);
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const result = await page.evaluate(async () => {
        const root = document.getElementById('storybook-root');
        const { violations } = await window.axe.run(root);
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          violations: violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => n.target),
          })),
        };
      });
      results.push({ id, width, ...result });
      await page.screenshot({
        path: report + '/' + id + '-' + width + '.png',
        animations: 'disabled',
      });
    }
    await page.close();
  }
} finally {
  await browser.close();
  await writeFile(report + '/checks.json', JSON.stringify(results, null, 2));
}
const failed = results.filter(
  (r) =>
    r.overflow ||
    r.violations.some((v) => ['serious', 'critical'].includes(v.impact)),
);
if (failed.length) {
  console.error(JSON.stringify(failed, null, 2));
  process.exitCode = 1;
}
