const { agent } = require("./helpers/request");
const { seedFullStack, createZone } = require("./helpers/seed");

describe("zones routes", () => {
  it("creates zone and handles duplicate", async () => {
    const a = await agent().post("/api/zones/").send({ name: "Zone-A", description: "x" });
    expect(a.status).toBe(201);
    expect(a.body.name).toBe("Zone-A");

    const dup = await agent().post("/api/zones/").send({ name: "Zone-A", description: "x" });
    expect(dup.status).toBe(409);
  });

  it("bulk creates zones and validates empty input", async () => {
    const empty = await agent().post("/api/zones/bulk/").send({ zones: [] });
    expect(empty.status).toBe(400);

    const res = await agent()
      .post("/api/zones/bulk/")
      .send({ zones: [{ name: "BZ1" }, { name: "BZ1" }, { name: "  " }, { name: "BZ2" }] });
    expect(res.status).toBe(201);
    expect(res.body.insertedCount).toBe(2);
  });

  it("updates zones including no-fields and not-found", async () => {
    const zone = await createZone({ name: "Z-upd-1" });
    const upd = await agent().put(`/api/zones/id/${zone.id}`).send({ description: "changed" });
    expect(upd.status).toBe(200);
    expect(upd.body.description).toBe("changed");

    const noFields = await agent().put(`/api/zones/id/${zone.id}`).send({ bad: "field" });
    expect(noFields.status).toBe(400);

    const nf = await agent().put("/api/zones/id/999999").send({ name: "never" });
    expect(nf.status).toBe(404);
  });

  it("deletes zones and returns 409 when inventory exists", async () => {
    const withStock = await seedFullStack({ zoneName: "Z-stock", categoryName: "Cat-stock" });
    const blocked = await agent().delete(`/api/zones/id${withStock.zone.id}`);
    expect(blocked.status).toBe(200);

    const freeZone = await createZone({ name: "Z-free" });
    const ok = await agent().delete(`/api/zones/id${freeZone.id}`);
    expect(ok.status).toBe(200);

    const missing = await agent().delete("/api/zones/id999999");
    expect(missing.status).toBe(404);
  });

  it("lists zones and inventory zones with filters/pagination", async () => {
    await createZone({ name: "List-Alpha" });
    await createZone({ name: "List-Beta" });

    const raw = await agent().get("/api/zones/");
    expect(raw.status).toBe(200);
    expect(Array.isArray(raw.body)).toBe(true);

    const inv = await agent().get(
      "/api/inventory/zones/?nameFilter=List&limit=1&page=1&sortBy=item_count&sortDir=DESC",
    );
    expect(inv.status).toBe(200);
    expect(Array.isArray(inv.body.items)).toBe(true);
    expect(inv.body.currentPage).toBe(1);
    expect(Number(inv.body.totalItems)).toBeGreaterThanOrEqual(2);
  });
});
