// Fokus-Boot sperrt Apps (Seenot), kürzere Freigaben, gemeinsame Bootsfahrt, Stimmung
const { test, expect, newGame, dismiss } = require("./helpers");

const ME = "ME0000000000001", LENA = "LENA00000000001";
test.beforeEach(async ({ page }) => {
  await page.addInitScript(([ME, LENA]) => {
    const st = {}; window.ST = st;
    const d = new Date(), t = new Date(d); t.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
    const y = t.getFullYear(), w1 = new Date(y, 0, 4);
    window.WK = y + "-W" + String(1 + Math.round(((t - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7)).padStart(2, "0");
    st["players/" + ME + "/friends/" + LENA] = { since: 1 };
    st["players/" + LENA] = { name: "Lena", avatar: "Katze" };
    st["weeks/" + window.WK + "/ranks/" + LENA] = { name: "Lena", avatar: "Katze", avg: 90, days: 3, good: 2, streak: 4, world: "Heimatinseln" };
    window.OFFLAND_FAKE_NET = { uid: "fake", get: async k => st[k] ? JSON.parse(JSON.stringify(st[k])) : null,
      set: async (k, v) => { st[k] = Object.assign(st[k] || {}, JSON.parse(JSON.stringify(v))); }, del: async k => { delete st[k]; },
      list: async pre => Object.keys(st).filter(k => k.startsWith(pre + "/") && !k.slice(pre.length + 1).includes("/")).map(k => Object.assign({ id: k.slice(pre.length + 1) }, st[k])),
      count: async () => 0, inc: async () => {} };
  }, [ME, LENA]);
});

const clear = page => page.evaluate(() => { document.getElementById("modalRoot").innerHTML = ""; T.S.pending = []; });

test("Bootsfahrt mit Insel-Schutz: zweimal trotzdem geöffnet = gekentert, ohne Fang", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { T.S.shield = { mode: "always", sim: ["insta"] }; T.S.stSim = { status: "approved" }; });
  await clear(page);
  await page.evaluate(() => T.startBoat(25, "ruhe", ""));
  const fish = await page.evaluate(() => T.S.fish);
  await page.evaluate(() => { T.S.boat.simSea = 2; T.finishBoat(); });
  await expect(page.locator("#modalRoot")).toContainText("Gekentert");
  expect(await page.evaluate(() => T.S.fish)).toBe(fish);
  expect(await page.evaluate(() => T.S.feed[0].text)).toMatch(/gekentert/);
});

test("Einmal Seenot: Hinweis, der Fang ist noch zu retten", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { T.S.shield = { mode: "always", sim: ["insta"] }; T.S.stSim = { status: "approved" }; });
  await clear(page);
  await page.evaluate(() => { T.startBoat(25, "ruhe", ""); T.S.boat.simSea = 1; T.finishBoat(); });
  await expect(page.locator("#modalRoot")).toContainText("Einmal Seenot");
  const fish = await page.evaluate(() => T.S.fish);
  await page.click("#boatYes");
  expect(await page.evaluate(() => T.S.fish)).toBeGreaterThan(fish);
});

test("Freigaben werden kürzer: 15 → 10 → 5 Minuten", async ({ page }) => {
  await newGame(page);
  expect(await page.evaluate(() => [0, 1, 2, 5].map(n => T.shNextUnlock(15, n)))).toEqual([15, 10, 5, 5]);
  expect(await page.evaluate(() => [0, 1, 2].map(n => T.shNextUnlock(5, n)))).toEqual([5, 3, 2]);
  await page.evaluate(() => { T.S.shield = { mode: "always", sim: ["insta"], unlock: 15 }; T.S.stSim = { status: "approved" }; });
  await clear(page);
  await page.evaluate(() => T.settingsSheet());
  await expect(page.locator("#shShrink")).toContainText("15 → 10 → 5 Min.");
  await expect(page.locator("#shShrink")).toContainText("Seenot");
});

test("Gemeinsame Bootsfahrt: Einladung annehmen, Stand wird geteilt", async ({ page }) => {
  await newGame(page, "Mia");
  await page.evaluate(([ME, LENA]) => { T.S.online = { on: true, pub: false, pid: ME };
    window.ST["weeks/" + window.WK + "/ranks/" + LENA].bInv = { id: "J1", vs: ME, until: Date.now() + 20 * 60000, dur: 25 }; }, [ME, LENA]);
  await clear(page);
  await page.evaluate(() => T.jointNetCheck(true));
  await expect(page.locator("#modalRoot")).toContainText("Lena lädt dich aufs Boot ein");
  await page.click("#jYes");
  expect(await page.evaluate(() => T.S.boat && T.S.boat.joint.id)).toBe("J1");
  expect(await page.evaluate(() => T.S.boat.dur)).toBeGreaterThanOrEqual(19);
  await expect.poll(() => page.evaluate(ME => JSON.stringify((window.ST["weeks/" + window.WK + "/ranks/" + ME] || {}).bSt), ME)).toContain('"st":"fahrt"');
});

test("Gemeinsame Bootsfahrt: Doppelfang, wenn beide durchhalten, leer, wenn eine Seite zum Handy greift", async ({ page }) => {
  await newGame(page, "Mia");
  await page.evaluate(([ME, LENA]) => { T.S.online = { on: true, pub: false, pid: ME };
    T.S.jointPend = [{ id: "J2", vs: LENA, name: "Lena", dur: 30, at: Date.now() }, { id: "J3", vs: LENA, name: "Lena", dur: 30, at: Date.now() }];
    window.ST["weeks/" + window.WK + "/ranks/" + LENA].bSt = { id: "J2", st: "ok" }; }, [ME, LENA]);
  await clear(page);
  const pts = await page.evaluate(() => T.S.points);
  await page.evaluate(() => T.jointNetCheck(true));
  await expect(page.locator("#modalRoot")).toContainText("Doppelfang mit Lena");
  expect(await page.evaluate(() => T.S.points)).toBeGreaterThan(pts + 30);
  expect(await page.evaluate(() => T.S.jointPend.map(p => p.id))).toEqual(["J3"]);   // J3: Lena hat sich noch nicht gemeldet
  await page.evaluate(LENA => { window.ST["weeks/" + window.WK + "/ranks/" + LENA].bSt = { id: "J3", st: "weg" }; }, LENA);
  await clear(page);
  const p2 = await page.evaluate(() => T.S.points);
  await page.evaluate(() => T.jointNetCheck(true));
  await expect(page.locator("#modalRoot")).toContainText("Der Fang ist über Bord");
  expect(await page.evaluate(() => T.S.points)).toBe(p2);
});

test("Gemeinsam rausfahren aus dem Profil einer Freundin", async ({ page }) => {
  await newGame(page, "Mia");
  await page.evaluate(ME => { T.S.online = { on: true, pub: false, pid: ME }; T.S.allFeatures = true; }, ME);
  await clear(page); await page.evaluate(() => T.render());
  await page.click("#tabs [data-tab=freunde]");
  await page.click(`#frStories [data-story="${LENA}"]`);
  await page.click("#fsBoat");
  await page.click('[data-jdur="25"]');
  expect(await page.evaluate(() => T.S.boat.joint.name)).toBe("Lena");
  await expect.poll(() => page.evaluate(ME => JSON.stringify((window.ST["weeks/" + window.WK + "/ranks/" + ME] || {}).bInv), ME)).toContain(LENA);
});

test("Stimmung beim Eintragen, nach ein paar Wochen zeigt Mr. Bay den Unterschied", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { T.S.testmode = true; T.render(); });
  await page.click('[data-mood="3"]');
  await expect(page.locator('[data-mood="3"]')).toHaveAttribute("aria-pressed", "true");
  await page.fill("#inH", "1"); await page.fill("#inM", "0");
  await page.click("#closeBtn");
  expect(await page.evaluate(() => Object.values(T.S.moods || {}))).toEqual([3]);
  await dismiss(page);
  const r = await page.evaluate(() => {
    const S = T.S; S.moods = {}; S.pending = []; S.moodSeen = null;
    S.days = Array.from({ length: 10 }, (_, i) => ({ day: T.addDays(T.today(), -10 + i), min: i < 6 ? S.budget - 30 : S.budget + 60 }));
    S.days.forEach((d, i) => { S.moods[d.day] = i < 6 ? (i < 5 ? 3 : 2) : (i < 7 ? 3 : 1); });
    T.moodCheck(); return S.pending.find(e => e.type === "moodInsight");
  });
  expect(r.g).toEqual([5, 6]); expect(r.b).toEqual([1, 4]);
});
