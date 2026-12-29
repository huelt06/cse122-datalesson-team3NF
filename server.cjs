// Node.js 22.12+; chỉ phục vụ ứng dụng trên máy cá nhân.
const pageInfo = require("./js/study/db-bot-page.js");
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { parseEnv } = require("node:util");

const endpoint =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent";
const instruction = [
  "Bạn là DB Bot, trợ giảng Cơ sở dữ liệu của DB QUEST. Trả lời bằng tiếng Việt, rõ ràng, ngắn gọn.",
  "Chỉ hỗ trợ học CSDL, SQL, mô hình ER, chuẩn hóa và các bài thực hành liên quan. Hỏi lại khi thiếu dữ kiện.",
  "Nếu cần SQL, dùng khối mã sql có ba dấu backtick, không dùng HTML. Giải thích ví dụ và nêu hệ quản trị nếu cú pháp đặc thù.",
  "Dữ liệu mẫu SQL Playground: students(id,name,class,gpa), courses(id,title,credits), enrollments(id,studentId,courseId), grades(id,enrollmentId,score).",
  "Không bịa kết quả, không tuyên bố đã thực thi truy vấn. Không yêu cầu khóa API hoặc dữ liệu riêng tư.",
].join("\n");

async function localKey() {
  try {
    const env = parseEnv(await fs.readFile(path.join(__dirname, ".env"), "utf8"));
    return env.GEMINI_API_KEY?.trim() || "";
  } catch (err) {
    if (err.code !== "ENOENT") return "";
    return process.env.GEMINI_API_KEY?.trim() || "";
  }
}
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".wav": "audio/wav",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};
async function publicFile(url, headOnly) {
  const file = url === "/" ? "index.html" : url.slice(1);
  if (
    !/^(?:index\.html|db\.json|pages\/[\w-]+\/[\w-]+\.html|(?:js|css)\/(?:[\w-]+\/)?[\w-]+\.(?:js|css)|assets\/[\w-]+\.svg|assets\/quest-win\.wav|assets\/data\/sql-sample\.json)$/.test(
      file,
    )
  )
    return;
  const real = await fs.realpath(path.join(__dirname, file)).catch(() => null);
  if (!real || path.relative(__dirname, real).split(path.sep).join("/") !== file) return;
  const type = mime[path.extname(file)];
  if (headOnly) {
    const info = await fs.stat(real);
    if (!info.isFile()) return;
    return { type, size: info.size };
  }
  const data = await fs.readFile(real);
  return { type, size: data.length, data };
}
function valid(messages) {
  return (
    Array.isArray(messages) &&
    messages.length <= 7 &&
    messages.length % 2 === 1 &&
    messages.every(
      (m, i) =>
        m?.role === (i % 2 ? "model" : "user") &&
        typeof m.text === "string" &&
        m.text.trim() &&
        m.text.length <= (i % 2 ? 4000 : 600),
    )
  );
}
function createServer({ key = localKey, request = fetch } = {}) {
  let recent = [];
  const server = http.createServer(async (req, res) => {
    const origin = "http://127.0.0.1:" + server.address().port;
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Cache-Control", "no-store");
    function json(status, body) {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(body));
    }
    try {
      if ("http://" + req.headers.host !== origin) return json(403, { error: "origin" });
      const url = req.url.split("?")[0];
      if (req.method === "GET" && url === "/api/db-bot/status")
        return json(200, { configured: Boolean(await key()) });
      const headOnly = req.method === "HEAD";
      if (req.method === "GET" || headOnly) {
        const file = await publicFile(url, headOnly);
        if (!file) return json(404, { error: "missing" });
        res.writeHead(200, {
          "Content-Type": file.type + "; charset=utf-8",
          "Content-Length": file.size,
        });
        return res.end(file.data);
      }
      if (req.method !== "POST" || url !== "/api/db-bot") return json(404, { error: "missing" });
      if (req.headers.origin !== origin || req.headers["content-type"] !== "application/json")
        return json(403, { error: "origin" });
      const apiKey = await key();
      if (!apiKey) return json(503, { error: "key" });
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 24000) return json(413, { error: "size" });
      }
      let messages, group, context;
      try {
        const data = JSON.parse(body);
        messages = data?.messages;
        context = pageInfo(data?.page, data?.selection);
        group = data?.page === "home" || !data?.page ? data?.group : undefined;
      } catch {}
      if (!valid(messages)) return json(400, { error: "format" });
      recent = recent.filter((t) => Date.now() - t < 60000);
      if (recent.length >= 6)
        return json(429, { error: "limit", retryMs: Math.max(1, recent[0] + 60000 - Date.now()) });
      recent.push(Date.now());
      const controller = new AbortController();
      res.on("close", () => controller.abort());
      const response = await request(endpoint, {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(22000)]),
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  instruction +
                  (context
                    ? "\nTrang hiện tại của người học: " +
                      context.title +
                      ". " +
                      context.guide +
                      (context.topic ? "\nMục đang chọn: " + context.topic + ". " : " ") +
                      context.hint +
                      "\nHỗ trợ cách dùng trang này. Với câu hỏi như ‘bài này’, ưu tiên mục hiện tại. Khi người học hỏi tiếp nội dung trước, giữ mạch hội thoại. Không tự nhận thấy bài làm, thông tin cá nhân hay tiến độ."
                    : "") +
                  (["CNTT1", "CNTT2", "ANM1", "CNTT3"].includes(group)
                    ? "\nVí dụ lọc trên trang chủ có 5 dòng: Văn A và Thị B ở CNTT1, Văn C và Thị D ở CNTT2, Văn E ở ANM1. Lớp đang chọn: " +
                      group +
                      "."
                    : ""),
              },
            ],
          },
          contents: messages.map(({ role, text }) => ({ role, parts: [{ text }] })),
          generationConfig: { maxOutputTokens: 1500 },
        }),
      });
      if (!response.ok) {
        if (response.status === 429) {
          const after = response.headers.get("retry-after");
          let retryMs = Number(after) * 1000;
          if (after && !Number.isFinite(retryMs)) retryMs = Date.parse(after) - Date.now();
          if (!(retryMs > 0)) {
            const info = await response.json().catch(() => null);
            const delay = info?.error?.details?.find?.((d) => typeof d.retryDelay === "string")?.retryDelay;
            if (delay && /^\d+(?:\.\d+)?s$/.test(delay)) retryMs = Math.ceil(parseFloat(delay) * 1000);
          }
          return json(429, { error: "limit", retryMs: retryMs > 0 ? retryMs : undefined });
        }
        if ([400, 401, 403].includes(response.status)) return json(503, { error: "config" });
        return json(502, { error: "upstream" });
      }
      const candidate = (await response.json()).candidates?.[0];
      const text = candidate?.content?.parts
        ?.filter((p) => !p.thought)
        .map((p) => p.text || "")
        .join("")
        .trim();
      if (!text || candidate.finishReason !== "STOP") return json(502, { error: "incomplete" });
      return json(200, { text });
    } catch {
      if (!res.headersSent && !res.destroyed) json(502, { error: "connection" });
    }
  });
  return server;
}
module.exports = { createServer };
if (require.main === module) {
  const server = createServer();
  server.on("error", (e) => {
    console.error(e.code === "EADDRINUSE" ? "Cổng 4173 đang được sử dụng." : "Không thể mở máy chủ.");
    process.exitCode = 1;
  });
  server.listen(4173, "127.0.0.1", () => console.log("DB QUEST • http://127.0.0.1:4173 • Ctrl+C để dừng"));
}
