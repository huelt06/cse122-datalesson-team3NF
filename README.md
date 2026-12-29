# DataLesson

## Cách chạy trên VS Code
1. Giải nén, chọn File > Open Folder > thư mục `DataLesson`.
2. Cài tiện ích **Live Server** (VS Code sẽ gợi ý).
3. Chuột phải `index.html` > **Open with Live Server**.

## Cấu trúc
- `index.html`: trang chủ
- `html/teacher/`: các trang giảng viên
- `css/`: giao diện
- `js/teacher/`: xử lý
- `data/db.json`: dữ liệu mẫu

Dữ liệu chỉnh sửa được lưu trong localStorage (khóa `dl_teacher_db_v4`).
Sau khi sửa `db.json`, hãy xóa khóa này trong trình duyệt rồi tải lại trang.
