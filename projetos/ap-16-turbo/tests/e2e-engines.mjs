// Teste de fumaça da moto ou do turboélice. Uso: node tests/e2e-engines.mjs moto|turboelice
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { serve } from '../tools/serve.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const motor = process.argv[2] ?? 'moto';
const port = motor === 'moto' ? 8022 : 8023;
const last = { moto: ['case-left'], turboelice: ['gas-case'] }[motor];
const shots = new URL('./screenshots/', import.meta.url).pathname;
await mkdir(shots, { recursive: true });
const server = await serve(port);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const problems = new Set();
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) problems.add(m.text()); });
page.on('pageerror', (e) => problems.add(e.message));
const check = (ok, msg) => { console.log(`${ok ? 'ok ' : 'FALHOU'} ${motor}: ${msg}`); if (!ok) process.exitCode = 1; };
const shot = (n) => page.screenshot({ path: `${shots}${motor}-${n}.png` });

try {
  // chega pelo seletor, a partir do AP
  await page.goto(`http://localhost:${port}/`);
  await page.click(`#engine-picker a[href="?motor=${motor}"]`);
  await page.waitForFunction((id) => window.lab?.machine.id === id, motor, { timeout: 60000 });
  check(await page.evaluate(() => !window.lab.errors.length), 'seletor abre o motor e todas as peças são construídas');
  await page.click('#start');
  for (let i = 0; i < 5; i++) await page.click('#rpm-up');
  if (motor === 'moto') await page.selectOption('#choice', '2');
  await page.waitForFunction((id) => { const s = window.lab.sim.state; return id === 'moto' ? s.speed > 5 : s.lit && s.rpm > 200; }, motor, { timeout: 40000 });
  check(true, 'motor ligado e transmitindo movimento');
  for (const v of await page.evaluate(() => window.lab.machine.views.map((x) => x.id))) {
    await page.click(`[data-view="${v}"]`);
    await page.waitForTimeout(900);
    await shot(v);
  }
  await page.click('#stop');
  const visible = await page.evaluate(async () => {
    const { disassembly, items, machine } = window.lab;
    disassembly.goTo(machine.stages.length - 1, { instant: true });
    await new Promise((ok) => setTimeout(ok, 600));
    return [...items.values()].filter((i) => i.holder.visible).map((i) => i.def.id);
  });
  check(JSON.stringify(visible) === JSON.stringify(last), `última etapa deixa só ${visible}`);
  await page.click('#reassemble');
  await page.waitForFunction(() => [...window.lab.items.values()].every((i) => i.removal.r === 0), null, { timeout: 20000 });
  check(true, 'remontagem completa');
  await page.click('[data-view="library"]');
  await page.click('#lib-list button');
  check(await page.isVisible('#part-info h2'), 'biblioteca abre a ficha');
  await page.setViewportSize({ width: 390, height: 780 });
  await page.waitForTimeout(600);
  await shot('celular');
  check(await page.isVisible('#engine-picker a[aria-current]'), 'seletor visível no celular');
} catch (err) {
  check(false, err.message);
} finally {
  check(!problems.size, problems.size ? [...problems].join(' | ') : 'console limpo');
  await browser.close();
  server.close();
}
