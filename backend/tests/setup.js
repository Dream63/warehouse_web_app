const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.join(__dirname, "..", ".env.test"),
  override: true,
});

const { pool, dropDb, initDb } = require("../server");

beforeAll(async () => {
  await dropDb();
  await initDb();
});

beforeEach(async () => {
  await pool.query(
    `TRUNCATE TABLE write_offs, items, identities, categories, zones, activity_logs RESTART IDENTITY CASCADE;`,
  );
});

afterAll(async () => {
  await pool.end();
});
