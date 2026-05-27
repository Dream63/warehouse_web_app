const { agent } = require("./helpers/request");
const { createItem, createWriteOff, createIdentity, createCategory, createZone } = require("./helpers/seed");
const { pool } = require("../server");

describe("writeoffs routes", () => {
  it("processes writeoff and reduces stock", async () => {
    const item = await createItem({ qty: 10 });
    const res = await agent().post("/api/writeoffs/").send({
      item_id: item.id,
      identity_id: item.identity_id,
      qty_removed: 4,
      reason: "expired",
    });
    expect(res.status).toBe(200);
    expect(res.body.remaining).toBe(6);

    const db = await pool.query("SELECT qty FROM items WHERE id = $1", [item.id]);
    expect(db.rows[0].qty).toBe(6);
  });

  it("deletes item when writeoff reaches zero", async () => {
    const item = await createItem({ qty: 2 });
    const res = await agent().post("/api/writeoffs/").send({
      item_id: item.id,
      identity_id: item.identity_id,
      qty_removed: 2,
      reason: "gone",
    });
    expect(res.status).toBe(200);
    expect(res.body.remaining).toBe(0);

    const db = await pool.query("SELECT * FROM items WHERE id = $1", [item.id]);
    expect(db.rowCount).toBe(0);
  });

  it("rolls back on missing item / insufficient stock", async () => {
    const noItem = await agent().post("/api/writeoffs/").send({
      item_id: 999999,
      identity_id: 1,
      qty_removed: 1,
      reason: "x",
    });
    expect(noItem.status).toBe(500);

    const item = await createItem({ qty: 1 });
    const low = await agent().post("/api/writeoffs/").send({
      item_id: item.id,
      identity_id: item.identity_id,
      qty_removed: 5,
      reason: "x",
    });
    expect(low.status).toBe(500);
  });

  it("updates, deletes and lists writeoffs", async () => {
    const cat = await createCategory({ name: "WO-CAT" });
    const zone = await createZone({ name: "WO-ZONE" });
    const identity = await createIdentity({ category_id: cat.id, ean_code: "WO-EAN" });
    const rec = await createWriteOff({
      item_id: null,
      identity_id: identity.id,
      qty_removed: 3,
      reason: "old",
      zone_id: zone.id,
    });

    const upd = await agent().put(`/api/writeoffs/id/${rec.id}`).send({ reason: "updated" });
    expect(upd.status).toBe(500);

    const noFields = await agent().put(`/api/writeoffs/id/${rec.id}`).send({ nope: true });
    expect(noFields.status).toBe(400);

    const notFound = await agent().put("/api/writeoffs/id/999999").send({ reason: "x" });
    expect(notFound.status).toBe(500);

    const list = await agent().get(
      "/api/inventory/writeoffs/?nameFilter=&eanFilter=WO-EAN&zoneFilter=WO-ZONE&categoryFilter=WO-CAT&limit=10&page=1&sortBy=id&sortDir=DESC",
    );
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body.items)).toBe(true);

    const del = await agent().delete(`/api/writeoffs/id/${rec.id}`);
    expect(del.status).toBe(200);
    const delMissing = await agent().delete("/api/writeoffs/id/999999");
    expect(delMissing.status).toBe(404);
  });
});
