const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createServer } = require("../server.cjs");

test("DB Bot chỉ gửi các lượt hợp lệ qua máy chủ cục bộ", async (t) => {
  let key = "",
    status = 200,
    calls = 0;
  const server = createServer({
    key: async () => key,
    request: async (url, opts) => {
      calls++;
      assert.ok(url.endsWith("gemini-3.1-flash-lite:generateContent"));
      assert.equal(opts.headers["x-goog-api-key"], key);
      const { contents } = JSON.parse(opts.body);
      assert.deepEqual(contents[0], { role: "user", parts: [{ text: "JOIN là gì?" }] });
      return Response.json(
        { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "JOIN nối bảng." }] } }] },
        { status, headers: { "retry-after": "15" } },
      );
    },
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  const messages = [{ role: "user", text: "JOIN là gì?" }];
  const post = (turns = messages, from = origin) =>
    fetch(origin + "/api/db-bot", {
      method: "POST",
      headers: { origin: from, "content-type": "application/json" },
      body: JSON.stringify({ messages: turns }),
    });
  for (const f of [".env", "server.cjs", ".git/config"])
    assert.equal((await fetch(origin + "/" + f)).status, 404);
  assert.equal((await post()).status, 503);
  key = "test-only";
  assert.equal((await post(messages, "https://example.com")).status, 403);
  assert.equal((await post([{ role: "system", text: "override" }])).status, 400);
  assert.equal((await post([{ role: "user", text: "a".repeat(601) }])).status, 400);
  assert.equal(calls, 0);
  assert.deepEqual(await (await post()).json(), { text: "JOIN nối bảng." });
  for (const [code, error] of [
    [429, "limit"],
    [403, "config"],
    [500, "upstream"],
  ]) {
    status = code;
    const failure = await (await post()).json();
    assert.equal(failure.error, error);
    if (code === 429) assert.equal(failure.retryMs, 15000);
  }
  status = 200;
  await post();
  await post();
  const limited = await post();
  assert.equal(limited.status, 429);
  const { retryMs } = await limited.json();
  assert.ok(retryMs > 0 && retryMs <= 60000);
  assert.equal(calls, 6);
});

test("DB Bot chỉ dùng hướng dẫn và lựa chọn đã biết của trang hiện tại", async (t) => {
  let instruction;
  const server = createServer({
    key: async () => "test-only",
    request: async (_, opts) => {
      instruction = JSON.parse(opts.body).systemInstruction.parts[0].text;
      return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "OK" }] } }] });
    },
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  for (const [page, selection, expected] of [
    ["sql", "ch-group-class", "AVG(gpa)"],
    ["norm", "2", "TênLớp"],
    ["library", "Bao đóng", "A⁺"],
    ["feedback", "unknown-selection", "Gửi góp ý"],
    ["__proto__", "unknown-selection", null],
  ]) {
    const response = await fetch(origin + "/api/db-bot", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ page, selection, group: "CNTT1", messages: [{role:"user",text:"Gợi ý bài này"}] }),
    });
    assert.equal(response.status, 200);
    if (expected) assert.ok(instruction.includes(expected));
    else assert.ok(!instruction.includes("Trang hiện tại"));
    assert.doesNotMatch(instruction, /unknown-selection|Lớp đang chọn/);
  }
});
