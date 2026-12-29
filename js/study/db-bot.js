(() => {
  const $ = (id) => document.getElementById(id);
  const page = document.body.dataset.view;
  function context() {
    const select = { er: "type", sql: "challenge-select", library: "topic" };
    const selection =
      page === "feedback"
        ? document.querySelector('#workspace [name="category"]')?.value
        : ["preview", "norm"].includes(page)
          ? document.querySelector('[data-step][aria-current="step"]')?.dataset.step
          : $(select[page])?.value;
    return window.dbBotPage(page, selection);
  }
  function pageLabels(info) {
    const labels = [...info.questions];
    if (info.topic) labels[1] = labels[1].replace(/(bước|bài|bản số|thẻ) này/, info.topic);
    return labels;
  }
  function pageSuggestions(followUp) {
    const labels = pageLabels(context());
    if (followUp) labels.push(followUp);
    suggest(labels);
  }
  function pageAnswer(q) {
    const info = context();
    const clean = (s) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replaceAll("đ", "d")
        .replace(/[?!.]+$/, "")
        .trim();
    q = clean(q);
    const [first, second] = info.questions.map(clean);
    const specific = q === clean(pageLabels(info)[1]);
    const hint =
      specific ||
      q === second ||
      /(bai|buoc|the|nhiem vu|ban so|phan) (nay|hien tai|dang chon)|^goi y( cho (minh|toi))?$/.test(q) ||
      (page === "feedback" && /mau gop y|vi du.*(gop y|de xuat)|nen (viet|gop y)/.test(q)) ||
      (page === "student" && /\bxp\b/.test(q));
    const guide =
      q === first ||
      /trang (nay|gi|nao|hien tai)|dang o dau|bat dau (tu )?dau|lam gi (tiep|o day)|huong dan (su dung|trang)|cach dung trang/.test(
        q,
      ) ||
      {
        feedback: /gui (gop y|de xuat)/,
        er: /(cach|lam sao|huong dan).*noi bang|luu ban ve/,
        sql: /^(?!.*\bselect\b).*chay (thu|sql|truy van)/,
        library: /lat the|do nhanh|tim bai giang/,
        student: /tien do|hoc gi tiep/,
        preview: /xem bai/,
        norm: /nop bai/,
      }[page]?.test(q);
    if (!hint && !guide) return null;
    return {
      text: info.title + (info.topic ? " · " + info.topic : "") + "\n" + (hint ? info.hint : info.guide),
      detail: info.hint,
    };
  }
  if (page !== "home") {
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <button class="quick-chat" type="button" data-chat title="Hỏi DB Bot" aria-label="Hỏi DB Bot" aria-haspopup="dialog" aria-controls="db-chat">
        <img src="../../assets/db-bot.svg" width="42" height="44" alt="">
      </button>`,
    );
  }
  // Khung chat dùng chung, không cần tải thêm HTML khi mở trực tiếp bằng file://.
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <dialog id="db-chat" aria-labelledby="bot-title">
      <div class="chat-head">
        <svg
          class="chat-face"
          viewBox="40 -6 206 178"
          fill="none"
          stroke="#173755"
          stroke-width="3"
          stroke-linejoin="round"
          stroke-linecap="round"
          aria-hidden="true"
        ><g class="bot-head">
                  <path d="M142 38V15" stroke-width="6" />
                  <circle class="antenna" cx="142" cy="13" r="8" fill="url(#metal)" />
                  <ellipse cx="142" cy="41" rx="20" ry="8" fill="url(#metal)" />
                  <rect x="56" y="79" width="174" height="46" rx="15" fill="url(#metal)" />
                  <path
                    d="M69 101C69 55 85 39 140 38C197 37 217 54 217 101C217 143 195 154 144 154C94 154 69 143 69 101Z"
                    fill="url(#shell)"
                  />
                  <path d="M84 72Q92 48 135 47" stroke="white" stroke-width="6" />
                  <path
                    d="M83 102C83 71 96 63 142 63S203 71 203 102C203 131 190 140 143 140S83 130 83 102Z"
                    fill="url(#glass)"
                    stroke="#67829a"
                    stroke-width="4"
                  />
                  <path d="M91 92Q94 70 133 71" stroke="#fff" opacity=".16" stroke-width="5" />
                  <g class="eyes" fill="#93f6ff" stroke="none">
                    <ellipse cx="113" cy="97" rx="11.5" ry="11" />
                    <ellipse cx="173" cy="97" rx="11.5" ry="11" />
                    <g class="pupils" fill="#123351">
                      <circle cx="113" cy="97" r="6.6" />
                      <circle cx="173" cy="97" r="6.6" />
                      <circle cx="111" cy="94.5" r="2.2" fill="white" />
                      <circle cx="171" cy="94.5" r="2.2" fill="white" />
                    </g>
                  </g>
                  <path
                    class="smile"
                    d="M131 112H155C153 128 134 128 131 112Z"
                    fill="#88edff"
                    stroke="#88edff"
                    stroke-width="2"
                  />
                  <path class="cheeks" d="M101 112h9m66 0h9" stroke="#72c8fa" opacity=".5" stroke-width="4" />
                  <g class="ponder" fill="#b3f6ff" stroke="none">
                    <circle cx="132" cy="120" r="3.6" />
                    <circle cx="143" cy="120" r="3.6" />
                    <circle cx="154" cy="120" r="3.6" />
                    <path d="M102 81l12-3M166 76l12 3" stroke="#a4f1ff" stroke-width="3" />
                  </g>
                  <g class="delight">
                    <path d="M102 100q11-21 22 0M162 100q11-21 22 0" stroke="#98faff" stroke-width="6" />
                    <path
                      d="M190 55l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"
                      fill="#ffe898"
                      stroke="#edac30"
                      stroke-width="1.6"
                    />
                  </g>
                </g></svg>
        <div>
          <h2 id="bot-title">DB Bot</h2>
          <small id="bot-subtitle">Trợ lý CSDL · Ngoại tuyến</small>
        </div>
        <button type="button" id="bot-clear" title="Xóa lịch sử và trò chuyện mới" aria-label="Xóa lịch sử và trò chuyện mới">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
        <button type="button" id="bot-close" aria-label="Đóng trò chuyện">×</button>
      </div>
      <div
        class="chat-log"
        role="log"
        aria-label="Cuộc trò chuyện với DB Bot"
        aria-live="polite"
        tabindex="0"
      ></div>
      <div id="bot-ideas" aria-label="Câu hỏi gợi ý"></div>
      <form id="bot-form">
        <textarea
          id="bot-question"
          rows="2"
          maxlength="600"
          aria-label="Câu hỏi về cơ sở dữ liệu"
          placeholder="Hỏi DB Bot về cơ sở dữ liệu…"
          required
        ></textarea>
        <button aria-label="Gửi câu hỏi" title="Gửi" disabled>
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
          >
            <path d="M12 20V4m-7 7 7-7 7 7" />
          </svg>
        </button>
      </form>
      <div class="bot-options">
        <label><input id="bot-mode" type="checkbox" role="switch" autocomplete="off" /> Gemini</label>
        <div>
          <small id="bot-status" role="status"></small>
          <button id="bot-stay-offline" type="button" hidden>Giữ ngoại tuyến</button>
        </div>
      </div>
    </dialog>
  `,
  );
  const face = document.querySelector(".chat-face");
  if ($("hero-face")) {
    $("hero-face").append(face.querySelector(".bot-head").cloneNode(true));
  } else {
    // Các trang con không chứa bộ màu SVG của linh vật lớn.
    const colors = { shell: "#e5f1ff", metal: "#75b9ed", glass: "#1e405f" };
    for (const [id, color] of Object.entries(colors)) {
      face.querySelectorAll('[fill="url(#' + id + ')"]').forEach((el) => el.setAttribute("fill", color));
    }
  }
  const chat = $("db-chat"),
    log = chat.querySelector(".chat-log"),
    form = $("bot-form"),
    question = $("bot-question"),
    ideas = $("bot-ideas"),
    send = form.querySelector("button");
  let expressionTimer;
  function express(mood) {
    clearTimeout(expressionTimer);
    document.body.dataset.mood = mood;
    if (mood === "answering") {
      expressionTimer = setTimeout(() => express("idle"), 2600);
    }
  }
  let reply;
  function add(kind, text, code, explain) {
    const bubble = document.createElement("div");
    bubble.className = kind;
    bubble.setAttribute("aria-label", kind === "mine" ? "Bạn" : "DB Bot");
    bubble.textContent = text;
    if (code) {
      const pre = document.createElement("pre");
      pre.textContent = code;
      bubble.append(pre);
    }
    if (explain) {
      const detail = document.createElement("p");
      detail.textContent = explain;
      bubble.append(detail);
    }
    log.append(bubble);
    log.scrollTop = bubble.offsetTop - 12;
    return bubble;
  }
  function suggest(labels) {
    ideas.replaceChildren();
    for (const label of labels) {
      const chip = document.createElement("button");
      chip.textContent = label;
      chip.onclick = () => ask(label);
      ideas.append(chip);
    }
  }
  const chatKey = "dbquest.bot.v1";
  let state = { turns: [], generation: 0, manualOffline: false, context: 0 };
  let memoryOnly = false;

  function readChat() {
    if (memoryOnly) return state;
    try {
      const saved = JSON.parse(localStorage.getItem(chatKey));
      if (
        saved &&
        Array.isArray(saved.turns) &&
        Number.isSafeInteger(saved.generation) &&
        Number.isSafeInteger(saved.context) &&
        typeof saved.manualOffline === "boolean" &&
        saved.turns.every(
          (t) =>
            typeof t?.question === "string" &&
            typeof t.answer?.text === "string" &&
            ["online", "offline", "interrupted"].includes(t.kind),
        )
      )
        return { ...saved, turns: saved.turns.slice(-50) };
    } catch (error) {
      if (!(error instanceof SyntaxError)) memoryOnly = true;
    }
    return state;
  }
  function saveChat(next) {
    state = next;
    if (memoryOnly) return;
    try {
      localStorage.setItem(chatKey, JSON.stringify(state));
    } catch {
      memoryOnly = true;
      $("bot-history-note").textContent = "Không thể lưu lịch sử. Tin mới chỉ còn trong tab này.";
      notice.textContent = $("bot-history-note").textContent;
    }
  }
  function remember(text, answer, kind) {
    const latest = readChat();
    if (latest.generation !== state.generation) {
      restoreChat();
      return;
    }
    const turn = { question: text, answer, kind, context: state.context };
    const changed = JSON.stringify(latest.turns) !== JSON.stringify(state.turns);
    saveChat({ ...latest, turns: [...latest.turns, turn].slice(-50) });
    if (changed || log.querySelectorAll(".mine").length > 50) renderChat();
  }
  function onlineContext() {
    const recent = [];
    for (const turn of state.turns.slice(-3).reverse()) {
      if (turn.kind !== "online" || turn.context !== state.context) break;
      recent.unshift(
        { role: "user", text: turn.question },
        { role: "model", text: turn.answer.text.slice(0, 4000) },
      );
    }
    return recent;
  }
  function setManualOffline(value) {
    const latest = readChat();
    saveChat({ ...latest, manualOffline: value, context: latest.context + Number(value) });
  }
  function scrollToLast() {
    if (chat.open) log.scrollTop = log.lastElementChild.offsetTop - 12;
  }
  function restoreChat() {
    const next = readChat();
    if (JSON.stringify(next) === JSON.stringify(state)) return;
    const cleared = next.generation !== state.generation;
    state = next;
    if (state.manualOffline && (mode.checked || retryAt)) {
      stopRetry();
      mode.checked = false;
      cancel();
      notice.textContent = offline;
    }
    if (cleared) start();
    else renderChat();
  }
  window.addEventListener("storage", (e) => {
    if (e.key === chatKey) restoreChat();
  });
  window.addEventListener("pageshow", restoreChat);
  window.addEventListener("pagehide", () => {
    if (!pending) return;
    const text = pending.question;
    cancel();
    if (text)
      remember(text, { text: "Đã ngắt khi chuyển trang. Bạn có thể gửi lại câu hỏi này." }, "interrupted");
    renderChat();
    notice.textContent = mode.checked ? privacy : offline;
  });
  function start() {
    cancel();
    if (!retryAt) notice.textContent = mode.checked ? privacy : offline;
    question.value = "";
    renderChat();
  }
  function renderChat() {
    const last = state.turns.at(-1);
    reply = DBTutor.create(
      TutorRules,
      window.studySeed.dataset,
      last?.kind === "offline" ? last.answer : null,
    );
    log.replaceChildren();
    const greeting = add("theirs", "Chào bạn! Mình là DB Bot 👋\n" + context().guide);
    const note = document.createElement("small");
    note.id = "bot-history-note";
    note.textContent = memoryOnly
      ? "Không thể lưu lịch sử. Tin mới chỉ còn trong tab này."
      : "Lưu 50 lượt gần nhất trong trình duyệt này. Nhấn + để xóa lịch sử.";
    greeting.append(document.createElement("br"), note);
    for (const turn of state.turns) {
      add("mine", turn.question);
      const a = turn.answer;
      if (turn.kind === "online") showGemini(a.text);
      else add("theirs", a.text, a.code, a.explain);
    }
    if (pending?.question) add("mine", pending.question);
    pageSuggestions();
    refresh();
    scrollToLast();
  }
  const mode = $("bot-mode"),
    notice = $("bot-status"),
    subtitle = $("bot-subtitle");
  let firstOpen = true,
    pending = null;
  mode.checked = false;
  const localHost = location.protocol === "http:" && location.hostname === "127.0.0.1";
  function refresh() {
    $("bot-clear").disabled = !!pending && !pending.question;
    send.disabled = !!pending || !question.value.trim();
    for (const chip of ideas.children) chip.disabled = !!pending;
    subtitle.textContent = context().title + (mode.checked ? " · Gemini" : " · Ngoại tuyến");
  }
  function cancel() {
    express("idle");
    pending?.abort();
    pending = null;
    refresh();
  }
  const privacy = "Google nhận câu hỏi, tên trang, mục mẫu đang chọn và tối đa 3 lượt Gemini trước.";
  const offline = "Ngoại tuyến · Không gửi tin nhắn tới Google";
  const failures = {
    key: "Chưa có khóa. Lưu GEMINI_API_KEY trong .env rồi bật lại.",
    config: "Kiểm tra khóa Gemini và quyền truy cập mô hình.",
    limit: "Đã chạm giới hạn yêu cầu. Thử lại sau.",
    incomplete: "Gemini chưa trả lời đầy đủ.",
    connection: "Không kết nối được Gemini.",
  };
  let retryTimer,
    retryAt = 0,
    retryCount = 0;
  function stopRetry() {
    clearTimeout(retryTimer);
    retryAt = 0;
    $("bot-stay-offline").hidden = true;
  }
  function reconnect() {
    if (!retryAt || !navigator.onLine || pending || mode.checked) return;
    clearTimeout(retryTimer);
    const remaining = retryAt - Date.now();
    if (remaining > 0) {
      retryTimer = setTimeout(reconnect, Math.min(remaining, 2147483647));
      return;
    }
    // Không chuyển bản nháp đã viết ở chế độ ngoại tuyến sang Google.
    if (question.value.trim()) {
      notice.textContent = "Bạn đang viết ngoại tuyến. Gemini sẽ bật sau khi gửi hoặc xóa bản nháp.";
      return;
    }
    stopRetry();
    mode.checked = true;
    configureMode();
  }
  function fallback(reason, retryMs) {
    stopRetry();
    mode.checked = false;
    cancel();
    notice.textContent = (failures[reason] || failures.connection) + " Đã về ngoại tuyến.";
    if (!localHost || !["limit", "connection", "upstream", "incomplete"].includes(reason)) return;
    const base = reason === "limit" ? 60000 : 10000;
    const wait = Number.isFinite(retryMs) && retryMs > 0 ? retryMs : Math.min(base * 2 ** retryCount, 300000);
    retryCount = Math.min(5, retryCount + 1);
    retryAt = Date.now() + (navigator.onLine ? wait : 0);
    $("bot-stay-offline").hidden = false;
    notice.textContent += navigator.onLine
      ? " Tự bật lại sau " + Math.ceil(wait / 1000) + " giây."
      : " Tự bật lại khi có mạng.";
    reconnect();
  }
  $("bot-stay-offline").onclick = () => {
    stopRetry();
    setManualOffline(true);
    notice.textContent = offline;
  };
  window.addEventListener("online", reconnect);
  window.addEventListener("pageshow", reconnect);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) reconnect();
  });
  async function configureMode() {
    cancel();
    pageSuggestions();
    if (!mode.checked) {
      notice.textContent = offline;
      return;
    }
    if (!localHost) {
      mode.checked = false;
      refresh();
      notice.textContent = "Chạy node server.cjs rồi mở http://127.0.0.1:4173 để dùng Gemini.";
      return;
    }
    if (!navigator.onLine) return fallback("connection");
    const token = (pending = new AbortController());
    notice.textContent = "Đang kiểm tra cấu hình…";
    refresh();
    try {
      const r = await fetch("/api/db-bot/status", {
        signal: AbortSignal.any([token.signal, AbortSignal.timeout(4000)]),
      });
      const status = await r.json();
      if (token !== pending) return;
      if (!r.ok) return fallback("connection");
      if (!status.configured) return fallback("key");
      pending = null;
      notice.textContent = privacy;
      refresh();
    } catch {
      if (pending === token) fallback("connection");
    }
  }
  mode.onchange = () => {
    setManualOffline(!mode.checked);
    if (pending?.question) {
      cancel();
      renderChat();
    }
    stopRetry();
    retryCount = 0;
    configureMode();
  };
  window.addEventListener("offline", () => {
    if (!mode.checked) return;
    const unanswered = pending?.question;
    fallback("connection");
    if (unanswered) offlineAnswer(unanswered);
  });
  function showGemini(text) {
    const bubble = add("theirs", "");
    const label = document.createElement("strong");
    label.className = "gemini-source";
    label.textContent = "Gemini";
    bubble.append(label);
    text.split("```").forEach((part, i) => {
      if (i % 2) {
        const pre = document.createElement("pre");
        pre.textContent = part.replace(/^[a-z0-9_-]*\s*\n/i, "").trim();
        bubble.append(pre);
      } else bubble.append(document.createTextNode(part.trim().replace(/\*\*([^*]+)\*\*/g, "$1")));
    });
    log.scrollTop = bubble.offsetTop - 12;
  }
  async function ask(text) {
    if (!text.trim() || pending) return;
    add("mine", text);
    express("thinking");
    if (mode.checked) {
      const token = (pending = new AbortController());
      token.question = text;
      const messages = [...onlineContext(), { role: "user", text }];
      notice.textContent = "Gemini đang suy nghĩ… Tắt Gemini để hủy.";
      refresh();
      try {
        const r = await fetch("/api/db-bot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages, page, selection: context().key, group: $("demo-class")?.value }),
          signal: AbortSignal.any([token.signal, AbortSignal.timeout(25000)]),
        });
        const data = await r.json();
        if (token !== pending) return;
        if (!r.ok || !data.text)
          fallback(r.status === 429 ? "limit" : data.error || "connection", data.retryMs);
        else {
          retryCount = 0;
          showGemini(data.text);
          express("answering");
          pending = null;
          notice.textContent = privacy;
          remember(text, { text: data.text }, "online");
          refresh();
          pageSuggestions("Giải thích từng bước");
          if (matchMedia("(pointer: fine)").matches) question.focus();
          return;
        }
      } catch {
        if (token !== pending) return;
        fallback("connection");
      }
    } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const token = (pending = new AbortController());
      token.question = text;
      refresh();
      await new Promise((resolve) => setTimeout(resolve, 420));
      if (token !== pending) return;
      pending = null;
      refresh();
    }
    offlineAnswer(text);
    reconnect();
  }
  function offlineAnswer(text) {
    const normalized = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
    let answer;
    if (
      page === "home" &&
      /(giai thich|vi sao|tai sao|ket qua|bao nhieu|loc).*(bang nay|dong nay|0 dong|khong co (dong|sinh vien)|con .*dong|tren trang chu|dang hien|dang chon|loc du lieu|loc nay|vi du nay|lop nay)/.test(
        normalized,
      )
    ) {
      const group = $("demo-class").value;
      const names = Array.from($("demo-output").rows, (r) => r.cells[0].textContent);
      answer = {
        text: "Bạn đang chọn lớp " + group + ". WHERE kiểm tra cột class của từng dòng trong bảng students.",
        code: "SELECT * FROM students WHERE class = '" + group + "';",
        explain: names.length === 0
          ? "Không có sinh viên nào thuộc lớp " + group + ". Hãy thử chọn CNTT1 để xem hai dòng khớp điều kiện."
          : "Giữ " +
          names.length +
          " dòng (" +
          names.join(", ") +
          ") vì class bằng " +
          group +
          ". " +
          ($("demo-source").rows.length - names.length) +
          " dòng màu đỏ không khớp nên bị loại khỏi kết quả. Dữ liệu gốc vẫn còn.",
      };
    } else {
      answer = pageAnswer(normalized);
      if (answer) reply = DBTutor.create(TutorRules, window.studySeed.dataset, answer);
      else answer = reply(text);
    }
    add("theirs", answer.text, answer.code, answer.explain);
    remember(text, answer, "offline");
    express("answering");
    pageSuggestions(answer.detail && !answer.explain ? "Cho ví dụ cụ thể" : null);
    if (matchMedia("(pointer: fine)").matches) question.focus();
  }
  document.querySelectorAll("[data-chat]").forEach(
    (button) =>
      (button.onclick = () => {
        restoreChat();
        pageSuggestions();
        refresh();
        chat.showModal();
        scrollToLast();
        // Giữ lựa chọn thủ công và trạng thái dự phòng khi mở lại trong cùng trang.
        if (firstOpen && localHost && !state.manualOffline) {
          mode.checked = true;
          configureMode();
        }
        firstOpen = false;
        if (matchMedia("(pointer: fine)").matches) question.focus();
        else $("bot-close").focus();
      }),
  );
  $("bot-close").onclick = () => chat.close();
  $("bot-clear").onclick = () => {
    const latest = readChat();
    saveChat({ ...latest, turns: [], generation: latest.generation + 1, context: latest.context + 1 });
    start();
    reconnect();
    question.focus();
  };
  question.oninput = () => {
    refresh();
    if (!question.value.trim()) reconnect();
  };
  question.onkeydown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (!send.disabled) form.requestSubmit();
    }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (pending) return;
    const text = question.value.trim();
    question.value = "";
    send.disabled = true;
    ask(text);
    reconnect();
  };
  state = readChat();
  start();
})();
