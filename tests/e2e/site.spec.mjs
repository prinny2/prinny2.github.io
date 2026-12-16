// Navegador real: larguras do briefing, estouro horizontal, console, contraste, teclado e fluxo de orçamento.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const larguras = [360, 390, 768, 1024, 1440, 1920];
const paginas = ['/', '/servicos/', '/projetos/', '/projetos/leadbellus/', '/demonstracoes/', '/orcamento/', '/sites-para-lojas/', '/sobre/'];

for (const caminho of paginas) {
  for (const largura of larguras) {
    test(`${caminho} em ${largura}px: sem estouro e sem erro no console`, async ({ page }) => {
      const erros = [];
      page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
      page.on('pageerror', (e) => erros.push(e.message));
      await page.setViewportSize({ width: largura, height: 900 });
      await page.goto(caminho);
      await page.waitForLoadState('networkidle');
      const estouro = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(estouro, 'rolagem horizontal').toBeLessThanOrEqual(0);
      expect(erros).toEqual([]);
      const nome = caminho === '/' ? 'inicio' : caminho.replace(/\//g, '-').replace(/^-|-$/g, '');
      await page.screenshot({ path: `test-results/capturas/${nome}-${largura}.png`, fullPage: true });
    });
  }
}

test('contraste e acessibilidade (axe, WCAG 2.2 AA)', async ({ page }) => {
  for (const caminho of paginas) {
    await page.goto(caminho);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${caminho} ${v.id}`)).toEqual([]);
  }
});

test('menu do celular abre, fecha com Esc e devolve o foco', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const botao = page.getByRole('button', { name: 'Menu' });
  await botao.click();
  await expect(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Serviços' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(botao).toBeFocused();
});

test('orçamento pelo teclado até o link do WhatsApp', async ({ page }) => {
  await page.goto('/orcamento/?utm_source=google&utm_campaign=teste');
  await page.getByText('Site-catálogo', { exact: false }).first().click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Segmento').selectOption('Loja ou comércio');
  await page.getByLabel('O que você precisa resolver?').fill('Passo o dia mandando foto e preço.');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Nome').fill('Ana');
  await page.getByLabel('WhatsApp com DDD').fill('(91) 98888-7777');
  await page.keyboard.press('Enter');
  const link = page.getByRole('link', { name: 'Enviar no WhatsApp' });
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/5591992875776\?text=/);
  await expect(page.locator('#resumo-texto')).toContainText('google / teste');
  await page.screenshot({ path: 'test-results/capturas/orcamento-resumo.png', fullPage: true });
});

test('tempo de carregamento da página inicial', async ({ page }) => {
  await page.goto('/');
  const m = await page.evaluate(() => new Promise((ok) => {
    new PerformanceObserver((l) => { const e = l.getEntries().at(-1); ok({ lcp: Math.round(e.startTime) }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    setTimeout(() => ok({ lcp: null }), 3000);
  }));
  const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0));
  console.log(`LCP local: ${m.lcp} ms · recursos: ${Math.round(bytes / 1024)} KB`);
  expect(m.lcp ?? 0).toBeLessThan(2500);
});
