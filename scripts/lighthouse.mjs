import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { mkdir, writeFile } from 'node:fs/promises';
const url = process.env.AUDIT_URL || 'http://127.0.0.1:4322';
await mkdir('reports', { recursive: true });
const chrome = await launch({ chromeFlags: ['--headless', '--no-sandbox'], chromePath: process.env.CHROME_PATH });
try {
  for (const mode of ['mobile', 'desktop']) {
    const { lhr, report } = await lighthouse(url, { port: chrome.port, output: ['html', 'json'], logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], ...(mode === 'desktop' ? { preset: 'desktop' } : {}) });
    if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
    await writeFile(`reports/lighthouse-${mode}.html`, report[0]);
    await writeFile(`reports/lighthouse-${mode}.json`, report[1]);
    console.log(mode, Object.fromEntries(Object.entries(lhr.categories).map(([key, value]) => [key, Math.round(value.score * 100)])));
    for (const [key, audit] of Object.entries(lhr.audits)) if (audit.score !== null && audit.score < .9 && audit.details) console.log(key, audit.title, audit.displayValue || '');
  }
} finally { await Promise.resolve(chrome.kill()); }
