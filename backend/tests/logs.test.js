const { agent } = require("./helpers/request");

describe("logs endpoint", () => {
  it("returns logs sorted by newest with pagination", async () => {
    await agent().post("/api/zones/").send({ name: "Z-logs-1", description: "" });
    await agent().post("/api/categories/").send({ name: "C-logs-1", description: "" });
    await agent().post("/api/zones/").send({ name: "Z-logs-2", description: "" });

    const page1 = await agent().get("/api/inventory/logs/?limit=2&page=1");
    expect(page1.status).toBe(200);
    expect(Array.isArray(page1.body.items)).toBe(true);
    expect(page1.body.items.length).toBe(2);
    expect(Number(page1.body.totalPages)).toBeGreaterThanOrEqual(2);

    const page2 = await agent().get("/api/inventory/logs/?limit=2&page=2");
    expect(page2.status).toBe(200);
    expect(Array.isArray(page2.body.items)).toBe(true);
    expect(page2.body.items.length).toBeGreaterThanOrEqual(1);

    const firstDate = new Date(page1.body.items[0].created_at).getTime();
    const secondDate = new Date(page1.body.items[1].created_at).getTime();
    expect(firstDate).toBeGreaterThanOrEqual(secondDate);
  });
});
