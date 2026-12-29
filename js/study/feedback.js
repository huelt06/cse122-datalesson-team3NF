(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const paths = {
    edit: "M15 5l4 4M4 20l4-1L21 6l-4-4L4 15Z",
    person: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2Z",
    mail: "M3 5h18v14H3zM3 6l9 7 9-7",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    ER: "M2 3h8v6H2zM14 15h8v6h-8zM10 6h8v9",
    SQL: "M4 5a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0",
    "Chuẩn hóa": "M2 11h4v10H2zM10 3h4v18h-4zM18 15h4v6h-4z",
    Khác: "M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z",
  };
  const icon = (name) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  document
    .querySelectorAll("[data-icon]")
    .forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));
  const subjects = [
    {
      key: "ER",
      label: "ER Diagram",
      tag: "ER",
      color: "cyan",
      placeholder: "Mình muốn có ví dụ về thực thể yếu và khóa kết hợp trong sơ đồ ER…",
      title: "Thực thể, mối kết hợp và cách chuyển sang bảng",
      image: `<svg viewBox="0 0 350 56" role="img" aria-label="Sinh viên đăng ký môn học theo quan hệ nhiều – nhiều">
        <g stroke="currentColor" stroke-width="1.6" fill="var(--tint)">
          <rect x="4" y="11" width="96" height="34" rx="7"/><rect x="250" y="11" width="96" height="34" rx="7"/>
          <path d="M100 28h31m88 0h31M131 28l44-24 44 24-44 24Z"/>
        </g><g text-anchor="middle"><text x="52" y="32">SINHVIÊN</text><text x="175" y="32">Đăng ký</text><text x="298" y="32">MÔNHỌC</text><text x="115" y="21">N</text><text x="235" y="21">M</text></g></svg>`,
      examples: [
        [
          "Thực thể yếu",
          "Mình muốn học cách xác định khóa của thực thể yếu qua ví dụ nhân viên và người phụ thuộc.",
        ],
        [
          "Chuyển ER sang bảng",
          "Mình muốn xem cách chuyển quan hệ nhiều – nhiều giữa sinh viên và môn học thành bảng Đăng ký.",
        ],
      ],
    },
    {
      key: "SQL",
      label: "SQL",
      tag: "SQL",
      color: "green",
      placeholder: "Mình muốn thêm bài tập về LEFT JOIN và GROUP BY với dữ liệu mẫu…",
      title: "Truy vấn JOIN và gom nhóm trong SQL Playground",
      image: `<svg viewBox="0 0 350 66" role="img" aria-label="Truy vấn đếm số môn đã đăng ký của mỗi sinh viên bằng LEFT JOIN và GROUP BY">
        <text x="24" y="13"><tspan>SELECT</tspan> s.MaSV, <tspan class="gold">COUNT</tspan>(d.MaMon)</text>
        <text x="24" y="28"><tspan>FROM</tspan> SinhVien s</text>
        <text x="24" y="43"><tspan class="purple">LEFT JOIN</tspan> DangKy d <tspan>ON</tspan> s.MaSV = d.MaSV</text>
        <text x="24" y="58"><tspan>GROUP BY</tspan> s.MaSV;</text></svg>`,
      examples: [
        [
          "LEFT JOIN & GROUP BY",
          "Mình muốn thêm bài tập LEFT JOIN và GROUP BY để đếm số môn của từng sinh viên, kể cả người chưa đăng ký.",
        ],
        [
          "Subquery & HAVING",
          "Mình muốn dùng truy vấn con và HAVING để tìm các lớp có điểm trung bình cao hơn toàn trường.",
        ],
      ],
    },
    {
      key: "Chuẩn hóa",
      label: "Chuẩn hóa",
      tag: "NF",
      color: "purple",
      placeholder: "Mình muốn xem các bước tách bảng từ 1NF đến BCNF…",
      title: "Phụ thuộc hàm và phân rã không mất dữ liệu",
      image: `<svg viewBox="0 0 350 44" role="img" aria-label="Các dạng chuẩn từ 1NF qua 2NF, 3NF tới BCNF">
        ${["1NF", "2NF", "3NF", "BCNF"]
          .map(
            (
              name,
              i,
            ) => `<g transform="translate(${i * 90 + 5} 6)" class="${["cyan", "green", "purple", "gold"][i]}">
          <rect width="70" height="32" rx="8" stroke="currentColor" stroke-width="1.5" fill="var(--tint)"/>
          <text x="35" y="20" text-anchor="middle" style="fill:currentColor">${name}</text>
          ${i < 3 ? '<path d="M73 16h14m-5-5 5 5-5 5" stroke="var(--muted)" stroke-width="1.5" fill="none"/>' : ""}</g>`,
          )
          .join("")}</svg>`,
      examples: [
        [
          "Phụ thuộc bắc cầu",
          "Mình muốn có ví dụ nhận biết và loại bỏ phụ thuộc bắc cầu khi chuyển từ 2NF sang 3NF.",
        ],
        [
          "Phân rã BCNF",
          "Mình muốn xem từng bước tìm khóa ứng viên và kiểm tra phép phân rã BCNF có mất dữ liệu hay không.",
        ],
      ],
    },
    {
      key: "Khác",
      label: "Khác",
      color: "gold",
      placeholder: "Bạn muốn bổ sung nội dung hay tính năng nào để học dễ hơn?",
    },
  ];
  const subject = (key) => subjects.find((s) => s.key === key) || subjects[3];
  const form = $("proposal"),
    category = $("category"),
    topic = $("topic");
  const fields = [form.elements.authorName, form.elements.email, topic];
  category.innerHTML = subjects.map((s) => `<option value="${s.key}">${s.label}</option>`).join("");
  $("filter").innerHTML = '<option value="">Tất cả chủ đề</option>' + category.innerHTML;
  $("chips").innerHTML = subjects
    .map(
      (s) =>
        `<button type="button" data-category="${s.key}"><span class="${s.color}">${icon(s.key)}</span>${s.label}</button>`,
    )
    .join("");
  $("ideas").innerHTML = subjects
    .filter((s) => s.examples)
    .map(
      (s) => `
    <article class="box idea ${s.color}" data-category="${s.key}">
      <div class="row"><h3>Gợi ý về ${s.label}</h3><span class="tag">${s.tag}</span></div>
      <p>${s.title}</p>
      <div class="art">${s.image}</div>
      <div class="picks">${s.examples.map(([name], i) => `<button class="tag" data-example="${i}">${name}</button>`).join("")}
      <button class="use" data-example="0" aria-label="Dùng gợi ý về ${s.label}">Dùng gợi ý này →</button></div>
    </article>`,
    )
    .join("");
  function choose(key) {
    category.value = key;
    topic.placeholder = subject(key).placeholder;
    for (const button of $("chips").children)
      button.setAttribute("aria-pressed", button.dataset.category === key);
  }
  category.onchange = () => choose(category.value);
  for (const b of $("chips").children) b.onclick = () => choose(b.dataset.category);
  function error(input, msg) {
    input.setAttribute("aria-invalid", Boolean(msg));
    $(input.name + "-error").textContent = msg;
    return !msg;
  }
  function validate(input) {
    const v = input.value.trim();
    if (input === topic)
      return error(input, v.length < 5 || v.length > 500 ? "Hãy viết từ 5 đến 500 ký tự." : "");
    if (input.type === "email")
      return error(
        input,
        !v || !input.validity.valid || !/^\S+@[^@\s]+\.[^@\s]+$/.test(v)
          ? "Nhập email hợp lệ, ví dụ an@tlu.edu.vn."
          : "",
      );
    return error(input, !v ? "Vui lòng nhập họ và tên." : "");
  }
  function count() {
    $("char-count").textContent = topic.value.length + " / 500";
  }
  for (const input of fields) {
    input.onblur = () => validate(input);
    input.oninput = () => {
      if (input === topic) count();
      if (input.hasAttribute("aria-invalid")) validate(input);
    };
  }
  function fill(text) {
    topic.value = text;
    count();
    validate(topic);
    topic.focus({ preventScroll: true });
    if (topic.getBoundingClientRect().top < 80 || topic.getBoundingClientRect().bottom > innerHeight)
      topic.scrollIntoView({ block: "center" });
  }
  let lastSample = "";
  $("ideas").onclick = (e) => {
    const card = e.target.closest(".idea");
    if (!card) return;
    const s = subject(card.dataset.category);
    if (
      topic.value.trim() &&
      topic.value !== lastSample &&
      !confirm("Thay nội dung đang viết bằng gợi ý này?")
    )
      return;
    choose(s.key);
    lastSample = s.examples[e.target.closest("button")?.dataset.example || 0][1];
    fill(lastSample);
  };
  $("inserts").onclick = (e) => {
    if (!e.target.matches("button")) return;
    const text = (topic.value.trimEnd() + "\n" + e.target.textContent.slice(2) + ".").trim();
    if (text.length > 500) return error(topic, "Không đủ chỗ để chèn. Hãy rút ngắn nội dung trước.");
    fill(text);
  };
  function clearForm() {
    for (const input of fields) {
      input.value = "";
      input.removeAttribute("aria-invalid");
      $(input.name + "-error").textContent = "";
    }
    choose("ER");
    count();
  }
  form.onreset = (e) => {
    e.preventDefault();
    clearForm();
  };
  choose(category.value);

  // Giữ cấu trúc topicFeedbacks của dự án. Bản demo dùng độc lập khi mở file HTML.
  const samples = [
    {
      id: 1,
      authorName: "Phạm Minh Đức",
      email: "duc.pm@example.com",
      category: "SQL",
      topic: "Thêm bài tập subquery và HAVING",
      status: "approved",
      createdAt: "2026-12-15T10:00:00Z",
      votes: 12,
      reply: "Team 3NF đã tiếp nhận đề xuất và đang chọn bộ dữ liệu thực hành.",
    },
    {
      id: 2,
      authorName: "Vũ Thu Hà",
      email: "ha.vt@example.com",
      category: "ER",
      topic: "Ví dụ thực thể yếu (Weak Entity)",
      status: "pending",
      createdAt: "2026-12-16T11:30:00Z",
      votes: 6,
      reply: "",
    },
    {
      id: 3,
      authorName: "Hoàng Quốc Bảo",
      email: "bao.hq@example.com",
      category: "Chuẩn hóa",
      topic: "Phân biệt 3NF và BCNF bằng sơ đồ màu",
      status: "approved",
      createdAt: "2026-12-17T09:45:00Z",
      votes: 14,
      reply: "Chúng mình đã bổ sung hình minh họa ở bài chuẩn hóa mẫu.",
    },
    {
      id: 4,
      authorName: "Đỗ Lan Anh",
      email: "anh.dl@example.com",
      category: "SQL",
      topic: "Mô phỏng thứ tự thực thi câu SELECT",
      status: "pending",
      createdAt: "2026-12-18T15:20:00Z",
      votes: 9,
      reply: "",
    },
    {
      id: 5,
      authorName: "Khách ẩn danh",
      email: "guest@example.com",
      category: "Khác",
      topic: "Nội dung ngoài phạm vi môn CSDL",
      status: "rejected",
      createdAt: "2026-12-19T08:00:00Z",
      votes: 2,
      reply: "Bạn có thể mô tả cụ thể phần liên quan đến cơ sở dữ liệu mà bạn muốn học thêm không?",
    },
    {
      id: 6,
      authorName: "Đỗ Ngọc Linh",
      email: "ngoclinh@example.com",
      category: "Khác",
      topic: "Mình muốn có hướng dẫn bật chế độ tối khi học vào buổi tối.",
      status: "completed",
      votes: 7,
      createdAt: "2026-12-20T09:00:00Z",
      reply: "Bạn có thể dùng nút mặt trăng ở góc phải. Lựa chọn sẽ được giữ khi chuyển trang.",
    },
    {
      id: 7,
      authorName: "Nguyễn Minh Anh",
      email: "minhanh@example.com",
      category: "SQL",
      topic: "Mong Team 3NF bổ sung 5 bài tập LEFT JOIN nhiều bảng kèm dữ liệu mẫu trên SQL Playground.",
      status: "review",
      votes: 18,
      createdAt: "2026-12-28T09:10:00Z",
      reply: "Team 3NF đang thử bộ dữ liệu sinh viên và đăng ký môn học cho bài LEFT JOIN kết hợp GROUP BY.",
    },
  ];
  const states = [
    ["pending", "Chờ duyệt", "gold"],
    ["review", "Đang xem xét", "cyan"],
    ["approved", "Đã tiếp nhận", "green"],
    ["completed", "Đã hoàn thành", "green"],
    ["rejected", "Cần bổ sung", "rose"],
  ];
  const stateFor = (value) => states.find(([key, label]) => key === value || label === value) || states[0];
  const mask = (email) => {
    const [user, domain] = String(email || "").split("@");
    return domain ? user.replace(/\*+$/, "").slice(0, 2) + "***@" + domain : "Khách";
  };
  const key = "datalesson.hue.v1.feedback.v2";
  const read = (k, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const legacy = read("datalesson.hue.v1", {}).topicFeedbacks || [];
  const initial = {
    posts: legacy.map((t, i) => ({ ...t, id: "old-" + i, email: mask(t.email) })),
    votes: [],
    moderation: {},
  };
  let data = read(key, initial),
    remote = null,
    active = "",
    timer;
  const params = new URLSearchParams(location.search);
  const localHost = ["localhost", "127.0.0.1"].includes(location.hostname);
  const useApi =
    localHost && !params.has("local") && (params.get("api") === "3000" || location.port === "3000");
  const endpoint = location.protocol + "//" + location.hostname + ":3000/topicFeedbacks";
  const request = async (path = "", method = "GET", body) => {
    const response = await fetch(endpoint + path, {
      method,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(4000),
      ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw Error("HTTP " + response.status);
    return response.json();
  };
  function toast(text, failed = false) {
    const el = $("toast");
    el.hidden = false;
    el.classList.toggle("failed", failed);
    el.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => (el.hidden = true), 4500);
  }
  function persist(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      data = next;
      return true;
    } catch {
      toast("Không thể lưu trên thiết bị. Hãy kiểm tra bộ nhớ trình duyệt.", true);
      return false;
    }
  }
  function showMode() {
    $("mode").textContent = remote
      ? "JSON Server · Dữ liệu thử nghiệm dùng chung. Chỉ dùng thông tin liên hệ mẫu."
      : (useApi ? "Không kết nối được JSON Server. " : "") +
        "Bản thử nghiệm · Góp ý và lượt ủng hộ chỉ lưu trên trình duyệt này.";
    $("restore").hidden = Boolean(remote);
    $("moderate").closest("label").hidden = Boolean(remote);
  }
  async function connect() {
    if (useApi) {
      form.querySelector('[type="submit"]').disabled = true;
      try {
        const rows = await request();
        if (Array.isArray(rows) && rows.every((t) => t && t.id != null && typeof t.topic === "string"))
          remote = rows;
      } catch {
        /* Tiếp tục với dữ liệu cục bộ. */
      }
      form.querySelector('[type="submit"]').disabled = false;
    }
    showMode();
    render();
  }
  function all() {
    const rows = remote || [...data.posts, ...samples];
    return rows.map((t) => {
      const uid = (remote ? "api-" : "local-") + t.id;
      const voted = data.votes.includes(uid);
      const votes = Math.max(0, Number(t.votes) || 0) + (!remote && voted ? 1 : 0);
      return { ...t, ...(!remote && data.moderation[uid]), uid, voted, votes, email: mask(t.email) };
    });
  }
  function resetFilters() {
    active = "";
    $("filter").value = "";
    $("sort").value = "new";
    $("search").value = "";
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const invalid = fields.filter((f) => !validate(f));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    const post = {
      authorName: form.elements.authorName.value.trim(),
      email: form.elements.email.value.trim(),
      category: category.value,
      topic: topic.value.trim(),
      status: "pending",
      votes: 0,
      reply: "",
      createdAt: new Date().toISOString(),
    };
    const submit = form.querySelector('[type="submit"]');
    if (submit.disabled) return;
    submit.disabled = true;
    try {
      if (remote) {
        const result = await request("", "POST", post);
        if (result.id == null) throw Error("missing id");
        remote.unshift(result);
      } else {
        post.id = "post-" + Date.now();
        post.email = mask(post.email);
        if (!persist({ ...data, posts: [post, ...data.posts] })) return;
      }
      clearForm();
      resetFilters();
      render();
      toast(
        remote
          ? "Đã gửi góp ý cho Team 3NF trên máy chủ thử nghiệm."
          : "Đã lưu góp ý cho Team 3NF trên thiết bị này.",
      );
    } catch {
      toast("Chưa xác nhận được góp ý trên máy chủ. Kiểm tra lịch sử trước khi gửi lại.", true);
    } finally {
      submit.disabled = false;
    }
  };
  async function vote(t, button) {
    button.disabled = true;
    const votes = data.votes.filter((k) => k !== t.uid);
    if (!t.voted) votes.push(t.uid);
    try {
      if (remote) {
        const path = "/" + encodeURIComponent(t.id);
        const current = await request(path);
        const result = await request(path, "PATCH", {
          votes: Math.max(0, (Number(current.votes) || 0) + (t.voted ? -1 : 1)),
        });
        remote[remote.findIndex((row) => row.id === t.id)] = result;
      }
      if (!persist({ ...data, votes })) return;
      render();
      document.querySelector(`[data-entry="${CSS.escape(t.uid)}"] .vote`)?.focus({ preventScroll: true });
    } catch {
      toast("Chưa cập nhật được lượt ủng hộ. Thử lại sau nhé.", true);
    } finally {
      button.disabled = false;
    }
  }
  const simple = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
  const numbers = (items) =>
    items
      .map(
        ([value, label, color]) =>
          `<div class="box ${color}"><strong>${value}</strong><small>${label}</small></div>`,
      )
      .join("");
  const expanded = new Set();
  function card(t) {
    const [status, label, tone] = stateFor(t.status);
    const s = subject(t.category);
    const words = (t.authorName || "Khách").trim().split(/\s+/);
    const initials = (words[0][0] + (words.length > 1 ? words.at(-1)[0] : "")).toUpperCase();
    const date = new Date(t.createdAt).toLocaleDateString("vi-VN");
    return `<article class="box entry" data-entry="${esc(t.uid)}">
      <div class="identity"><span class="avatar ${s.color}" aria-hidden="true">${esc(initials)}</span>
        <div class="who"><h3>${esc(t.authorName || "Khách")} <span class="tag ${s.color}">${s.label}</span></h3>
        <small>${esc(t.email)} · ${date}</small></div>
        <span class="status ${tone} ${status}">${label}</span>
      </div>
      <p>${esc(t.topic)}</p>
      <div class="row bottom">
        <button class="vote" aria-pressed="${t.voted}">▲ ${t.voted ? "Đã ủng hộ" : "Ủng hộ"} <b>${t.votes}</b></button>
        ${t.reply ? `<button class="toggle-reply" aria-expanded="${expanded.has(t.uid)}">${expanded.has(t.uid) ? "Thu gọn phản hồi ⌃" : "Xem phản hồi ⌄"}</button>` : "<small>Chưa có phản hồi từ Team 3NF</small>"}
      </div>
      ${t.reply ? `<div class="reply green" ${expanded.has(t.uid) ? "" : "hidden"}><b>✓ Phản hồi của Team 3NF</b><p>${esc(t.reply)}</p></div>` : ""}
      ${
        !remote && $("moderate").checked
          ? `
        <form class="review">
          <label>Trạng thái thử nghiệm<select name="status">${states.map(([value, label]) => `<option value="${value}" ${value === status ? "selected" : ""}>${label}</option>`).join("")}</select></label>
          <label>Phản hồi thử nghiệm<textarea name="reply" rows="2" maxlength="500">${esc(t.reply)}</textarea></label>
          <button type="submit">Lưu bản demo</button>
        </form>`
          : ""
      }
    </article>`;
  }
  function render() {
    const rows = all();
    const count = (k) => rows.filter((t) => stateFor(t.status)[0] === k).length;
    const total = [rows.length, "Tổng góp ý", ""];
    const done = [count("completed"), "Đã hoàn thành", "green"];
    $("summary").innerHTML = numbers([
      total,
      done,
      [rows.reduce((sum, t) => sum + t.votes, 0), "Lượt ủng hộ", "cyan"],
    ]);
    $("stats").innerHTML = numbers([
      total,
      [count("pending"), "Chờ duyệt", "gold"],
      [count("review"), "Đang xem xét", "cyan"],
      done,
    ]);
    const term = simple($("search").value.trim());
    const filtered = rows.filter(
      (t) =>
        (!$("filter").value || $("filter").value === t.category) &&
        simple([t.authorName, t.topic, t.reply].join(" ")).includes(term),
    );
    $("statuses").innerHTML = [["", "Tất cả"], ...states]
      .map(
        ([k, label]) =>
          `<button data-status="${k}" aria-pressed="${active === k}">${label} <b>${filtered.filter((t) => !k || stateFor(t.status)[0] === k).length}</b></button>`,
      )
      .join("");
    const visible = filtered.filter((t) => !active || stateFor(t.status)[0] === active);
    const sort = $("sort").value;
    visible.sort(
      (a, b) =>
        (sort === "popular" && b.votes - a.votes) ||
        (new Date(b.createdAt) - new Date(a.createdAt)) * (sort === "old" ? -1 : 1),
    );
    $("entries").innerHTML =
      visible.map(card).join("") ||
      '<p class="box empty">Không có góp ý phù hợp. <button id="reset-filters">Xóa bộ lọc</button></p>';
    if ($("reset-filters"))
      $("reset-filters").onclick = () => {
        resetFilters();
        render();
      };
    $("entries")
      .querySelectorAll("article")
      .forEach((el, i) => {
        const t = visible[i];
        const voteButton = el.querySelector(".vote");
        voteButton.onclick = () => vote(t, voteButton);
        const toggle = el.querySelector(".toggle-reply");
        if (toggle)
          toggle.onclick = () => {
            const reply = el.querySelector(".reply");
            reply.hidden = !reply.hidden;
            toggle.textContent = reply.hidden ? "Xem phản hồi ⌄" : "Thu gọn phản hồi ⌃";
            toggle.setAttribute("aria-expanded", !reply.hidden);
            if (reply.hidden) expanded.delete(t.uid);
            else expanded.add(t.uid);
          };
        const review = el.querySelector(".review");
        if (review)
          review.onsubmit = (e) => {
            e.preventDefault();
            const update = {
              status: review.elements.status.value,
              reply: review.elements.reply.value.trim(),
            };
            if (!persist({ ...data, moderation: { ...data.moderation, [t.uid]: update } })) return;
            expanded.add(t.uid);
            render();
            toast("Đã lưu phản hồi mô phỏng trên trình duyệt.");
          };
      });
  }
  $("statuses").onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    active = btn.dataset.status;
    render();
    $("statuses").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  };
  $("search").oninput = render;
  $("filter").onchange = $("sort").onchange = $("moderate").onchange = render;
  $("restore").onclick = () => {
    if (!confirm("Khôi phục các thẻ mẫu và xóa thay đổi duyệt thử? Góp ý bạn đã viết vẫn được giữ.")) return;
    if (
      persist({
        ...data,
        moderation: {},
        votes: data.votes.filter((k) => !samples.some((t) => "local-" + t.id === k)),
      })
    ) {
      resetFilters();
      expanded.clear();
      render();
      toast("Đã khôi phục dữ liệu mẫu.");
    }
  };
  $("show-data").onclick = () => {
    const topicFeedbacks = all().map(
      ({ id, authorName, email, category, topic, status, votes, createdAt, reply }) => ({
        id,
        authorName,
        email,
        category,
        topic,
        status,
        votes,
        createdAt,
        reply,
      }),
    );
    $("data-dialog").querySelector("pre").textContent = JSON.stringify({ topicFeedbacks }, null, 2);
    $("data-dialog").showModal();
  };
  $("close-data").onclick = () => $("data-dialog").close();
  window.addEventListener("storage", (e) => {
    if (e.key === key) {
      data = read(key, initial);
      render();
    }
  });
  connect();
})();
