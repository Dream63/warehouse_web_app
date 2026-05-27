const { agent } = require("./helpers/request");
const { createItem, createIdentity, createZone, createCategory } = require("./helpers/seed");

describe("items routes", () => {
  it("creates item and bulk imports with skip behavior", async () => {
    const cat = await createCategory({ name: "ITEM-CAT" });
    const identity = await createIdentity({ category_id: cat.id, ean_code: "ITEM-EAN-1" });
    const zone = await createZone({ name: "ITEM-ZONE-1" });

    const one = await agent().post("/api/items/").send({
      identity_id: identity.id,
      qty: 5,
      zone_id: zone.id,
      expiration_date: "2030-01-01",
    });
    expect(one.status).toBe(200);

    const bulk = await agent()
      .post("/api/items/bulk/")
      .send({
        items: [
          { identity_id: identity.id, qty: 2, zone_id: zone.id },
          { identity_id: identity.id, qty: -1, zone_id: zone.id },
          { identity_id: null, qty: 1, zone_id: zone.id },
        ],
      });
    expect(bulk.status).toBe(201);
    expect(bulk.body.insertedCount).toBe(1);
  });

  it("item bulk returns 400 when no list provided", async () => {
    const bad = await agent().post("/api/items/bulk/").send({ items: [] });
    expect(bad.status).toBe(400);
  });

  it("updates items across edit/move/adjust cases and delete", async () => {
    const item = await createItem({ qty: 10, expiration_date: "2030-01-01" });
    const zone2 = await createZone({ name: "MOVE-ZONE-2" });

    const move = await agent().put(`/api/items/id/${item.id}`).send({ zone_id: zone2.id });
    expect(move.status).toBe(200);
    expect(move.body.zone_id).toBe(zone2.id);

    const adjust = await agent().put(`/api/items/id/${item.id}`).send({ qty: 44 });
    expect(adjust.status).toBe(200);
    expect(adjust.body.qty).toBe(44);

    const edit = await agent()
      .put(`/api/items/id/${item.id}`)
      .send({ qty: 45, expiration_date: "" });
    expect(edit.status).toBe(200);
    expect(edit.body.expiration_date).toBeNull();

    const noFields = await agent().put(`/api/items/id/${item.id}`).send({ wrong: 1 });
    expect(noFields.status).toBe(400);

    const missing = await agent().put("/api/items/id/999999").send({ qty: 1 });
    expect(missing.status).toBe(404);

    const del = await agent().delete(`/api/items/id/${item.id}`);
    expect(del.status).toBe(200);
    const delMissing = await agent().delete("/api/items/id/999999");
    expect(delMissing.status).toBe(404);
  });

  it("lists inventory items with filters and sort", async () => {
    const cat = await createCategory({ name: "ITEM-LIST-CAT" });
    const identity = await createIdentity({
      category_id: cat.id,
      ean_code: "ITEM-LIST-EAN",
      name: "Item-List-Name",
    });
    const zone = await createZone({ name: "ITEM-LIST-ZONE" });
    await createItem({ identity_id: identity.id, zone_id: zone.id, qty: 3 });

    const res = await agent().get(
      "/api/inventory/items/?nameFilter=Item-List&eanFilter=ITEM-LIST&categoryFilter=ITEM-LIST-CAT&zoneFilter=ITEM-LIST-ZONE&sortBy=qty&sortDir=ASC&limit=10&page=1",
    );
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items.length).toBeGreaterThanOrEqual(1);
    expect(res.body.items[0].name).toBe("Item-List-Name");
  });
});
