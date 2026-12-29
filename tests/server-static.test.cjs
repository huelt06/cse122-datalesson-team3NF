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

test("HEAD kiểm tra trang đích sau đăng nhập, chỉ trả tiêu đề cho tài nguyên công khai", async (t) => {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const origin = "http://127.0.0.1:" + server.address().port;
  const pages = [
    "/pages/admin/admin-dashboard.html",
    "/pages/student/student-dashboard.html?from=login",
    "/",
    "/db.json",
  ];
  for (const route of pages) {
    const head = await fetch(origin + route, { method: "HEAD" });
    assert.equal(head.status, 200, route);
    assert.equal((await head.arrayBuffer()).byteLength, 0);
    const get = await fetch(origin + route);
    assert.equal(get.status, 200);
    for (const name of ["content-type", "cache-control", "content-length"]) {
      assert.equal(head.headers.get(name), get.headers.get(name), name);
    }
    assert.equal(Number(head.headers.get("content-length")), (await get.arrayBuffer()).byteLength);
  }

  for (const route of ["/pages/admin/missing.html", "/.env", "/server.cjs", "/api/db-bot"]) {
    const head = await fetch(origin + route, { method: "HEAD" });
    assert.equal(head.status, 404, route);
    assert.equal((await head.arrayBuffer()).byteLength, 0);
  }
});
