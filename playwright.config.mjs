// Testes com navegador real. Rode no seu computador:
//   npm install && npx playwright install chromium && npm run test:e2e
// As capturas de tela ficam em test-results/capturas/.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30000,
  use: { baseURL: 'http://127.0.0.1:8080', locale: 'pt-BR' },
  webServer: { command: 'python3 -m http.server 8080 --bind 127.0.0.1', port: 8080, reuseExistingServer: true },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }]
});
