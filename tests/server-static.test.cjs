const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const { createServer } = require("../server.cjs");

test("Admin đọc đúng db.json qua HTTP mà không mở quyền ghi", async (t) => {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const origin = "http://127.0.0.1:" + server.address().port;
  const url = new URL("../../db.json", origin + "/pages/admin/admin-dashboard.html");
  const response = await fetch(url, { cache: "no-store" });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /^application\/json\b/i);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const expected = await readFile(path.join(__dirname, "..", "db.json"), "utf8");
  assert.deepEqual(await response.json(), JSON.parse(expected));

  assert.equal((await fetch(url, { method: "POST" })).status, 404);
  assert.equal((await fetch(origin + "/.env")).status, 404);
});
