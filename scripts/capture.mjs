// Captures every manual screenshot listed in scripts/shots.mjs from a running
// MyPath-V3 dev server, with the app's own guided-link arrows (?anno=1...).
//
//   pnpm capture                 # all shots
//   pnpm capture students/       # only names starting with "students/"
//   MYPATH_URL=http://localhost:3333 pnpm capture
//
// Writes src/assets/manual/<name>.png at 2x. Read-only: shots open dialogs
// but never press save, so the dev database is left as it was.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { shots } from './shots.mjs';

const BASE = process.env.MYPATH_URL ?? 'http://localhost:3333';
// Seed accounts from MyPath-V3 database/seeders/03_account_seeder.ts (dev only, invented data).
const PASSWORD = process.env.MYPATH_SEED_PASSWORD ?? 'password1234';
const OUT = new URL('../src/assets/manual/', import.meta.url).pathname;
const only = process.argv[2] ?? '';

const browser = await chromium.launch();
const sessions = new Map();

/** One signed-in context per seed account ("staff", "student", "student2"...). */
async function session(who) {
	if (sessions.has(who)) return sessions.get(who);
	const context = await browser.newContext({
		viewport: { width: 1280, height: 800 },
		deviceScaleFactor: 2,
		locale: 'th-TH',
		colorScheme: 'light',
	});
	const page = await context.newPage();
	if (who === 'guest') {
		const s = { context, page, ctx: {} };
		sessions.set(who, s);
		return s;
	}
	await page.goto(BASE + '/login');
	await page.locator('input[type=email]').fill(`${who}@example.com`);
	await page.locator('input[type=password]').fill(PASSWORD);
	await page.locator('button[type=submit]').click();
	await page.waitForURL((u) => !u.pathname.startsWith('/login'));
	const s = { context, page, ctx: who === 'staff' ? await staffIds(page) : {} };
	sessions.set(who, s);
	return s;
}

/** Map nicknames and Path names to the uuids that URLs need. */
async function staffIds(page) {
	const read = async (path) => {
		await page.goto(BASE + path);
		await page.waitForLoadState('networkidle');
		return page.$$eval('main a[href]', (as) =>
			Object.fromEntries(as.map((a) => [a.textContent.trim(), a.getAttribute('href')])),
		);
	};
	const studentLinks = await read('/students');
	const pathLinks = await read('/paths');
	const find = (links, text) => {
		const hit = Object.entries(links).find(([t]) => t.includes(text));
		if (!hit) throw new Error(`no link containing "${text}"`);
		return hit[1];
	};
	const student = (nick) => find(studentLinks, nick);
	/** A student's plan page, found by its name on Student Detail. */
	const plan = async (nick, name) => find(await read(student(nick)), name);
	return { student, plan, path: (name) => find(pathLinks, name) };
}

function annoQuery(arrows) {
	const q = new URLSearchParams();
	if (!arrows?.length) return '';
	q.set('anno', '1');
	arrows.forEach((a, i) => {
		const n = i + 1;
		if (a.head) {
			q.set(`arrow${n}head`, a.head);
			if (a.tail) q.set(`arrow${n}tail`, a.tail);
		} else q.set(`arrow${n}target`, a.css ?? `[data-anno="${n}"]`);
		if (a.label) q.set(`arrow${n}label`, a.label);
		if (a.border) q.set(`arrow${n}border`, '1');
	});
	return q.toString();
}

let ok = 0;
const failed = [];
for (const shot of shots.filter((s) => s.name.startsWith(only))) {
	try {
		const { page, ctx } = await session(shot.as ?? 'staff');
		await page.setViewportSize(shot.viewport ?? { width: 1280, height: 800 });
		const path = typeof shot.path === 'function' ? await shot.path(ctx) : shot.path;
		const query = annoQuery(shot.arrows);
		await page.goto(BASE + path + (query ? (path.includes('?') ? '&' : '?') + query : ''));
		await page.waitForLoadState('networkidle');
		if (shot.before) await shot.before(page);
		// Arrows found by Playwright locator: tag the element so the overlay's selector finds it.
		for (const [i, a] of (shot.arrows ?? []).entries()) {
			if (a.css || a.head) continue;
			const el = a.locate(page).first();
			await el.waitFor({ state: 'visible', timeout: 5000 });
			await el.evaluate((node, n) => node.setAttribute('data-anno', String(n)), i + 1);
		}
		// Arrows draw only for targets on screen: bring the first one into view unless the shot says not to.
		const first = shot.arrows?.[0];
		if (first && !first.head && shot.scroll !== false) {
			const sel = first.css ?? '[data-anno="1"]';
			await page.locator(sel).first().evaluate((n) => n.scrollIntoView({ block: 'center' }));
		}
		await page.waitForTimeout(700); // fonts settle, overlay fades in
		const file = OUT + shot.name + '.png';
		await mkdir(dirname(file), { recursive: true });
		const clip = shot.clip ? await clipOf(page, shot.clip, shot.pad) : undefined;
		await page.screenshot({ path: file, clip });
		ok++;
		console.log('✓', shot.name);
	} catch (e) {
		failed.push(shot.name);
		console.log('✗', shot.name, '-', e.message.split('\n')[0]);
	}
}
await browser.close();
console.log(`\n${ok} captured, ${failed.length} failed${failed.length ? ': ' + failed.join(', ') : ''}`);
process.exitCode = failed.length ? 1 : 0;

/** clip: a locator function -> its box padded (shot.pad, default 220px so arrow labels fit), or a plain {x,y,width,height}. */
async function clipOf(page, clip, shotPad = 220) {
	if (typeof clip !== 'function') return clip;
	const box = await clip(page).first().boundingBox();
	const vp = page.viewportSize();
	const pad = shotPad;
	const x = Math.max(0, box.x - pad);
	const y = Math.max(0, box.y - pad);
	return {
		x,
		y,
		width: Math.min(vp.width - x, box.width + pad * 2),
		height: Math.min(vp.height - y, box.height + pad * 2),
	};
}
