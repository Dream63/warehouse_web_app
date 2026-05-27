const { agent } = require("./helpers/request");
const { createItem, createIdentity, createCategory, createZone } = require("./helpers/seed");
const { pool } = require("../server");

describe("dispatch routes", () => {
  it("dispatches items and removes depleted rows", async () => {
    const one = await createItem({ qty: 5 });
    const two = await createItem({ qty: 3 });

    const res = await agent()
      .post("/api/dispatch/")
      .send({ items: [{ id: one.id, qty: 2 }, { id: two.id, qty: 3 }] });
    expect(res.status).toBe(200);
    expect(res.body.dispatchedCount).toBe(2);

    const q1 = await pool.query("SELECT qty FROM items WHERE id = $1", [one.id]);
    expect(q1.rows[0].qty).toBe(3);
    const q2 = await pool.query("SELECT qty FROM items WHERE id = $1", [two.id]);
    expect(q2.rowCount).toBe(0);
  });

  it("rejects empty dispatch and rollbacks invalid qty", async () => {
    const empty = await agent().post("/api/dispatch/").send({ items: [] });
    expect(empty.status).toBe(400);

    const item = await createItem({ qty: 5 });
    const bad = await agent().post("/api/dispatch/").send({ items: [{ id: item.id, qty: -1 }] });
    expect(bad.status).toBe(500);

    const check = await pool.query("SELECT qty FROM items WHERE id = $1", [item.id]);
    expect(check.rows[0].qty).toBe(5);
  });

  it("finds dispatch plan with fifo allocation and shortages", async () => {
    const cat = await createCategory({ name: "D-CAT" });
    const identity = await createIdentity({
      category_id: cat.id,
      ean_code: "D-EAN-1",
      name: "D-PROD-1",
    });
    const z1 = await createZone({ name: "D-Z1" });
    const z2 = await createZone({ name: "D-Z2" });
    await createItem({ identity_id: identity.id, zone_id: z1.id, qty: 2 });
    await createItem({ identity_id: identity.id, zone_id: z2.id, qty: 2 });

    const ok = await agent().post("/api/dispatch/find/").send({
      requestedItems: [{ identity_id: identity.id, ean_code: "D-EAN-1", name: "D-PROD-1", qty: 3 }],
    });
    expect(ok.status).toBe(200);
    expect(ok.body.shortages.length).toBe(0);
    const totalTaken = ok.body.foundItems.reduce((sum, x) => sum + x.qty, 0);
    expect(totalTaken).toBe(3);

    const shortage = await agent().post("/api/dispatch/find/").send({
      requestedItems: [{ identity_id: identity.id, ean_code: "D-EAN-1", name: "D-PROD-1", qty: 10 }],
    });
    expect(shortage.status).toBe(200);
    expect(shortage.body.shortages.length).toBe(1);
    expect(shortage.body.shortages[0].missing_qty).toBeGreaterThan(0);
  });
});
