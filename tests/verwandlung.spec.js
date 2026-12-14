// Erst Smombie, dann Gefühle: Ankommen in drei guten Tagen, danach Gesichter nach Inselglück, Editor in voller Farbe
const { test, expect, newGame, dismiss } = require("./helpers");

test("Neue kommen als Smombie an, sind nach drei guten Tagen angekommen, schlechte Tage halten nur auf", async ({ page }) => {
  await newGame(page);
  const r = await page.evaluate(() => {
    const S = T.S, M = S.residents.filter(x => x.kind === "mensch");
    const a = M[0], b = M[1];
    a.phone = true; a.lv = 0; a.home = false; b.phone = false; b.lv = 4; b.home = true;
    const good = () => T.closeDay(Math.round(S.budget * .5), [], 0), bad = () => T.closeDay(S.budget * 3, [], 0);
    const steps = [T.lvOf(a)];
    good(); steps.push(T.lvOf(a));
    bad(); bad(); steps.push(T.lvOf(a));
    good(); steps.push(T.lvOf(a));
    good(); steps.push(T.lvOf(a));
    bad(); bad(); bad(); steps.push(T.lvOf(a));
    const neu = S.residents.length; S.glueck = 90; T.arrival(); const n = S.residents.slice(neu).find(x => x.kind === "mensch");
    return { steps, phone: a.phone, home: a.home, b: T.lvOf(b), bPhone: b.phone, neu: n ? [n.phone, T.lvOf(n)] : null };
  });
  expect(r.steps).toEqual([0, 1, 1, 2, 4, 4]);
  expect([r.phone, r.home, r.b, r.bPhone]).toEqual([false, true, 4, false]);
  if (r.neu) expect(r.neu).toEqual([true, 0]);
});

test("Ankommen sieht man auf der Insel, der Editor zeigt die volle Farbe", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => {
    const M = T.S.residents.filter(x => x.kind === "mensch");
    M[0].phone = false; M[0].lv = 1; M[0].home = false; M[1].phone = false; M[1].lv = 2; M[1].home = false; T.render();
  });
  await expect(page.locator('#app [filter="url(#lv1)"]').first()).toBeAttached();
  await expect(page.locator('#app [filter="url(#lv2)"]').first()).toBeAttached();
  await page.evaluate(() => T.nameSheet({ type: "edit", id: T.S.residents.find(x => x.kind === "mensch").id }));
  await expect(page.locator("#modalRoot .lv-hint")).toContainText("Schatten");
  await expect(page.locator("#modalRoot .lv-hint")).toContainText("Noch 2 gute Tage");
  await expect(page.locator('#lookPrev > svg [filter^="url(#lv"]')).toHaveCount(0);
  await expect(page.locator("#lookPrev .look-shadow")).toContainText("beim Ankommen");
});

test("Umkleide: Looks, Leuchtaugen, Muster, Bart und Frisur wählen", async ({ page }) => {
  await newGame(page);
  const id = await page.evaluate(() => { document.getElementById("modalRoot").innerHTML = ""; const r = T.S.residents.find(x => x.kind === "mensch" && x.job); T.nameSheet({ type: "rename", id: r.id }); return r.id; });
  await expect(page.locator("#modalRoot [data-lookset]")).toHaveCount(16);
  await page.click('#modalRoot [data-lookset="4"]');                       // Hipster: Vollbart, Männerdutt
  await expect(page.locator("#lookPrev .look-shadow")).toBeVisible();
  await page.click('#modalRoot [data-pane="augen"]');
  await expect(page.locator('#modalRoot [data-look="eye"]')).toHaveCount(5);
  await page.click('#modalRoot [data-look="eye"][data-v="3"]');
  await expect(page.locator('#lookPrev .look-shadow [fill="#FF8FB1"]').first()).toBeAttached();
  await page.click('#modalRoot [data-pane="muster"]');
  await page.click('#modalRoot [data-look="pat"][data-v="1"]');
  await page.click('#modalRoot [data-pane="shirt"]');
  await page.click('#modalRoot [data-look="shirt"][data-v="2"]');
  await page.click('#modalRoot [data-pane="haare"]');
  await page.click('#modalRoot [data-look="style"][data-v="13"]');
  await page.click("#nameOk");
  const look = await page.evaluate(id => T.S.residents.find(x => x.id === id).look, id);
  expect([look.eye, look.pat, look.shirt, look.beard, look.style]).toEqual([3, 1, 2, 4, 13]);
});

test("Angekommene bleiben in Farbe und zeigen Gefühle nach Inselglück", async ({ page }) => {
  await newGame(page);
  const r = await page.evaluate(() => {
    const M = T.S.residents.filter(x => x.kind === "mensch"); M.forEach(m => { m.phone = false; m.lv = 4; m.home = true; });
    const out = [10, 30, 50, 70, 90].map(g => { T.S.glueck = g; return [T.lvOf(M[0]), T.moodOf(M[0])] });
    T.S.glueck = 10; T.render(); const rain = document.querySelectorAll("#scene .mood-rain").length;
    T.S.glueck = 70; T.render(); const dry = document.querySelectorAll("#scene .mood-rain").length;
    return { out, rain, dry };
  });
  expect(r.out).toEqual([[4, 0], [4, 1], [4, 2], [4, 3], [4, 4]]);
  expect(r.rain).toBeGreaterThan(0);
  expect(r.dry).toBe(0);
});

test("Umkleide: der kleine Spiegel zeigt das Gesicht von heute", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { const M = T.S.residents.filter(x => x.kind === "mensch"); M.forEach(m => { m.phone = false; m.lv = 4; m.home = true; }); T.S.glueck = 30;
    document.getElementById("modalRoot").innerHTML = ""; T.nameSheet({ type: "rename", id: M[0].id }); });
  await expect(page.locator("#lookPrev .look-shadow")).toContainText("traurig");
  await page.click('#modalRoot [data-pane="augen"]');
  await expect(page.locator("#lookPrev .look-shadow")).toContainText("beim Ankommen");
});

test("Arme hoch nur bei 100 % Glück", async ({ page }) => {
  await newGame(page);
  const n = await page.evaluate(() => {
    const M = T.S.residents.filter(x => x.kind === "mensch"); M.forEach(m => { m.phone = false; m.lv = 4; });
    T.S.glueck = 95; T.render(); const a = document.querySelectorAll('#scene path[d^="M-5.6 -10l-4.4-6"]').length;
    T.S.glueck = 100; T.render(); const b = document.querySelectorAll('#scene path[d^="M-5.6 -10l-4.4-6"]').length;
    return [a, b];
  });
  expect(n[0]).toBe(0);
  expect(n[1]).toBeGreaterThan(0);
});

test("Testleiste: simulierte Tage zeigen, was passiert", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { T.S.testmode = true; T.render(); });
  await expect(page.locator("#devBar")).toBeVisible();
  await page.click('#devBar [data-dev="good"]');
  await expect(page.locator("#devBar .dev-res")).toContainText("Glück");
  await dismiss(page);
  await page.click('#devBar [data-dev="off"]');
  await expect(page.locator("#devBar")).toHaveCount(0);
});
