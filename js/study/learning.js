(() => {
  if (App.blocked) return;
  const {
    view,
    $,
    esc,
    link,
    url,
    params,
    db,
    me,
    notice,
    id,
    persist,
    badge,
    chapterActive,
    allowed,
    table,
    options,
    metrics,
  } = App;
  const main = document.querySelector("main");
  const published = (x) => x.status === "published" && chapterActive(x.chapterId);
  const types = { er: "Sơ đồ ER", sql: "SQL", normalization: "Chuẩn hóa" };
  const page = { er: "er", sql: "sql", normalization: "norm" };
  const available = db.exercises.filter((x) => x.status === "active" && chapterActive(x.chapterId));
  const own = db.submissions.filter((s) => s.studentId === me?.id);
  const exerciseOf = (s) => db.exercises.find((x) => x.id === s.exerciseId);
  const name = (s) => s.title || exerciseOf(s)?.title || "Bài tập";
  const lessonCards = (items) =>
    items
      .map(
        (x) =>
          `<details class="reading"><summary>${esc(x.title)}</summary><p>${esc(x.content)}</p></details>`,
      )
      .join("") || "<p>Chưa có bài giảng phù hợp.</p>";
  if (view === "home" && me) {
    const cta = main.querySelector(".hero .btn");
    cta.href = url(me.role);
    cta.textContent = "Vào bảng điều khiển →";
  }
  if (view === "preview") {
    main.insertAdjacentHTML(
      "beforeend",
      '<section class="panel narrow"><h2>Bài giảng công khai</h2>' +
        lessonCards(db.lessons.filter((l) => published(l) && l.isPublic)) +
        "<hr>" +
        link("feedback", "Đề xuất chủ đề →") +
        "</section>",
    );
  }
  if (view === "library") {
    $("library").innerHTML =
      `<section class="panel narrow"><h2>Đọc bài giảng</h2><div class="actions library-filter"><input id="keyword" type="search" aria-label="Tìm bài giảng" placeholder="Tìm tên hoặc nội dung…"><select id="chapter" aria-label="Lọc chương">${options([["", "Tất cả chương"], ...db.chapters.filter((c) => chapterActive(c.id)).map((c) => [c.id, c.title])])}</select></div><div id="readings"></div><hr><h2>Schema đã xuất bản</h2>${
        db.schemaBlueprints
          .filter(published)
          .map(
            (x) =>
              `<details class="reading"><summary>${esc(x.title)}</summary><pre>${esc(x.fields)}\n${esc(x.relations)}</pre></details>`,
          )
          .join("") || "<p>Chưa có schema.</p>"
      }</section>`;
    function filter() {
      const q = $("keyword").value.toLowerCase().trim();
      $("readings").innerHTML = lessonCards(
        db.lessons.filter(
          (l) =>
            published(l) &&
            (!$("chapter").value || l.chapterId === +$("chapter").value) &&
            (l.title + " " + l.content).toLowerCase().includes(q),
        ),
      );
    }
    $("keyword").value = params.get("q") || "";
    $("keyword").oninput = $("chapter").onchange = filter;
    filter();
  }
  if (view === "student") {
    if (!allowed(db.courses[0])) {
      main.innerHTML =
        "<section class='panel'><h1>Khóa học chưa mở cho lớp của bạn</h1><p>Kiểm tra lớp trong hồ sơ hoặc liên hệ giảng viên.</p>" +
        link("home") +
        "</section>";
      return;
    }
    const stats = Object.entries(types).map(([key, label]) => {
      const results = own.filter(
        (s) => (s.type || exerciseOf(s)?.type) === key && ["passed", "failed"].includes(s.status),
      );
      return [
        label + " · điểm cao nhất",
        results.length ? Math.max(...results.map((s) => s.score)) + "/10" : "—",
      ];
    });
    $("learning").innerHTML =
      metrics([...stats, ["Bài đang mở", available.length]]) +
      `<section class="panel"><h2>Bài tập đang mở</h2>${table(
        ["Nhiệm vụ", "Dạng", "Tiến độ", ""],
        available.map((x) => {
          const last = own.find((s) => s.exerciseId === x.id && s.status !== "archived");
          return [
            esc(x.title),
            esc(x.normalForm || types[x.type]),
            last ? badge(last.status) : "Chưa làm",
            `<a href="${url(page[x.type])}?exercise=${x.id}">Làm bài →</a>`,
          ];
        }),
      )}</section><section class="panel"><h2>Kết quả và phản hồi</h2>${table(
        ["Bài nộp", "Trạng thái", "Điểm", "Phản hồi"],
        own
          .filter((s) => !["archived", "draft"].includes(s.status))
          .map((s) => [esc(name(s)), badge(s.status), s.score ?? "—", esc(s.feedback)]),
      )}</section>`;
  }
  App.record = (title, type, chapterId, body, correct) => {
    const previous = own.find((s) => s.automatic && s.title === title);
    if (previous?.status === "passed" && !correct) return;
    const s = previous || { id: id(db.submissions), studentId: me.id, automatic: true };
    Object.assign(s, {
      title,
      type,
      chapterId,
      body,
      submittedAt: new Date().toISOString(),
      score: correct ? 10 : 0,
      status: correct ? "passed" : "failed",
      feedback: correct ? "Chấm tự động · Chính xác" : "Kiểm tra lại kết quả và thử lại.",
    });
    if (!previous) {
      db.submissions.unshift(s);
      own.unshift(s);
    }
    persist();
  };
  if (!["norm", "er", "sql"].includes(view)) return;
  const tasks = available.filter((x) => page[x.type] === view);
  if (!tasks.length) return;
  const chosen = tasks.find((x) => x.id === Number(params.get("exercise"))) || tasks[0];
  const box = document.createElement("section");
  box.className = "panel handin";
  main.append(box);
  box.innerHTML = `<h2>Bài tập thực hành</h2><p>Bài nộp chỉ lưu trên trình duyệt này.</p><form class="fields"><label>Đề bài<select id="paper">${options(
    tasks.map((x) => [x.id, x.title]),
    chosen.id,
  )}</select></label><p id="question"></p><label>${view === "er" ? "Ghi chú · sơ đồ hiện tại sẽ được đính kèm" : "Bài làm"}<textarea rows="5" maxlength="6000" id="solution" ${view === "er" ? "" : "required"}></textarea></label><div class="actions">${view === "sql" ? '<button type="button" class="soft" id="copy-sql">Lấy từ trình soạn SQL</button>' : ""}<button id="draft" type="button" class="soft">Lưu nháp</button><button id="send">Nộp bài mẫu</button><button class="soft" id="withdraw" type="button">Hủy bài nộp</button></div></form><div id="response" role="status"></div>`;
  let task, current;
  function choose() {
    task = tasks.find((t) => t.id === +$("paper").value);
    current = own.find((s) => s.exerciseId === task.id);
    $("question").textContent = task.prompt;
    $("solution").value = current?.text ?? current?.body ?? "";
    $("withdraw").disabled = current?.status !== "pending";
    $("send").disabled = $("draft").disabled = current?.status === "pending";
    $("response").innerHTML = current
      ? badge(current.status) +
        " " +
        esc(current.feedback) +
        (current.score != null ? " · " + current.score + "/10" : "") +
        (["passed", "failed"].includes(current.status)
          ? "<p>Đáp án tham khảo · " + esc(task.answer) + "</p>"
          : "")
      : "";
  }
  $("paper").onchange = choose;
  choose();
  function submit(status) {
    const text = $("solution").value.trim();
    let body = text;
    if (view === "er") {
      const diagram = App.diagram();
      if (status === "pending" && !diagram.edges.length) return notice("Hãy nối ít nhất hai bảng.", true);
      body =
        diagram.tables.map((t) => t.join(" · ")).join("\n") +
        "\n" +
        diagram.edges
          .map(([a, b, t]) => diagram.tables[a][0] + " " + t + " " + diagram.tables[b][0])
          .join("\n") +
        "\n" +
        text;
      localStorage.setItem(App.userKey("quest.erd"), JSON.stringify(diagram));
    }
    if (!body && status === "pending") return notice("Hãy nhập bài làm.", true);
    if (current?.status === "pending" && status !== "cancelled")
      return notice("Hãy hủy bài đang chờ trước khi nộp lại.", true);
    if (!current || !["draft", "pending"].includes(current.status)) {
      current = { id: id(db.submissions), exerciseId: task.id, studentId: me.id, score: null, feedback: "" };
      db.submissions.unshift(current);
      own.unshift(current);
    }
    Object.assign(current, { body, text, status, submittedAt: new Date().toISOString() });
    if (persist("Đã cập nhật bài làm.")) choose();
  }
  $("draft").onclick = () => submit("draft");
  $("withdraw").onclick = () => submit("cancelled");
  box.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    submit("pending");
  };
  if ($("copy-sql")) $("copy-sql").onclick = () => ($("solution").value = $("sql-input").value);
  if (params.has("exercise")) {
    if (view === "sql") {
      document.querySelector(".lab-heading").before(box);
      document.querySelector(".adventure").hidden = true;
      $("btn-submit-sql").hidden = true;
      $("btn-hint-sql").hidden = true;
    } else main.querySelector(".heading").after(box);
  }
})();
