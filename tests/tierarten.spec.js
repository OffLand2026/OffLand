// Nur die Figuren ziehen ein, Tiere gibt es nur noch als Haustiere der Figuren
const { test, expect, newGame } = require("./helpers");

test("Ankünfte: nur Figuren und Haustiere, die zu einer Figur gehören", async ({ page }) => {
  await newGame(page);
  const r = await page.evaluate(() => {
    const S = T.S, out = [];
    for (let i = 0; i < 40; i++) { S.pending = []; const n = S.residents.length; T.arrival(); out.push(...S.residents.slice(n)); }
    return { kinds: out.map(x => x.kind === "mensch" ? "m" : x.art), owners: out.filter(x => x.kind === "tier").every(x => S.residents.some(a => a.id === x.owner && a.kind === "mensch")),
      chars: out.filter(x => x.kind === "mensch").every(x => !!x.ch), guests: (S.guests || []).length };
  });
  expect(r.kinds.every(k => k === "m" || ["Hund", "Katze", "Meerschweinchen", "Hase"].includes(k))).toBe(true);
  expect(r.owners).toBe(true);
  expect(r.chars).toBe(true);
  expect(r.guests).toBe(0);
});

test("Volle Insel: kein Besuch mehr, höchstens ein Haustier zieht bei einer Figur ein", async ({ page }) => {
  await newGame(page);
  const r = await page.evaluate(() => {
    const S = T.S;
    for (let i = 0; i < 20; i++) S.residents.push({ id: "f" + i, name: "F" + i, kind: "mensch", art: "Mensch", status: "da", ret: 0, born: 0, job: "fischer", trait: "ruhig" });
    S.pending = []; const n = S.residents.length; T.arrival();
    return { neu: S.residents.slice(n).map(x => x.kind + ":" + x.art), ev: S.pending.map(e => e.type) };
  });
  expect(r.ev).not.toContain("guest");
  expect(r.neu.every(x => /^tier:(Hund|Katze|Meerschweinchen|Hase)$/.test(x))).toBe(true);
});

test("Alte Spielstände: Nutz- und Meerestiere sind weg, Haustiere bleiben bei ihren Figuren", async ({ page }) => {
  await newGame(page);
  const r = await page.evaluate(() => {
    const st = JSON.parse(JSON.stringify(T.S)); delete st.petsOnly;
        st.residents.push({ id: "z1", name: "Zora", kind: "tier", art: "Ziege", pair: "z2", status: "da", born: 0 },
      { id: "z2", name: "Zeus", kind: "tier", art: "Ziege", pair: "z1", status: "da", born: 0 },
      { id: "d1", name: "Flippa", kind: "tier", art: "Delfin", status: "da", born: 0 },
      { id: "k1", name: "Mieze", kind: "tier", art: "Katze", status: "da", born: 0 });
    st.guests = [{ id: "g", art: "Esel", until: 99 }];
    const s2 = T.migrate(st);
    return { arts: s2.residents.filter(x => x.kind === "tier").map(x => x.art), owner: s2.residents.filter(x => x.kind === "mensch").map(x => x.id).includes(s2.residents.find(x => x.id === "k1").owner), guests: s2.guests.length };
  });
  expect(r.arts).toEqual(["Katze"]);
  expect(r.owner).toBe(true);
  expect(r.guests).toBe(0);
});

test("Sammlung zeigt die entdeckten Figuren", async ({ page }) => {
  await newGame(page);
  const n = await page.evaluate(() => { T.S.allFeatures = true; T.render(); return new Set(T.S.residents.filter(r => r.kind === "mensch").map(r => r.ch)).size; });
  await page.click("[data-tab=bewohner]");
  const card = page.locator("text=Bewohner entdeckt").locator("..");
  await expect(card).toContainText(n + " / " + (await page.evaluate(() => window.OFFLAND_BEW.ALL.length)));
});

test("Fanpost wiederholt sich nicht ständig", async ({ page }) => {
  await newGame(page);
  const texts = [];
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => { T.S.pending = [{ type: "fanpost" }]; T.showPending(); });
    texts.push(await page.evaluate(() => T.S.postcards[T.S.postcards.length - 1].text));
    await page.click("#modalRoot [data-ok]");
  }
  expect(new Set(texts).size).toBe(8);
  expect(texts.filter(t => t.includes("warm ums Herz")).length).toBeLessThanOrEqual(1);
});

