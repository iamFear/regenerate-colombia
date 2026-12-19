import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4373', channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: { command: 'node server/index.mjs',
    env: {
      PORT: '4373', SITE_URL: '', PUBLIC_BOOKING_ENDPOINT: '/api/solicitudes',
      PUBLIC_PRIVACY_CONTROLLER: 'Prueba', PUBLIC_PRIVACY_CONTACT: 'test@example.org', PUBLIC_RETENTION_DAYS: '30',
      DATABASE_PATH: join(mkdtempSync(join(tmpdir(), 'regenerate-e2e-')), 'test.sqlite'),
    }, url: 'http://127.0.0.1:4373', reuseExistingServer: false },
});
