const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(process.cwd(), 'p2-bot-results');
fs.mkdirSync(OUT, { recursive: true });
const report = {
  source: 'voxel-horizon (2).html',
  branch: process.env.GITHUB_REF_NAME || 'unknown',
  startedAt: new Date().toISOString(),
  method: 'Chromium browser runtime + synthetic keyboard driver; reads live VH.Drive vehicle telemetry',
  cars: [],
  consoleErrors: [],
  pageErrors: [],
  notes: []
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function telemetry(page) {
  return page.evaluate(() => {
    const v = VH?.Drive?.vehicle;
    if (!v) return null;
    const t = v.t || {};
    const wheels = v.wheels || [];
    return {
      carId: v.spec?.id || null,
      speedKmh: Number(t.speedKmh || 0),
      yawRate: Number(t.yawRate || 0),
      beta: Number(t.beta || 0),
      steerAngle: Number(v.steerAngle || 0),
      grounded: wheels.filter(w => w.grounded).length,
      wheelCount: wheels.length,
      stm: !!t.stm,
      stmCut: !!t.stmCut,
      throttle: Number(t.throttle || 0),
      brake: Number(t.brake || 0),
      handbrake: Number(t.handbrake || 0),
      surface: t.surface || null,
      x: Number(v.pos?.x || 0),
      z: Number(v.pos?.z || 0),
      heading: v.quat ? Math.atan2(2*(v.quat.w*v.quat.y + v.quat.x*v.quat.z), 1-2*(v.quat.y*v.quat.y+v.quat.z*v.quat.z)) : null
    };
  });
}
async function press(page, key, ms) {
  await page.keyboard.down(key);
  await sleep(ms);
  await page.keyboard.up(key);
}
async function releaseAll(page) {
  for (const k of ['KeyW','KeyA','KeyD','KeyS','Space','ArrowUp','ArrowLeft','ArrowRight']) {
    try { await page.keyboard.up(k); } catch {}
  }
}
async function collect(page, durationMs, sampleMs=100) {
  const rows = [];
  const start = Date.now();
  while (Date.now() - start < durationMs) {
    const t = await telemetry(page);
    if (t) rows.push({ elapsedMs: Date.now()-start, ...t });
    await sleep(sampleMs);
  }
  return rows;
}
async function accelerateTo(page, targetKmh, timeoutMs=14000) {
  const start = Date.now();
  await page.keyboard.down('KeyW');
  let latest = await telemetry(page);
  while (Date.now()-start < timeoutMs) {
    await sleep(150);
    latest = await telemetry(page);
    if (latest && latest.speedKmh >= targetKmh) break;
  }
  return latest;
}
function assess(rows) {
  const releaseRows = rows.filter(x => Math.abs(x.steerAngle) < 0.035 && x.speedKmh > 25);
  let sustained = 0, maxSustained = 0;
  for (const x of releaseRows) {
    if (Math.abs(x.yawRate) > 0.65 && Math.abs(x.beta) > 0.22) {
      sustained += 1;
      maxSustained = Math.max(maxSustained, sustained);
    } else sustained = 0;
  }
  const maxYaw = Math.max(0, ...rows.map(x => Math.abs(x.yawRate)));
  const maxBeta = Math.max(0, ...rows.map(x => Math.abs(x.beta)));
  const minGrounded = rows.length ? Math.min(...rows.map(x => x.grounded)) : null;
  return {
    samples: rows.length,
    maxAbsYawRate: Number(maxYaw.toFixed(3)),
    maxAbsBetaRad: Number(maxBeta.toFixed(3)),
    maxAbsBetaDeg: Number((maxBeta*180/Math.PI).toFixed(1)),
    minGroundedWheels: minGrounded,
    centeredSteerHighYawBetaSamples: maxSustained,
    potentialRunawayRotation: maxSustained >= 12
  };
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error') report.consoleErrors.push(m.text()); });
  page.on('pageerror', e => report.pageErrors.push(String(e)));
  try {
    await page.goto('file://' + path.join(process.cwd(), 'voxel-horizon (2).html'), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => typeof VH !== 'undefined' && VH.Cars && VH.Drive && VH.Scene, null, { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll('.car-card').length >= 24, null, { timeout: 60000 });
    await sleep(2500);
    const initial = await page.evaluate(() => ({
      cars: VH.Cars.length,
      cards: document.querySelectorAll('.car-card').length,
      webgl: !!VH.Scene.renderer,
      selected: VH.Cars[VH.State.selected]?.id
    }));
    report.initial = initial;
    if (initial.cars !== 24 || initial.cards !== 24) throw new Error('Expected 24 cars/cards; got ' + JSON.stringify(initial));
    await page.screenshot({ path: path.join(OUT, '01-showroom.png'), fullPage: false });

    const summaries = [];
    for (let i=0; i<24; i++) {
      await releaseAll(page);
      if (await page.evaluate(() => VH.Drive.active)) {
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !VH.Drive.active, null, { timeout: 10000 });
      }
      await page.evaluate(i => document.querySelectorAll('.car-card')[i].click(), i);
      await page.waitForFunction(i => VH.State.selected === i && !VH.State.loading, i, { timeout: 30000 });
      await page.waitForFunction(() => VH.Drive.enter && VH.Scene.renderer, null, { timeout: 10000 });
      await page.keyboard.press('g');
      await page.waitForFunction(() => VH.Drive.active && VH.Drive.vehicle, null, { timeout: 15000 });
      await sleep(500);

      const carMeta = await page.evaluate(() => {
        const v = VH.Drive.vehicle;
        return { index: VH.State.selected, id: v.spec.id, drivetrain: v.spec.drivetrain, powerPS: v.spec.powerPS, massKg: v.spec.mass, topSpeedKmh: v.spec.topSpeedKmh };
      });
      const trials = [];
      const profiles = [
        { name:'low-speed-left-release', target:40, turn:'KeyA', turnMs:900, releaseMs:2500 },
        { name:'mid-speed-right-release', target:80, turn:'KeyD', turnMs:900, releaseMs:3000 },
        { name:'high-speed-left-release-repeat1', target:115, turn:'KeyA', turnMs:1100, releaseMs:3500 },
        { name:'high-speed-right-release-repeat1', target:115, turn:'KeyD', turnMs:1100, releaseMs:3500 },
        { name:'high-speed-left-release-repeat2', target:115, turn:'KeyA', turnMs:1100, releaseMs:3500 },
        { name:'high-speed-right-release-repeat2', target:115, turn:'KeyD', turnMs:1100, releaseMs:3500 }
      ];
      for (const p of profiles) {
        await releaseAll(page);
        await page.keyboard.press('r');
        await sleep(700);
        await page.keyboard.down('KeyW');
        const reached = await accelerateTo(page, p.target, 12000);
        await page.keyboard.down(p.turn);
        await sleep(p.turnMs);
        await page.keyboard.up(p.turn);
        const rows = await collect(page, p.releaseMs, 100);
        await page.keyboard.up('KeyW');
        const result = { name:p.name, requestedSpeedKmh:p.target, reachedSpeedKmh:reached?.speedKmh ?? null, ...assess(rows), samples:rows };
        trials.push(result);
        if (result.potentialRunawayRotation) report.notes.push({ car:carMeta.id, trial:p.name, warning:'centered steering with sustained yaw-rate and sideslip' });
      }
      // Additional, distinct recovery checks: counter-steer and handbrake drift release.
      for (const p of [
        { name:'countersteer-recovery', first:'KeyA', second:'KeyD' },
        { name:'handbrake-drift-release', first:'KeyA', second:null }
      ]) {
        await releaseAll(page);
        await page.keyboard.press('r');
        await sleep(500);
        await page.keyboard.down('KeyW');
        await sleep(4500);
        await page.keyboard.down(p.first);
        if (p.name === 'handbrake-drift-release') await page.keyboard.down('Space');
        await sleep(900);
        await page.keyboard.up(p.first);
        if (p.second) { await page.keyboard.down(p.second); await sleep(1200); await page.keyboard.up(p.second); }
        else await page.keyboard.up('Space');
        const rows = await collect(page, 2500, 100);
        await page.keyboard.up('KeyW');
        trials.push({ name:p.name, ...assess(rows), samples:rows });
      }
      await releaseAll(page);
      const summary = {
        ...carMeta,
        trialCount: trials.length,
        potentialRunawayTrials: trials.filter(t=>t.potentialRunawayRotation).map(t=>t.name),
        trials: trials.map(({samples,...rest})=>rest)
      };
      summaries.push(summary);
      report.cars.push({ ...summary, trials });
      if (i===0 || i===7 || i===15 || i===23 || summary.potentialRunawayTrials.length) {
        await page.screenshot({ path: path.join(OUT, 'car-'+String(i+1).padStart(2,'0')+'-'+carMeta.id+'.png'), fullPage:false });
      }
      fs.writeFileSync(path.join(OUT,'report-progress.json'), JSON.stringify(report,null,2));
      console.log('CAR', i+1, carMeta.id, 'trials', trials.length, 'warnings', summary.potentialRunawayTrials.length);
    }
    report.finishedAt = new Date().toISOString();
    report.summary = {
      carsTested: report.cars.length,
      totalTrials: report.cars.reduce((n,c)=>n+c.trialCount,0),
      carsWithPotentialRunaway: report.cars.filter(c=>c.potentialRunawayTrials.length).map(c=>c.id),
      consoleErrorCount: report.consoleErrors.length,
      pageErrorCount: report.pageErrors.length
    };
    fs.writeFileSync(path.join(OUT,'report.json'), JSON.stringify(report,null,2));
    fs.writeFileSync(path.join(OUT,'summary.json'), JSON.stringify(report.summary,null,2));
    console.log('SUMMARY', JSON.stringify(report.summary));
    if (report.pageErrors.length) process.exitCode = 1;
  } catch (e) {
    report.fatalError = String(e && e.stack || e);
    report.finishedAt = new Date().toISOString();
    fs.writeFileSync(path.join(OUT,'fatal-report.json'), JSON.stringify(report,null,2));
    console.error(e);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
