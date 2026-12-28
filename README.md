# CSE122 - BTL22: DataLesson (Nhóm 3NF)

DataLesson – Hệ thống hỗ trợ giảng dạy và học tập môn Cơ sở dữ liệu giúp giảng viên xây dựng học liệu trực quan (bài giảng về ER, chuẩn hóa, bộ bài tập SQL) và giúp sinh viên thực hành sinh động: vẽ ER diagram tương tác, viết và chạy thử truy vấn SQL trong SQL Playground trên dữ liệu giả lập, làm bài tập chuẩn hóa các dạng chuẩn. Sản phẩm tập trung phát triển frontend nhiều trang, nhiều vai trò, dữ liệu qua mock API.

## Quản lý tiến độ

- **Bảng Trello (Observer):** https://trello.com/invite/b/6b16e59f848c0346db5f3ddc/ATTI5ff4dd05543ed2619100af46f8525eaa7A593131/cse122-btl22-datalesson

## Thành viên nhóm

- **SV1 (Nhóm trưởng):** Nguyễn Thị Tâm
- **SV2:** Phạm Thị Trang
- **SV3:** Lê Thị Huế

## Phân hệ Giảng viên (branch `feature/teacher`)

Thư mục: `pages/teacher/`, `js/teacher-*.js`, `css/teacher.css`.

| Task | Trang | Script | Chức năng |
| --- | --- | --- | --- |
| TASK-10 | `teacher-schema-builder.html` | `teacher-schema-builder.js` | Xây schema mẫu |
| TASK-11 | `teacher-exercise-build.html` | `teacher-exercise-build.js` | Tạo bài tập |
| TASK-12 | `teacher-grading.html` | `teacher-grading.js` | Chấm bài |
| TASK-13 | `teacher-dashboard.html` | `teacher-dashboard.js` | Bảng điều khiển giảng viên |
| TASK-14 | `teacher-class-analysis.html` | `teacher-class-analysis.js` | Báo cáo phân tích lớp |

Dùng chung: `js/data.js` (mock data), `js/common.js` (tiện ích), `css/input.css`.

### Chi tiết từng task

Dùng chung cho mọi task: `js/data.js` (mock API), `js/common.js`, `css/teacher.css`.

- Trang: `pages/teacher/teacher-dashboard.html`
- Script: `js/teacher-dashboard.js`
- Mục tiêu: tổng quan lớp học, bài tập, bài nộp; điều hướng tới các chức năng khác.
- Trạng thái: [ ] Giao diện  [ ] Mock data  [ ] Kiểm thử

#### TASK-10 - Xây schema mẫu
- Trang: `pages/teacher/teacher-schema-builder.html`
- Script: `js/teacher-schema-builder.js`
- Mục tiêu: giảng viên tạo schema (bảng, cột, khóa) làm dữ liệu mẫu cho bài tập.
- Trạng thái: [ ] Giao diện  [ ] Mock data  [ ] Kiểm thử

#### TASK-11 - Tạo bài tập
- Trang: `pages/teacher/teacher-exercise-build.html`
- Script: `js/teacher-exercise-build.js`
- Mục tiêu: soạn đề SQL/ER/chuẩn hóa, gắn schema, đáp án và thang điểm.
- Trạng thái: [ ] Giao diện  [ ] Mock data  [ ] Kiểm thử

#### TASK-12 - Chấm bài
- Trang: `pages/teacher/teacher-grading.html`
- Script: `js/teacher-grading.js`
- Mục tiêu: xem bài nộp của sinh viên, chấm điểm và nhận xét.
- Trạng thái: [ ] Giao diện  [ ] Mock data  [ ] Kiểm thử

#### TASK-14 - Báo cáo phân tích lớp
- Trang: `pages/teacher/teacher-class-analysis.html`
- Script: `js/teacher-class-analysis.js`
- Mục tiêu: thống kê điểm, tỉ lệ hoàn thành và lỗi thường gặp của lớp.
- Trạng thái: [ ] Giao diện  [ ] Mock data  [ ] Kiểm thử
