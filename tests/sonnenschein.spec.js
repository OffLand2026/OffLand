// Sonnenschein wirkt sofort für den Tag, der als Nächstes eingetragen wird
const { test, expect, newGame } = require("./helpers");

test("Sonnenschein kaufen: wirkt heute, halbiert den Glücksverlust und ist danach weg", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { const S = T.S; S.allFeatures = true; S.points = 500; S.sun = 0; S.testmode = true; T.render(); });
  await page.click("[data-tab=projekt]");
  await page.click('[data-bau="laden"]');
  await page.click('[data-buy="sonne"]');
  await expect(page.locator(".shop-item", { hasText: "Sonnenschein" })).toContainText(/aktiv/);
  const r = await page.evaluate(() => { const S = T.S, g0 = S.glueck, on = S.sunDay; T.closeDay(S.budget + 60, [], {}); S.pending = [];
    const g1 = S.glueck; T.closeDay(S.budget + 60, [], {}); S.pending = [];
    return { on: !!on, l1: g0 - g1, l2: g1 - S.glueck, sunny: S.days[S.days.length - 2].sunny, after: S.sunDay }; });
  expect(r.on).toBe(true);
  expect(r.sunny).toBe(true);
  expect(r.l1).toBeLessThan(r.l2);   // erster Tag nur halb so teuer
  expect(r.after).toBeFalsy();
});

test("Geschenkter Sonnenschein im Vorrat lässt sich einsetzen", async ({ page }) => {
  await newGame(page);
  await page.evaluate(() => { const S = T.S; S.allFeatures = true; S.sun = 2; S.sunDay = null; T.render(); });
  await page.click("[data-tab=projekt]");
  await page.click('[data-bau="laden"]');
  await page.click("[data-sunuse]");
  expect(await page.evaluate(() => [T.S.sun, !!T.S.sunDay])).toEqual([1, true]);
  await expect(page.locator("[data-sunuse]")).toHaveCount(0);
});
