const { agent } = require("./helpers/request");
const { pool } = require("../server");
const { seedFullStack } = require("./helpers/seed");

describe("dashboard stats endpoint", () => {
  it("returns dashboard aggregates and arrays", async () => {
    const expSoon = new Date();
    expSoon.setDate(expSoon.getDate() + 5);
    const expFar = new Date();
    expFar.setDate(expFar.getDate() + 60);

    const seeded = await seedFullStack({
      categoryName: "Food",
      zoneName: "A1",
      ean: "EAN-DASH-1",
      productName: "Milk",
      qty: 2,
      threshold: 10,
      reorder_qty: 25,
      expiration_date: expSoon.toISOString().slice(0, 10),
    });

    await seedFullStack({
      categoryName: "Tools",
      zoneName: "B2",
      ean: "EAN-DASH-2",
      productName: "Hammer",
      qty: 50,
      threshold: 5,
      reorder_qty: 5,
      expiration_date: expFar.toISOString().slice(0, 10),
    });

    await pool.query(
      "INSERT INTO activity_logs (user_name, operation, details) VALUES ($1, $2, $3)",
      ["tester", "POST", JSON.stringify({ context: "SEED_EVENT" })],
    );

    const res = await agent().get("/api/dashboard/stats");
    expect(res.status).toBe(200);
    expect(res.body.counts).toBeTruthy();
    expect(Number(res.body.counts.total_products)).toBe(2);
    expect(Number(res.body.counts.total_zones)).toBe(2);
    expect(Array.isArray(res.body.low_stock_alerts)).toBe(true);
    expect(Array.isArray(res.body.recent_logs)).toBe(true);
    expect(Array.isArray(res.body.expiry_alerts)).toBe(true);

    const lowStockNames = res.body.low_stock_alerts.map((x) => x.name);
    expect(lowStockNames).toContain("Milk");

    const expiryIds = res.body.expiry_alerts.map((x) => x.id);
    expect(expiryIds).toContain(seeded.item.id);
  });
});
