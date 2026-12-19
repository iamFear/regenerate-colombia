import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const url = process.env.AUDIT_URL || 'http://127.0.0.1:4322';
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const summary = [
  '## Lighthouse · mínimo 96/100 en cada categoría',
  '| Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO |',
  '| --- | ---: | ---: | ---: | ---: |',
];

await mkdir('reports', { recursive: true });
const chrome = await launch({
  chromeFlags: ['--headless', ...(process.env.GITHUB_ACTIONS ? ['--no-sandbox'] : [])],
  chromePath: process.env.CHROME_PATH,
});

try {
  for (const mode of ['mobile', 'desktop']) {
    try {
      // The Node API ignores the CLI preset flag. Pass the full desktop configuration.
      const { lhr, report } = await lighthouse(url, {
        port: chrome.port,
        output: ['html', 'json'],
        logLevel: 'error',
        onlyCategories: categories,
      }, mode === 'desktop' ? desktopConfig : undefined);
      await writeFile(`reports/lighthouse-${mode}.html`, report[0]);
      await writeFile(`reports/lighthouse-${mode}.json`, report[1]);
      if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
      if (lhr.configSettings.formFactor !== mode) throw new Error('Dispositivo incorrecto');

      const scores = categories.map(key => {
        const score = lhr.categories[key]?.score;
        const points = Number.isFinite(score) ? Math.round(score * 100) : null;
        if (points === null || points <= 95) {
          console.error(`${mode} / ${key}: ${points ?? 'sin resultado'}. Se requiere más de 95.`);
          process.exitCode = 1;
        }
        return points ?? '❌';
      });
      summary.push(`| ${mode} | ${scores.join(' | ')} |`);
      for (const audit of Object.values(lhr.audits)) {
        if (audit.score !== null && audit.score < .9 && audit.details) {
          console.log(mode, audit.id, audit.displayValue || audit.title);
        }
      }
    } catch (error) {
      console.error(mode, error);
      summary.push(`| ${mode} | Error | — | — | — |`);
      process.exitCode = 1;
    }
  }
} finally {
  await chrome.kill();
}

console.log(summary.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
}
