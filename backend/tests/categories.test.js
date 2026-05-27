const { agent } = require("./helpers/request");
const { createCategory, createIdentity } = require("./helpers/seed");

describe("categories routes", () => {
  it("creates categories and handles duplicates", async () => {
    const first = await agent()
      .post("/api/categories/")
      .send({ name: "Cat-A", description: "desc" });
    expect(first.status).toBe(200);
    expect(first.body.name).toBe("Cat-A");

    const dup = await agent()
      .post("/api/categories/")
      .send({ name: "Cat-A", description: "desc" });
    expect(dup.status).toBe(200);
    expect(dup.body.message).toContain("already exists");
  });

  it("bulk creates categories and validates empty input", async () => {
    const empty = await agent().post("/api/categories/bulk/").send({ categories: [] });
    expect(empty.status).toBe(400);

    const res = await agent()
      .post("/api/categories/bulk/")
      .send({ categories: [{ name: "BC1" }, { name: "BC1" }, { name: "  " }, { name: "BC2" }] });
    expect(res.status).toBe(201);
    expect(res.body.insertedCount).toBe(2);
  });

  it("updates categories including no-fields and not-found", async () => {
    const cat = await createCategory({ name: "Cat-upd-1" });
    const upd = await agent()
      .put(`/api/categories/id/${cat.id}`)
      .send({ description: "changed-desc" });
    expect(upd.status).toBe(200);

    const noFields = await agent().put(`/api/categories/id/${cat.id}`).send({ bad: "field" });
    expect(noFields.status).toBe(400);

    const nf = await agent().put("/api/categories/id/999999").send({ name: "never" });
    expect(nf.status).toBe(404);
  });

  it("deletes categories and returns 500 when linked identities exist", async () => {
    const withIdentity = await createCategory({ name: "Cat-locked" });
    await createIdentity({ category_id: withIdentity.id, name: "Identity-Lock" });
    const blocked = await agent().delete(`/api/categories/id${withIdentity.id}`);
    expect(blocked.status).toBe(500);

    const freeCat = await createCategory({ name: "Cat-free" });
    const ok = await agent().delete(`/api/categories/id${freeCat.id}`);
    expect(ok.status).toBe(200);

    const missing = await agent().delete("/api/categories/id999999");
    expect(missing.status).toBe(404);
  });

  it("lists categories names and inventory view", async () => {
    await createCategory({ name: "List-Cat-1" });
    await createCategory({ name: "List-Cat-2" });

    const basic = await agent().get("/api/categories/");
    expect(basic.status).toBe(200);
    expect(Array.isArray(basic.body)).toBe(true);

    const names = await agent().get("/api/categories/names/");
    expect(names.status).toBe(200);
    expect(Array.isArray(names.body)).toBe(true);
    expect(names.body).toContain("List-Cat-1");

    const inv = await agent().get(
      "/api/inventory/categories/?nameFilter=List-Cat&limit=1&page=1&sortBy=name&sortDir=ASC",
    );
    expect(inv.status).toBe(200);
    expect(Array.isArray(inv.body.items)).toBe(true);
    expect(Number(inv.body.totalItems)).toBeGreaterThanOrEqual(2);
  });
});
