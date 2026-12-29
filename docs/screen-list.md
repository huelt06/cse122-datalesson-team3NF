# Bảng kiểm kê màn hình — DataLesson (CSE122 · BTL-22)

- **Học phần:** Phát triển ứng dụng Web cơ bản (`CSE122`)
- **Đề tài:** `BTL-22` — DataLesson (Hệ thống hỗ trợ giảng dạy và học tập môn Cơ sở dữ liệu)
- **Nhóm thực hiện:** Team 3NF (3 sinh viên: `SV1`, `SV2`, `SV3`)
- **Kho mã nguồn:** `cse122-datalesson-team3NF`
- **Kiến trúc:** Frontend nhiều trang, nhiều vai trò, dữ liệu qua mock API (`db.json` + `assets/data/sql-sample.json` / `LocalStorage`)
- **Quy chuẩn giao diện:** Áp dụng Design System trong `css/style.css` và `css/responsive.css` với hệ màu ngữ nghĩa CSDL (`Primary Blue`, `Action Cyan`, `PK Gold`, `FK Violet`, `Match Green`, `Filtered Red`, `Warning Amber`) và cặp font `Inter` + `Fira Code`.

> **Ghi chú thống nhất phân công so với đề gốc:** Bảng kiểm kê khởi tạo ở đầu đề xếp `teacher-dashboard.html` cho `SV3`, trong khi Mục 15 giao toàn bộ vai trò Giảng viên cho `SV2` và Admin + tích hợp bố cục cho `SV3`. Tài liệu này áp dụng **Mục 15**: giao cả 5 màn hình Giảng viên cho **`SV2`**; **`SV3`** phụ trách 3 màn hình Admin, các màn hình dùng chung, khung bố cục/điều hướng và hỗ trợ SVG/Canvas cho ER Editor.

---

## 1. Danh sách 16 màn hình nền tảng bắt buộc (Mục 08)

| # | Vai trò | Mục tiêu & Nhiệm vụ chính | Màn hình | Đường dẫn tệp | CRUD / Trạng thái chính | Nguồn dữ liệu | Phụ trách | Video OBS dự kiến | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | Khách | Giới thiệu khóa học, 4 mô-đun trực quan và lối vào 4 vai trò | Trang chủ | `index.html` | `R` | Tĩnh + liên kết mẫu `sql-sample.json` | SV1 | `SV1-01-index.mp4` | Code nền xong (chờ PR/OBS) |
| 2 | Khách | Xem trước bài giảng chuẩn hóa công khai kèm ví dụ minh họa | Xem thử bài giảng | `pages/visitor/visitor-lesson-preview.html` | `R` | `db.json` → `lessons`, `chapters` (`isPublic: true`) | SV1 | `SV1-02-visitor-lesson-preview.mp4` | Chưa làm |
| 3 | Khách | Đề xuất chủ đề ER/SQL/chuẩn hóa cần bổ sung, theo dõi phản hồi | Góp ý chủ đề | `pages/visitor/visitor-topic-feedback.html` | `C/R` — Đang chờ / Đã duyệt / Bị từ chối | `db.json` → `topicFeedbacks` | SV1 | `SV1-03-visitor-topic-feedback.mp4` | Chưa làm |
| 4 | Sinh viên | Theo dõi tiến độ module, điểm bài nộp và truy cập nhanh công cụ | Bảng điều khiển SV | `pages/student/student-dashboard.html` | `R` | `db.json` → `courses`, `chapters`, `submissions` + `LocalStorage` | SV1 | `SV1-04-student-dashboard.mp4` | Chưa làm |
| 5 | Sinh viên | Kéo–thả thực thể, kẻ quan hệ `1–n`, `n–m` trên SVG/Canvas, lưu bản vẽ | ER Diagram Editor | `pages/student/student-er-diagram-editor.html` | `C/R/U` — Lưu / Lưu nháp | `db.json` → `schemaBlueprints`, `submissions` + `LocalStorage` | SV1 (+ SV3 hỗ trợ SVG) | `SV1-05-student-er-diagram-editor.mp4` | Chưa làm |
| 6 | Sinh viên | Viết và chạy `SELECT` / `JOIN` / `GROUP BY`, xem luồng lọc xanh–đỏ và lịch sử | SQL Playground | `pages/student/student-sql-playground.html` | `C/R` — Thành công / Lỗi / Đang làm / Đã đạt | `assets/data/sql-sample.json` + `db.json` → `sqlQueries` / `LocalStorage` | SV1 | `SV1-06-student-sql-playground.mp4` | Code nền xong (chờ nối `api.js`, PR/OBS) |
| 7 | Sinh viên | Giải bài `1NF → 2NF → 3NF/BCNF`, mô phỏng tách bảng tiến/lùi có giải thích | Bài tập chuẩn hóa | `pages/student/student-normalization-exercise.html` | `C/R/U` — Nháp / Đã nộp / Đang chờ / Đạt / Chưa đạt | `db.json` → `exercises`, `submissions` | SV1 | `SV1-07-student-normalization-exercise.mp4` | Chưa làm |
| 8 | Sinh viên | Duyệt/đọc bài giảng, ôn thuật ngữ bằng flashcard và đố nhanh đếm ngược | Thư viện bài giảng | `pages/student/student-lesson-library.html` | `R` (Tìm kiếm, lọc chương) | `db.json` → `chapters`, `lessons` | SV1 | `SV1-08-student-lesson-library.mp4` | Chưa làm |
| 9 | Giảng viên | Tổng quan lớp học, số bài chờ chấm và mức độ thực hành ER/SQL | Bảng điều khiển GV | `pages/teacher/teacher-dashboard.html` | `R` | `db.json` → `courses`, `exercises`, `submissions`, `users` | SV2 | `SV2-01-teacher-dashboard.mp4` | Chưa làm |
| 10 | Giảng viên | Dựng bảng, khóa chính/ngoại (`PK`/`FK`) và quan hệ cho học liệu mẫu | Xây schema mẫu | `pages/teacher/teacher-schema-builder.html` | `C/R/U` — Bản nháp / Đã xuất bản / Đã lưu trữ | `db.json` → `schemaBlueprints`, `chapters` | SV2 | `SV2-02-teacher-schema-builder.mp4` | Chưa làm |
| 11 | Giảng viên | Tạo, sửa, lọc dạng chuẩn và vô hiệu hóa bài tập SQL / chuẩn hóa kèm đáp án | Xây bài tập | `pages/teacher/teacher-exercise-build.html` | `C/R/U/D` — Hoạt động / Vô hiệu hóa | `db.json` → `exercises`, `chapters` | SV2 | `SV2-03-teacher-exercise-build.mp4` | Chưa làm |
| 12 | Giảng viên | Duyệt bài nộp ER/chuẩn hóa, nhập điểm và phản hồi lỗi thiết kế | Chấm bài | `pages/teacher/teacher-grading.html` | `R/U` — Đang chờ / Đạt / Chưa đạt / Bị từ chối / Đã lưu trữ | `db.json` → `submissions`, `exercises`, `users` | SV2 | `SV2-04-teacher-grading.mp4` | Chưa làm |
| 13 | Giảng viên | Báo cáo năng lực ER/SQL/chuẩn hóa theo chương và heatmap tiến độ lớp | Phân tích lớp | `pages/teacher/teacher-class-analysis.html` | `R` | `db.json` → `submissions`, `sqlQueries`, `users`, `chapters` | SV2 | `SV2-05-teacher-class-analysis.mp4` | Chưa làm |
| 14 | Quản trị viên | Tổng quan số lượng tài khoản, khóa học, bài giảng và hoạt động hệ thống | Bảng điều khiển Admin | `pages/admin/admin-dashboard.html` | `R` | `db.json` → tổng hợp các thực thể | SV3 | `SV3-01-admin-dashboard.mp4` | Code xong (chờ PR/OBS) |
| 15 | Quản trị viên | Tạo, sửa, tìm kiếm, phân quyền và vô hiệu hóa tài khoản SV/GV | Quản lý người dùng | `pages/admin/admin-user-management.html` | `C/R/U/D` — Đang hoạt động / Vô hiệu hóa | `db.json` → `users` | SV3 | `SV3-02-admin-user-management.mp4` | Code xong (chờ PR/OBS) |
| 16 | Quản trị viên | Cấu hình khóa học, chương học, quyền truy cập và dataset mẫu | Cấu hình khóa học | `pages/admin/admin-course-config.html` | `C/R/U` — Đang hoạt động / Đã đóng (khóa học) / Đã lưu trữ (chương) | `db.json` → `courses`, `chapters`, `lessons` + `sql-sample.json` + `LocalStorage` | SV3 | `SV3-03-admin-course-config.mp4` | Code xong (chờ PR/OBS) |

---

## 2. Màn hình dùng chung (`pages/shared/` — SV3 dựng khung)

> Triển khai ưu tiên nhóm xác thực & lỗi trước (`login.html`, `register.html`, `403.html`, `404.html`), các trang còn lại hoàn thiện đồng bộ trên khung `.app-shell`.

| # | Màn hình | Đường dẫn tệp | Chức năng chính | CRUD / Trạng thái | Phụ trách | Video OBS dự kiến | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: | :--- | :--- |
| 17 | Đăng nhập | `pages/shared/login.html` | Đăng nhập giả lập theo vai trò SV/GV/Admin, điều hướng đúng dashboard | `R` — Lỗi / Thành công | SV3 | `SV3-04-login.mp4` | Code xong (chờ PR/OBS) |
| 18 | Đăng ký | `pages/shared/register.html` | Tạo tài khoản sinh viên mới, kiểm tra hợp lệ email và mật khẩu | `C` — Lỗi / Thành công | SV3 | `SV3-05-register.mp4` | Code xong (chờ PR/OBS) |
| 19 | Quên mật khẩu | `pages/shared/forgot-password.html` | Biểu mẫu yêu cầu khôi phục mật khẩu mô phỏng | `C` — Đang chờ / Thành công | SV3 | `SV3-06-forgot-password.mp4` | Code xong (chờ PR/OBS) |
| 20 | Hồ sơ cá nhân | `pages/shared/profile.html` | Xem và cập nhật thông tin cá nhân, lớp học | `R/U` — Đang lưu / Thành công | SV3 | `SV3-07-profile.mp4` | Code xong (chờ PR/OBS) |
| 21 | Cài đặt | `pages/shared/settings.html` | Tùy chọn hiển thị, thông báo, đặt lại dữ liệu mẫu `LocalStorage` | `R/U` — Thành công | SV3 | `SV3-08-settings.mp4` | Code xong (chờ PR/OBS) |
| 22 | Thông báo | `pages/shared/notifications.html` | Danh sách thông báo bài nộp, điểm và phản hồi chủ đề | `R/U` — Chưa đọc / Đã đọc | SV3 | `SV3-09-notifications.mp4` | Code xong (chờ PR/OBS) |
| 23 | Không có quyền | `pages/shared/403.html` | Trang báo lỗi 403 khi truy cập sai vai trò, nút quay về dashboard | `R` | SV3 | `SV3-10-403.mp4` | Code xong (chờ PR/OBS) |
| 24 | Không tìm thấy | `pages/shared/404.html` | Trang báo lỗi 404 kèm liên kết quay lại trang chủ | `R` | SV3 | `SV3-11-404.mp4` | Code xong (chờ PR/OBS) |

---

## 3. Ánh xạ 4 điểm nhấn truyền đạt kiến thức trực quan (Mục 11)

| Điểm nhấn sáng tạo | Màn hình tương ứng | Cách thể hiện trực quan | Trạng thái |
| :--- | :--- | :--- | :--- |
| ER diagram kéo–thả (`SVG`/`Canvas`) | `pages/student/student-er-diagram-editor.html` | Kéo thực thể lên canvas, kẻ quan hệ, chọn tỉ số bản số `1–n`, `n–m`, tô màu `PK`/`FK` | Chưa làm |
| SQL Playground với dataset giả lập | `pages/student/student-sql-playground.html` | Chạy `SELECT`/`JOIN`/`GROUP BY` trên 4 bảng `sql-sample.json`, phễu lọc dòng xanh (khớp) / đỏ (bị loại), giải thích từng mệnh đề | Code nền xong |
| Mô phỏng chuẩn hóa từng bước | `pages/student/student-normalization-exercise.html` | Tách quan hệ `1NF → 2NF → 3NF/BCNF` có nút tiến/lùi, tô màu thuộc tính phụ thuộc và lý do tách | Chưa làm |
| Flashcard & đố nhanh khái niệm | `pages/student/student-lesson-library.html` | Thẻ lật thuật ngữ (khóa, bao đóng, phụ thuộc hàm, bản số) kèm minigame trắc nghiệm đếm ngược | Chưa làm |

---

## 4. Bao phủ trạng thái bắt buộc (Mục 07)

Tất cả lớp badge trạng thái đã khai báo thống nhất trong `css/style.css` và ánh xạ tại `STATUS_MAP` trong `js/main.js`:

| Trạng thái | Mã trong `db.json` / `main.js` | Lớp CSS | Ví dụ màn hình áp dụng |
| :--- | :--- | :--- | :--- |
| Đang tải | `loading` | `.badge-loading` / `.state-box--loading` | Mọi màn hình khi gọi mock API |
| Rỗng | — | `.state-box--empty` | Lịch sử SQL trống, danh sách lọc 0 kết quả |
| Thành công / Đạt / Hoàn thành | `success`, `passed`, `completed`, `active`, `published`, `approved` | `.badge-success` | SQL Playground, Chấm bài, Quản lý người dùng |
| Lỗi / Chưa đạt / Bị từ chối | `error`, `failed`, `rejected` | `.badge-danger` / `.state-box--error` | Lỗi cú pháp SQL, bài nộp bị trả lại, góp ý bị từ chối |
| Đang chờ | `pending` | `.badge-pending` | Bài nộp chờ chấm, góp ý chủ đề chờ duyệt |
| Vô hiệu hóa / Lưu trữ / Đã hủy | `disabled`, `archived`, `cancelled` | `.badge-disabled` | Khóa học cũ, tài khoản bị khóa, bài tập vô hiệu hóa |
| Bản nháp | `draft` | `.badge-info` | Bài giảng/schema/bài nộp đang soạn |

---

## 5. Trách nhiệm chéo & Quy tắc nhánh Git / Trello (Mục 15–17)

- **SV1:** Khách + Sinh viên; ER Editor và SQL Playground (JS/DOM); responsive các trang học tập.
- **SV2:** Toàn bộ 5 màn hình Giảng viên; xây schema mẫu, bài tập, chấm điểm; `js/api.js` và dữ liệu `db.json`; review PR.
- **SV3:** Quản trị viên + màn hình dùng chung; tích hợp khung bố cục/điều hướng/Design System; hỗ trợ SVG/Canvas cho ER Editor; kiểm tra bao phủ trạng thái, nhất quán toàn dự án và phát hành.
- **Quy trình bắt buộc:** Task Trello → nhánh `feature/<ten-tinh-nang>` → code + commit Conventional (`feat:`, `fix:`, `style:`, `refactor:`, `docs:`) → PR → review → merge `dev` → test → merge `main`.
- **Thứ tự theo dõi PR / OBS:** Mỗi khi một màn hình được merge vào `dev`, cập nhật trạng thái trong Bảng 1/Bảng 2 và dán link PR + file video OBS tương ứng lên thẻ Trello.

---

## 6. Định nghĩa hoàn thành cho từng màn hình (Mục 07)

Mỗi màn hình chỉ chuyển sang **`Hoàn thành`** trên Trello và trong tài liệu này khi đạt đủ 11 tiêu chí:

- [ ] Có bản mô phỏng Figma/Canva (lưu link tại `design/figma-link.txt`, ảnh tại `design/mockups/`).
- [ ] HTML ngữ nghĩa chuẩn (`header`, `nav`, `main`, `section`, `h1 → h2 → h3`, `label`).
- [ ] CSS hoàn chỉnh dùng lại token trong `css/style.css` + Responsive (`1440px`, `768px`, `375px`).
- [ ] Tương tác JavaScript hoạt động thực tế (tìm kiếm, lọc, CRUD mô phỏng hoặc công cụ trực quan).
- [ ] Kiểm tra hợp lệ biểu mẫu và báo lỗi rõ bằng `DataLesson.setFieldError`.
- [ ] Nối dữ liệu mock API (`db.json` / `sql-sample.json` / fallback `LocalStorage`).
- [ ] Có trạng thái tải, rỗng và lỗi khi hợp lý (`.state-box`).
- [ ] Khả năng tiếp cận cơ bản (skip link, focus rõ, `aria-*`, `Escape` đóng menu/sidebar).
- [ ] Đã tạo Pull Request, được review và merge vào nhánh `dev`.
- [ ] Đã quay video OBS giảng giải (lộ mặt + giọng, mở mockup, mở code, sửa nóng 1 thay đổi nhỏ, commit và làm lại thao tác).
- [ ] Đã cập nhật `README.md`, `docs/screen-list.md` và `docs/ai-usage-report.md` (nếu có dùng AI).

---

## 7. Hạng mục tùy chọn nâng cao (Không bắt buộc trong MVP — Mục 12)

Chỉ triển khai sau khi hoàn tất toàn bộ 16 màn hình nền tảng và video OBS:

- **AI-1:** AI SQL Generator (mô phỏng quy tắc từ khóa tiếng Việt → `SELECT`/`JOIN`/`GROUP BY`).
- **AI-2:** AI Schema Normalizer (tính bao đóng, gợi ý khóa chính và tách `1NF → 3NF/BCNF`).
- **AI-3:** AI ER/Schema Review (rà soát thiếu khóa, quan hệ thừa, sai bản số).