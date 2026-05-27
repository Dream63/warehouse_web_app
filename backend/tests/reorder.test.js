const { agent } = require("./helpers/request");
const { createCategory, createIdentity, createItem, createZone } = require("./helpers/seed");

describe("reorder endpoint", () => {
  it("returns only identities below threshold and computes deficit coef", async () => {
    const cat = await createCategory({ name: "R-CAT" });
    const zone = await createZone({ name: "R-ZONE" });

    const low = await createIdentity({
      category_id: cat.id,
      ean_code: "R-EAN-LOW",
      name: "Low-One",
      threshold: 10,
      reorder_qty: 20,
    });
    const ok = await createIdentity({
      category_id: cat.id,
      ean_code: "R-EAN-OK",
      name: "Ok-One",
      threshold: 5,
      reorder_qty: 5,
    });

    await createItem({ identity_id: low.id, zone_id: zone.id, qty: 2 });
    await createItem({ identity_id: ok.id, zone_id: zone.id, qty: 9 });

    const res = await agent().get(
      "/api/inventory/reorder-list/?nameFilter=One&eanFilter=R-EAN&categoryFilter=R-CAT&limit=10&page=1&sortBy=deficit_coef&sortDir=ASC",
    );
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    const eans = res.body.items.map((x) => x.ean_code);
    expect(eans).toContain("R-EAN-LOW");
    expect(eans).not.toContain("R-EAN-OK");
    expect(Number(res.body.items[0].deficit_coef)).toBeGreaterThanOrEqual(0);
  });
});
