// Các tương tác bổ sung chỉ dành cho khu vực khách và học viên.
(() => {
  if (App.blocked) return;
  const { view, $ } = App;
  document.querySelector("header nav .active")?.setAttribute("aria-current", "page");
  const menu = $("account")?.querySelector("details");
  if (menu) {
    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target)) menu.open = false;
    });
    menu.addEventListener("keydown", (e) => {
      if (e.key === "Escape") menu.querySelector("summary").focus();
    });
  }
  if (view === "home") {
    const rows = [
      ["Văn A", "CNTT1"],
      ["Thị B", "CNTT1"],
      ["Văn C", "CNTT2"],
      ["Thị D", "CNTT2"],
      ["Văn E", "ANM1"],
    ];
    function filter() {
      const group = $("demo-class").value;
      const matches = rows.filter(([, c]) => c === group);
      const row = ([name, c]) =>
        `<span class="record ${group === c ? "keep" : "omit"}"><span>${name}</span><code>${c}</code></span>`;
      $("demo-source").innerHTML = rows.map(row).join("");
      $("demo-output").innerHTML = matches.map(row).join("");
      $("condition").textContent = "'" + group + "'";
      $("flow-count").innerHTML =
        `<span>✓ Giữ ${matches.length} dòng</span><span>× Loại ${rows.length - matches.length} dòng</span>`;
      const path = (y, keep) =>
        `<path d="M0 ${y} C24 ${y} 28 108 50 108" stroke="${keep ? "#0f9c81" : "#d08a91"}" ${keep ? "" : 'stroke-dasharray="4 4"'}/>`;
      $("paths").innerHTML =
        rows.map(([, c], i) => path(54 + i * 36, c === group)).join("") +
        matches
          .map((_, i) => {
            const y = 108 + (i + 1 - matches.length / 2) * 36;
            return `<path d="M72 108 C94 108 94 ${y} 120 ${y}" stroke="#0f9c81"/>`;
          })
          .join("");
    }
    $("demo-class").onchange = filter;
    filter();
  }
  if (view === "feedback") {
    const form = $("workspace").querySelector("form");
    const topic = form.elements.topic;
    const examples = [
      "Em muốn có ví dụ cách tách quan hệ nhiều – nhiều giữa sinh viên và môn học thành bảng đăng ký.",
      "Em muốn so sánh JOIN và LEFT JOIN khi có sinh viên chưa đăng ký môn học.",
      "Em muốn xem từng bước tính bao đóng và tìm khóa ứng viên từ tập phụ thuộc hàm.",
    ];
    topic.placeholder = "Bạn đang vướng ở đâu? Bạn muốn xem ví dụ nào?";
    topic.insertAdjacentHTML("afterend", '<span id="char-count"></span>');
    topic.setAttribute("aria-describedby", "char-count");
    const count = () => ($("char-count").textContent = topic.value.length + " / 500 ký tự · tối thiểu 5");
    topic.oninput = count;
    count();
    $("ideas")
      .querySelectorAll("button")
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            if (
              topic.value.trim() &&
              !examples.includes(topic.value) &&
              !confirm("Thay nội dung đã nhập bằng gợi ý này?")
            )
              return;
            form.elements.category.value = b.dataset.category;
            topic.value = examples[i];
            count();
            topic.focus();
          }),
      );
    const history = document.createElement("section");
    history.className = "panel proposals";
    const panel = form.parentElement;
    panel.querySelector("hr").remove();
    while (form.nextElementSibling) history.append(form.nextElementSibling);
    document.querySelector(".feedback-layout").after(history);
  }
  if (view === "student" && $("missions")) {
    const shortcuts = document.createElement("div");
    shortcuts.className = "route-list";
    document.querySelectorAll(".route a").forEach((a, i) => {
      const shortcut = document.createElement("a");
      shortcut.href = a.href;
      shortcut.textContent = i + 1 + ". " + a.getAttribute("aria-label");
      shortcuts.append(shortcut);
    });
    document.querySelector(".route").after(shortcuts);
    document.querySelector(".heading h1").textContent = "Chào " + App.me.fullName + "!";
    document.querySelector("#missions").setAttribute("aria-label", "Nhiệm vụ SQL");
    document.querySelectorAll("#learning table").forEach((t) => {
      const titles = [...t.querySelectorAll("th")].map((th) => th.textContent);
      t.querySelectorAll("tbody tr").forEach((r) =>
        [...r.cells].forEach((cell, i) => (cell.dataset.label = titles[i])),
      );
    });
  }
  if (view === "er") {
    const canvas = $("canvas-view"),
      paper = $("paper-size"),
      board = $("board"),
      button = $("fit");
    let fit = canvas.clientWidth < 800;
    function resize() {
      const ratio = Math.min(1, canvas.clientWidth / 800);
      button.hidden = ratio === 1;
      const scale = fit ? ratio : 1;
      paper.style.width = 800 * scale + "px";
      paper.style.height = 390 * scale + "px";
      board.style.transform = "scale(" + scale + ")";
      button.setAttribute("aria-pressed", String(fit));
      button.textContent = fit ? "Kích thước gốc" : "Vừa khung";
    }
    button.onclick = () => {
      fit = !fit;
      resize();
    };
    new ResizeObserver(resize).observe(canvas);
    resize();
    for (const [value, label] of [
      ["1–n", "Một – nhiều"],
      ["1–1", "Một – một"],
      ["n–m", "Nhiều – nhiều"],
    ]) {
      $("type")
        .querySelectorAll("option")
        .forEach((opt) => {
          if (opt.value === value) {
            opt.value = value;
            opt.textContent = value + " · " + label;
          }
        });
    }
  }
  if (view === "sql") {
    const stream = $("stream-container");
    function labelRows() {
      for (const row of stream.querySelectorAll(".stream-row--match,.stream-row--filtered")) {
        const keep = row.classList.contains("stream-row--match");
        const marker = document.createElement("span");
        marker.className = "stream-mark";
        marker.textContent = keep ? "✓" : "×";
        marker.setAttribute("role", "img");
        marker.setAttribute("aria-label", keep ? "Giữ dòng" : "Loại dòng");
        row.cells[0]?.prepend(marker);
      }
      for (const table of stream.querySelectorAll(".stream-table-wrap")) {
        table.tabIndex = 0;
        table.setAttribute("role", "region");
        table.setAttribute("aria-label", table.previousElementSibling?.textContent.trim() || "Bảng dữ liệu");
      }
    }
    new MutationObserver(labelRows).observe(stream, { childList: true });
    labelRows();
    $("btn-run-sql").addEventListener("click", () => {
      if (matchMedia("(max-width: 760px)").matches) $("feedback-banner").scrollIntoView({ block: "start" });
    });
  }
})();
