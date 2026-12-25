(() => {
  const { view, $, esc, db, me, id, persist, table, badge, field, values, notice } = App;
  const root = $("workspace");
  if (!root) return;
  const panel = (body) => (root.innerHTML = '<section class="panel narrow">' + body + "</section>");
  const email = (value) => field("email", "Email", value, "email", 'required maxlength="120"');
  function form(content, button, submit, extra = "") {
    panel(`<form class="fields">${content}<button>${button}</button></form>${extra}`);
    root.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target;
      form.querySelector("button").disabled = true;
      try {
        await submit(values(form), form);
      } catch {
        notice("Không thể xử lý. Hãy mở qua localhost hoặc kiểm tra quyền lưu trữ.", true);
      } finally {
        form.querySelector("button").disabled = false;
      }
    };
  }
  if (view === "feedback") {
    const items = db.topicFeedbacks;
    form(
      field("authorName", "Họ tên", me?.fullName) +
        email(me?.email) +
        field(
          "category",
          "Chủ đề",
          "",
          ["ER", "SQL", "Chuẩn hóa"].map((x) => [x, x]),
        ) +
        field("topic", "Nội dung đề xuất", "", "area", "required minlength=5 maxlength=500"),
      "Gửi góp ý",
      (data) => {
        const topic = {
          ...data,
          id: id(db.topicFeedbacks),
          status: "pending",
          createdAt: new Date().toISOString(),
          userId: me?.id,
        };
        db.topicFeedbacks.unshift(topic);
        if (persist()) {
          location.reload();
        }
      },
      "<hr><h2>Góp ý trên thiết bị này</h2>" +
        table(
          ["Nhóm", "Đề xuất", "Trạng thái"],
          items.map((t) => [esc(t.category), esc(t.topic), badge(t.status)]),
        ),
    );
  }
})();
