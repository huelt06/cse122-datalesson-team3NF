/* =========================================================
   DataLesson (CSE122) — Mock API layer
   Tệp: js/api.js
   Nạp dữ liệu từ db.json; nếu đã có bản lưu LocalStorage (sau khi giảng viên
   thêm/sửa) thì dùng bản lưu; khi mở trực tiếp qua file:// (fetch bị chặn)
   sẽ dùng DATALESSON_FALLBACK_DB trong js/db-fallback.js.
   ========================================================= */

(() => {
  "use strict";

  const DL = (window.DataLesson = window.DataLesson || {});
  const STORAGE_KEY = "datalesson_mock_db_v1";
  const DEFAULT_DELAY = 260;
  let pending = null;

  function resolveDbUrl() {
    const script =
      document.currentScript || document.querySelector('script[src*="api.js"]');
    if (!script || !script.src) return "../db.json";
    // js/api.js luôn nằm ở thư mục gốc dự án nên ../db.json là db.json gốc.
    return new URL("../db.json", script.src).href;
  }

  const DB_URL = resolveDbUrl();

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function readSnapshot() {
    if (!DL.storage) return null;
    const saved = DL.storage.get(STORAGE_KEY, null);
    return saved && Array.isArray(saved.users) ? saved : null;
  }

  async function bootstrap() {
    const snapshot = readSnapshot();
    if (snapshot) return { db: snapshot, source: "localStorage" };

    try {
      const res = await fetch(DB_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return { db: data, source: "db.json" };
    } catch (err) {
      const fallback = window.DATALESSON_FALLBACK_DB;
      if (fallback) return { db: clone(fallback), source: "fallback" };
      throw err;
    }
  }

  function load({ delay = DEFAULT_DELAY } = {}) {
    if (!pending) {
      pending = bootstrap().catch((err) => {
        pending = null;
        throw err;
      });
    }
    const minWait = new Promise((resolve) => setTimeout(resolve, delay));
    return Promise.all([pending, minWait]).then(([result]) => ({
      db: clone(result.db),
      source: result.source
    }));
  }

  function save(db) {
    const ok = DL.storage ? DL.storage.set(STORAGE_KEY, db) : false;
    if (ok) pending = Promise.resolve({ db: clone(db), source: "localStorage" });
    return ok;
  }

  function reset() {
    if (DL.storage) DL.storage.remove(STORAGE_KEY);
    pending = null;
  }

  function nextId(collection) {
    return (collection || []).reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    ) + 1;
  }

  DL.api = {
    DB_URL,
    STORAGE_KEY,
    load,
    save,
    reset,
    nextId,
    clone
  };
})();
