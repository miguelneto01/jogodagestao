// Teste de fumaça do AP no navegador (Chromium via Playwright). Uso: node tests/e2e.mjs [funcionamento|desmontagem]
// Sem argumento roda as duas partes; elas são independentes e podem rodar em paralelo.
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { serve } from '../tools/serve.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const shots = new URL('./screenshots/', import.meta.url).pathname;
await mkdir(shots, { recursive: true });

const part = process.argv[2];
const PORT = part === 'desmontagem' ? 8018 : 8017;
const server = await serve(PORT);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 750 } });
const problems = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message/.test(m.text())) problems.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => { await wait(900); await page.screenshot({ path: `${shots}${name}.png` }); };
const check = (ok, msg) => { console.log(`${ok ? 'ok ' : 'FALHOU'} ${msg}`); if (!ok) process.exitCode = 1; };

try {
  await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.lab, null, { timeout: 120000 });
  check(await page.evaluate(() => window.lab.errors.length === 0), 'todos os componentes construídos');
  await shot('01-completo');

  if (part !== 'desmontagem') {
    await page.click('#start');
    await page.click('#accel', { delay: 100 });
    for (let i = 0; i < 6; i++) await page.click('#rpm-up');
    await page.waitForFunction(() => window.lab.sim.state.rpm > 3000, null, { timeout: 30000 });
    const s = await page.evaluate(() => ({ ...window.lab.sim.state, theta: window.lab.state.theta }));
    check(s.running && s.rpm > 2000, `motor ligado (${s.rpm.toFixed(0)} rpm, ${s.boost.toFixed(2)} bar)`);

    for (const view of ['operation', 'turbo', 'lubrication', 'cooling', 'fuel', 'ignition']) {
      await page.click(`[data-view="${view}"]`);
      await shot(`02-${view}`);
    }

    await page.click('[data-view="motor"]');
    await page.click('[data-toggle="cut"]');
    await page.click('[data-camera="right"]');
    await shot('03-corte');
    await page.click('[data-toggle="cut"]');
    await page.click('#stop');
  }

  if (part !== 'funcionamento') {
    await page.click('[data-view="disassembly"]');
    for (const stage of [2, 5, 6, 7, 8]) {
      await page.click(`#view-content [data-stage="${stage}"]`);
      await page.waitForFunction(() => !window.lab.disassembly.busy, null, { timeout: 30000 });
      await shot(`04-etapa-${stage}`);
    }
    const removed = await page.evaluate(() => [...window.lab.items.values()].filter((i) => i.holder.visible).map((i) => i.def.id));
    check(removed.length === 3 && removed.includes('block'), `bloco vazio: restam ${removed.join(', ')}`);

    await page.click('#reassemble');
    await page.waitForFunction(() => !window.lab.disassembly.busy, null, { timeout: 30000 });
    await page.waitForFunction(() => window.lab.state.explode === 0);
    const home = await page.evaluate(() => [...window.lab.items.values()].every((i) => i.removal.r === 0 && i.holder.position.length() < 1e-6));
    check(home, 'remontagem devolve todas as peças à origem');

    await page.locator('#explode').fill('1');
    await page.click('[data-camera="iso"]');
    await page.evaluate(() => window.lab.rig.preset('iso', 40));
    await shot('05-explodida');
    await page.locator('#explode').fill('0');

    await page.click('[data-view="library"]');
    await page.fill('#lib-search', 'virabrequim');
    await page.click('#lib-list [data-part="crankshaft"]');
    check((await page.textContent('#part-info h2')) === 'Virabrequim', 'biblioteca abre a ficha da peça');
    await shot('06-peca');
    await page.click('#part-info [data-action="isolate"]');
    await shot('06b-isolada');
    await page.click('#part-info [data-action="isolate"]');

    // clique real no canvas seleciona uma peça
    await page.keyboard.press('Escape');
    await page.click('[data-view="motor"]');
    await wait(1500);
    const box = await page.locator('#viewport canvas').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const picked = await page.evaluate(() => window.lab.state.selected);
    check(Boolean(picked), `raycast seleciona peça (${picked})`);

    await page.setViewportSize({ width: 390, height: 780 });
    await shot('07-celular');
  }
} finally {
  console.log(problems.length ? `Problemas no console:\n${[...new Set(problems)].join('\n')}` : 'console limpo');
  if (problems.some((p) => !p.startsWith('warning'))) process.exitCode = 1;
  await browser.close();
  server.close();
}
