/* Ban sao db.json dung khi mo truc tiep qua file:// (fetch bi chan). */
window.DATALESSON_FALLBACK_DB = {
  "users": [
    { "id": 1, "fullName": "Quản trị hệ thống", "email": "admin@datalesson.edu.vn", "role": "admin", "className": null, "status": "active", "createdAt": "2026-12-01T08:00:00Z" },
    { "id": 2, "fullName": "TS. Nguyễn Minh Quân", "email": "quan.nm@datalesson.edu.vn", "role": "teacher", "className": null, "status": "active", "createdAt": "2026-12-01T08:05:00Z" },
    { "id": 3, "fullName": "Nguyễn Văn A", "email": "a.nv@sv.edu.vn", "role": "student", "className": "CNTT1", "status": "active", "createdAt": "2026-12-02T09:00:00Z" },
    { "id": 4, "fullName": "Trần Thị B", "email": "b.tt@sv.edu.vn", "role": "student", "className": "CNTT1", "status": "active", "createdAt": "2026-12-02T09:10:00Z" },
    { "id": 5, "fullName": "Lê Văn C", "email": "c.lv@sv.edu.vn", "role": "student", "className": "CNTT2", "status": "disabled", "createdAt": "2026-12-02T09:20:00Z" },
    { "id": 6, "fullName": "Phạm Thị D", "email": "d.pt@sv.edu.vn", "role": "student", "className": "CNTT2", "status": "active", "createdAt": "2026-12-02T09:30:00Z" },
    { "id": 7, "fullName": "Hoàng Văn E", "email": "e.hv@sv.edu.vn", "role": "student", "className": "ANM1", "status": "active", "createdAt": "2026-12-02T09:40:00Z" },
    { "id": 8, "fullName": "Đỗ Minh Khoa", "email": "khoa.dm@sv.edu.vn", "role": "student", "className": "CNTT1", "status": "active", "createdAt": "2026-12-03T08:00:00Z" },
    { "id": 9, "fullName": "Vũ Thu Hà", "email": "ha.vt@sv.edu.vn", "role": "student", "className": "CNTT1", "status": "active", "createdAt": "2026-12-03T08:10:00Z" },
    { "id": 10, "fullName": "Bùi Quốc Bảo", "email": "bao.bq@sv.edu.vn", "role": "student", "className": "CNTT1", "status": "active", "createdAt": "2026-12-03T08:20:00Z" },
    { "id": 11, "fullName": "Ngô Lan Anh", "email": "anh.nl@sv.edu.vn", "role": "student", "className": "CNTT2", "status": "active", "createdAt": "2026-12-03T08:30:00Z" },
    { "id": 12, "fullName": "Dương Hải Đăng", "email": "dang.dh@sv.edu.vn", "role": "student", "className": "CNTT2", "status": "active", "createdAt": "2026-12-03T08:40:00Z" },
    { "id": 13, "fullName": "Lý Gia Hân", "email": "han.lg@sv.edu.vn", "role": "student", "className": "CNTT2", "status": "active", "createdAt": "2026-12-03T08:50:00Z" },
    { "id": 14, "fullName": "Trịnh Tuấn Kiệt", "email": "kiet.tt@sv.edu.vn", "role": "student", "className": "ANM1", "status": "active", "createdAt": "2026-12-03T09:00:00Z" },
    { "id": 15, "fullName": "Mai Thảo Vy", "email": "vy.mt@sv.edu.vn", "role": "student", "className": "ANM1", "status": "active", "createdAt": "2026-12-03T09:10:00Z" }
  ],
  "courses": [
    { "id": 1, "code": "CSE201", "title": "Cơ sở dữ liệu", "credits": 3, "teacherId": 2, "status": "active", "createdAt": "2026-12-01T10:00:00Z" },
    { "id": 2, "code": "CSE204", "title": "Hệ quản trị CSDL", "credits": 3, "teacherId": 2, "status": "active", "createdAt": "2026-12-01T10:05:00Z" },
    { "id": 3, "code": "CSE206", "title": "Thiết kế mô hình ER", "credits": 2, "teacherId": 2, "status": "active", "createdAt": "2026-12-01T10:10:00Z" },
    { "id": 4, "code": "CSE209", "title": "Thực hành SQL cơ bản", "credits": 2, "teacherId": 2, "status": "active", "createdAt": "2026-12-01T10:15:00Z" },
    { "id": 5, "code": "CSE215", "title": "Chuyên đề chuẩn hóa (Cũ)", "credits": 2, "teacherId": 2, "status": "archived", "createdAt": "2026-11-15T10:00:00Z" }
  ],
  "chapters": [
    { "id": 1, "courseId": 1, "order": 1, "title": "Mô hình Thực thể – Quan hệ (ER)", "status": "active" },
    { "id": 2, "courseId": 1, "order": 2, "title": "Mô hình dữ liệu quan hệ & Khóa", "status": "active" },
    { "id": 3, "courseId": 1, "order": 3, "title": "Phụ thuộc hàm & Bao đóng", "status": "active" },
    { "id": 4, "courseId": 1, "order": 4, "title": "Chuẩn hóa 1NF, 2NF, 3NF và BCNF", "status": "active" },
    { "id": 5, "courseId": 1, "order": 5, "title": "Ngôn ngữ truy vấn SQL", "status": "active" }
  ],
  "lessons": [
    { "id": 1, "chapterId": 1, "title": "Thực thể, thuộc tính và tỉ số bản số", "type": "interactive", "durationMin": 25, "isPublic": true, "status": "published" },
    { "id": 2, "chapterId": 2, "title": "Chuyển lược đồ ER sang quan hệ", "type": "theory", "durationMin": 20, "isPublic": false, "status": "published" },
    { "id": 3, "chapterId": 3, "title": "Tìm bao đóng thuộc tính và khóa ứng viên", "type": "flashcard", "durationMin": 15, "isPublic": false, "status": "published" },
    { "id": 4, "chapterId": 4, "title": "Phân rã bảo toàn thông tin về 3NF", "type": "interactive", "durationMin": 30, "isPublic": true, "status": "published" },
    { "id": 5, "chapterId": 5, "title": "SELECT, JOIN và GROUP BY thực chiến", "type": "interactive", "durationMin": 35, "isPublic": false, "status": "draft" }
  ],
  "schemaBlueprints": [
    {
      "id": 1,
      "chapterId": 1,
      "title": "Quản lý thư viện",
      "description": "Mô hình thư viện gồm độc giả, sách và phiếu mượn; mỗi phiếu mượn ứng với một độc giả và một cuốn sách.",
      "entities": ["DocGia", "Sach", "PhieuMuon"],
      "createdBy": 2,
      "status": "published",
      "updatedAt": "2026-12-10T14:00:00Z",
      "tables": [
        {
          "name": "DocGia",
          "columns": [
            { "name": "maDocGia", "type": "INT", "pk": true, "fk": null },
            { "name": "hoTen", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "email", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "lop", "type": "VARCHAR(20)", "pk": false, "fk": null }
          ]
        },
        {
          "name": "Sach",
          "columns": [
            { "name": "maSach", "type": "INT", "pk": true, "fk": null },
            { "name": "tenSach", "type": "VARCHAR(150)", "pk": false, "fk": null },
            { "name": "tacGia", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "soLuong", "type": "INT", "pk": false, "fk": null }
          ]
        },
        {
          "name": "PhieuMuon",
          "columns": [
            { "name": "maPM", "type": "INT", "pk": true, "fk": null },
            { "name": "maDocGia", "type": "INT", "pk": false, "fk": { "table": "DocGia", "column": "maDocGia" } },
            { "name": "maSach", "type": "INT", "pk": false, "fk": { "table": "Sach", "column": "maSach" } },
            { "name": "ngayMuon", "type": "DATE", "pk": false, "fk": null },
            { "name": "ngayTra", "type": "DATE", "pk": false, "fk": null }
          ]
        }
      ]
    },
    {
      "id": 2,
      "chapterId": 1,
      "title": "Quản lý sinh viên – học phần",
      "description": "Lược đồ chuẩn hóa cho đăng ký học phần: sinh viên, học phần, lượt đăng ký và điểm.",
      "entities": ["Student", "Course", "Enrollment", "Grade"],
      "createdBy": 2,
      "status": "published",
      "updatedAt": "2026-12-11T09:00:00Z",
      "tables": [
        {
          "name": "Student",
          "columns": [
            { "name": "id", "type": "INT", "pk": true, "fk": null },
            { "name": "name", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "class", "type": "VARCHAR(20)", "pk": false, "fk": null },
            { "name": "gpa", "type": "FLOAT", "pk": false, "fk": null }
          ]
        },
        {
          "name": "Course",
          "columns": [
            { "name": "id", "type": "INT", "pk": true, "fk": null },
            { "name": "title", "type": "VARCHAR(150)", "pk": false, "fk": null },
            { "name": "credits", "type": "INT", "pk": false, "fk": null }
          ]
        },
        {
          "name": "Enrollment",
          "columns": [
            { "name": "id", "type": "INT", "pk": true, "fk": null },
            { "name": "studentId", "type": "INT", "pk": false, "fk": { "table": "Student", "column": "id" } },
            { "name": "courseId", "type": "INT", "pk": false, "fk": { "table": "Course", "column": "id" } }
          ]
        },
        {
          "name": "Grade",
          "columns": [
            { "name": "id", "type": "INT", "pk": true, "fk": null },
            { "name": "enrollmentId", "type": "INT", "pk": false, "fk": { "table": "Enrollment", "column": "id" } },
            { "name": "score", "type": "FLOAT", "pk": false, "fk": null }
          ]
        }
      ]
    },
    {
      "id": 3,
      "chapterId": 2,
      "title": "Bán hàng minimarket",
      "description": "Mô hình bán hàng có nhà cung cấp, sản phẩm và hóa đơn. Bảng ChiTietHoaDon minh họa khóa chính tổ hợp kiêm khóa ngoại.",
      "entities": ["NhaCungCap", "SanPham", "HoaDon", "ChiTietHoaDon"],
      "createdBy": 2,
      "status": "published",
      "updatedAt": "2026-12-12T10:30:00Z",
      "tables": [
        {
          "name": "NhaCungCap",
          "columns": [
            { "name": "maNCC", "type": "INT", "pk": true, "fk": null },
            { "name": "tenNCC", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "dienThoai", "type": "VARCHAR(15)", "pk": false, "fk": null }
          ]
        },
        {
          "name": "SanPham",
          "columns": [
            { "name": "maSP", "type": "INT", "pk": true, "fk": null },
            { "name": "tenSP", "type": "VARCHAR(150)", "pk": false, "fk": null },
            { "name": "giaBan", "type": "DECIMAL(10,2)", "pk": false, "fk": null },
            { "name": "maNCC", "type": "INT", "pk": false, "fk": { "table": "NhaCungCap", "column": "maNCC" } }
          ]
        },
        {
          "name": "HoaDon",
          "columns": [
            { "name": "maHD", "type": "INT", "pk": true, "fk": null },
            { "name": "ngayLap", "type": "DATE", "pk": false, "fk": null },
            { "name": "maNV", "type": "INT", "pk": false, "fk": null }
          ]
        },
        {
          "name": "ChiTietHoaDon",
          "columns": [
            { "name": "maHD", "type": "INT", "pk": true, "fk": { "table": "HoaDon", "column": "maHD" } },
            { "name": "maSP", "type": "INT", "pk": true, "fk": { "table": "SanPham", "column": "maSP" } },
            { "name": "soLuong", "type": "INT", "pk": false, "fk": null },
            { "name": "donGia", "type": "DECIMAL(10,2)", "pk": false, "fk": null }
          ]
        }
      ]
    },
    {
      "id": 4,
      "chapterId": 4,
      "title": "Đặt phòng khách sạn",
      "description": "Bản nháp mô hình đặt phòng: khách hàng, phòng và phiếu đặt phòng.",
      "entities": ["KhachHang", "Phong", "DatPhong"],
      "createdBy": 2,
      "status": "draft",
      "updatedAt": "2026-12-14T16:00:00Z",
      "tables": [
        {
          "name": "KhachHang",
          "columns": [
            { "name": "maKH", "type": "INT", "pk": true, "fk": null },
            { "name": "hoTen", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "sdt", "type": "VARCHAR(15)", "pk": false, "fk": null }
          ]
        },
        {
          "name": "Phong",
          "columns": [
            { "name": "maPhong", "type": "INT", "pk": true, "fk": null },
            { "name": "loaiPhong", "type": "VARCHAR(50)", "pk": false, "fk": null },
            { "name": "gia", "type": "DECIMAL(10,2)", "pk": false, "fk": null }
          ]
        },
        {
          "name": "DatPhong",
          "columns": [
            { "name": "maDP", "type": "INT", "pk": true, "fk": null },
            { "name": "maKH", "type": "INT", "pk": false, "fk": { "table": "KhachHang", "column": "maKH" } },
            { "name": "maPhong", "type": "INT", "pk": false, "fk": { "table": "Phong", "column": "maPhong" } },
            { "name": "ngayNhan", "type": "DATE", "pk": false, "fk": null },
            { "name": "ngayTra", "type": "DATE", "pk": false, "fk": null }
          ]
        }
      ]
    },
    {
      "id": 5,
      "chapterId": 5,
      "title": "Quản lý nhân sự (Bản cũ)",
      "description": "Mô hình nhân sự – phòng ban của học kỳ trước, đã được lưu trữ.",
      "entities": ["PhongBan", "NhanVien"],
      "createdBy": 2,
      "status": "archived",
      "updatedAt": "2026-11-20T08:00:00Z",
      "tables": [
        {
          "name": "PhongBan",
          "columns": [
            { "name": "maPB", "type": "INT", "pk": true, "fk": null },
            { "name": "tenPB", "type": "VARCHAR(100)", "pk": false, "fk": null }
          ]
        },
        {
          "name": "NhanVien",
          "columns": [
            { "name": "maNV", "type": "INT", "pk": true, "fk": null },
            { "name": "hoTen", "type": "VARCHAR(100)", "pk": false, "fk": null },
            { "name": "maPB", "type": "INT", "pk": false, "fk": { "table": "PhongBan", "column": "maPB" } }
          ]
        }
      ]
    }
  ],
  "sqlQueries": [
    { "id": 1, "userId": 3, "sql": "SELECT * FROM students;", "rowCount": 5, "status": "success", "executedAt": "2026-12-18T10:00:00Z" },
    { "id": 2, "userId": 3, "sql": "SELECT name, gpa FROM students WHERE gpa >= 3.4;", "rowCount": 3, "status": "success", "executedAt": "2026-12-18T10:05:00Z" },
    { "id": 3, "userId": 4, "sql": "SELECT s.name, g.score FROM students s JOIN enrollments e ON s.id = e.studentId JOIN grades g ON e.id = g.enrollmentId;", "rowCount": 5, "status": "success", "executedAt": "2026-12-18T11:10:00Z" },
    { "id": 4, "userId": 3, "sql": "SELECT class, COUNT(*) AS total FROM students GROUP BY class;", "rowCount": 3, "status": "success", "executedAt": "2026-12-19T08:30:00Z" },
    { "id": 5, "userId": 5, "sql": "SELEC * FROM grades;", "rowCount": 0, "status": "error", "executedAt": "2026-12-19T09:00:00Z" },
    { "id": 6, "userId": 6, "sql": "SELECT class, AVG(gpa) FROM students GROUP BY class;", "rowCount": 3, "status": "success", "executedAt": "2026-12-19T09:10:00Z" },
    { "id": 7, "userId": 6, "sql": "SELECT * FROM courses WHERE credits = 3;", "rowCount": 3, "status": "success", "executedAt": "2026-12-19T09:20:00Z" },
    { "id": 8, "userId": 7, "sql": "SELEC name FROM students;", "rowCount": 0, "status": "error", "executedAt": "2026-12-19T10:00:00Z" },
    { "id": 9, "userId": 7, "sql": "SELECT name, gpa FROM students ORDER BY gpa DESC LIMIT 3;", "rowCount": 3, "status": "success", "executedAt": "2026-12-19T10:05:00Z" },
    { "id": 10, "userId": 8, "sql": "SELECT s.name, c.title FROM students s JOIN enrollments e ON s.id = e.studentId JOIN courses c ON c.id = e.courseId WHERE c.id = 101;", "rowCount": 3, "status": "success", "executedAt": "2026-12-20T08:40:00Z" },
    { "id": 11, "userId": 8, "sql": "SELECT * FROM students WHERE class = 'CNTT1';", "rowCount": 2, "status": "success", "executedAt": "2026-12-20T08:45:00Z" },
    { "id": 12, "userId": 9, "sql": "SELECT s.name, g.score FROM students s JOIN enrollments e ON s.id = e.studentId JOIN grades g ON e.id = g.enrollmentId ORDER BY g.score DESC;", "rowCount": 5, "status": "success", "executedAt": "2026-12-20T09:30:00Z" },
    { "id": 13, "userId": 10, "sql": "SELECT class, COUNT(*) AS total FROM students GROUP BY class;", "rowCount": 3, "status": "success", "executedAt": "2026-12-20T11:00:00Z" },
    { "id": 14, "userId": 10, "sql": "SELECT * FROM grades WHERE score > ;", "rowCount": 0, "status": "error", "executedAt": "2026-12-20T11:05:00Z" },
    { "id": 15, "userId": 11, "sql": "SELECT s.name, c.title, g.score FROM students s JOIN enrollments e ON s.id = e.studentId JOIN courses c ON c.id = e.courseId JOIN grades g ON e.id = g.enrollmentId;", "rowCount": 5, "status": "success", "executedAt": "2026-12-21T10:15:00Z" },
    { "id": 16, "userId": 12, "sql": "SELECT AVG(gpa) FROM students WHERE class = 'CNTT2';", "rowCount": 1, "status": "success", "executedAt": "2026-12-21T14:20:00Z" },
    { "id": 17, "userId": 13, "sql": "SELECT * FROM courses;", "rowCount": 5, "status": "success", "executedAt": "2026-12-22T08:10:00Z" },
    { "id": 18, "userId": 14, "sql": "SELECT name FROM students WHERE gpa >= 3.5;", "rowCount": 2, "status": "success", "executedAt": "2026-12-22T09:50:00Z" },
    { "id": 19, "userId": 15, "sql": "SELECT c.title, COUNT(e.id) AS soSV FROM courses c LEFT JOIN enrollments e ON c.id = e.courseId GROUP BY c.id;", "rowCount": 5, "status": "success", "executedAt": "2026-12-22T15:30:00Z" },
    { "id": 20, "userId": 15, "sql": "UPDATE students SET gpa = 4.0;", "rowCount": 0, "status": "error", "executedAt": "2026-12-22T15:35:00Z" },
    { "id": 21, "userId": 3, "sql": "SELECT * FROM enrollments;", "rowCount": 5, "status": "success", "executedAt": "2026-12-23T08:05:00Z" }
  ],
  "exercises": [
    {
      "id": 1,
      "chapterId": 1,
      "type": "er",
      "normalForm": null,
      "title": "Vẽ ER quản lý mượn trả sách thư viện",
      "difficulty": "medium",
      "maxScore": 10,
      "status": "active",
      "description": "Từ mô tả nghiệp vụ thư viện, hãy xác định thực thể, thuộc tính, khóa chính và tỉ số bản số cho quan hệ Độc giả – Phiếu mượn – Sách.",
      "solution": "Thực thể: DocGia(maDocGia, hoTen, email), Sach(maSach, tenSach, tacGia, namXB), PhieuMuon(maPM, ngayMuon, ngayTra). Quan hệ: DocGia 1–n PhieuMuon; PhieuMuon n–n Sach (tách thành CT_PhieuMuon).",
      "createdAt": "2026-12-05T08:00:00Z",
      "updatedAt": "2026-12-10T14:00:00Z"
    },
    {
      "id": 2,
      "chapterId": 4,
      "type": "normalization",
      "normalForm": "2NF",
      "title": "Loại bỏ phụ thuộc bộ phận khỏi bảng HoaDonChiTiet",
      "difficulty": "easy",
      "maxScore": 10,
      "status": "active",
      "description": "Bảng HoaDonChiTiet(maHD, maSP, tenSP, donGia, soLuong) có phụ thuộc bộ phận maSP → tenSP, donGia. Hãy phân rã lược đồ về dạng chuẩn 2NF.",
      "solution": "Tách thành: SanPham(maSP, tenSP, donGia) và HoaDonChiTiet(maHD, maSP, soLuong), khóa chính của HoaDonChiTiet là (maHD, maSP).",
      "createdAt": "2026-12-05T08:15:00Z",
      "updatedAt": "2026-12-11T09:00:00Z"
    },
    {
      "id": 3,
      "chapterId": 4,
      "type": "normalization",
      "normalForm": "3NF",
      "title": "Chuẩn hóa lược đồ DangKyHoc về 3NF",
      "difficulty": "medium",
      "maxScore": 10,
      "status": "active",
      "description": "DangKyHoc(maSV, maMH, tenMH, soTC, maGV, tenGV) có các phụ thuộc bắc cầu maMH → tenMH, soTC và maGV → tenGV. Hãy phân rã về 3NF và giải thích lý do tách.",
      "solution": "DangKy(maSV, maMH, maGV), MonHoc(maMH, tenMH, soTC), GiangVien(maGV, tenGV). Khóa chính của DangKy là (maSV, maMH).",
      "createdAt": "2026-12-05T08:30:00Z",
      "updatedAt": "2026-12-11T09:10:00Z"
    },
    {
      "id": 4,
      "chapterId": 4,
      "type": "normalization",
      "normalForm": "BCNF",
      "title": "Kiểm tra và tách bảng về dạng chuẩn BCNF",
      "difficulty": "hard",
      "maxScore": 10,
      "status": "active",
      "description": "Cho quan hệ LichDay(maGV, maMH, phongHoc) với các phụ thuộc hàm maGV → phongHoc và (maGV, maMH) → phongHoc. Kiểm tra BCNF và tách bảng nếu cần.",
      "solution": "maGV không phải siêu khóa nên LichDay chưa đạt BCNF. Tách thành GiangVien_Phong(maGV, phongHoc) và PhanCong(maGV, maMH).",
      "createdAt": "2026-12-05T08:45:00Z",
      "updatedAt": "2026-12-11T09:20:00Z"
    },
    {
      "id": 5,
      "chapterId": 5,
      "type": "sql",
      "normalForm": null,
      "title": "Truy vấn điểm trung bình theo từng lớp (JOIN + GROUP BY)",
      "difficulty": "medium",
      "maxScore": 10,
      "status": "disabled",
      "description": "Viết truy vấn nối bảng students, enrollments, grades để tính điểm trung bình của từng lớp.",
      "solution": "SELECT s.class, AVG(g.score) AS diem_tb FROM students s JOIN enrollments e ON s.id = e.studentId JOIN grades g ON e.id = g.enrollmentId GROUP BY s.class;",
      "createdAt": "2026-12-06T08:00:00Z",
      "updatedAt": "2026-12-12T15:00:00Z"
    },
    {
      "id": 6,
      "chapterId": 5,
      "type": "sql",
      "normalForm": null,
      "title": "Truy vấn TOP sinh viên GPA cao nhất (ORDER BY + LIMIT)",
      "difficulty": "easy",
      "maxScore": 10,
      "status": "active",
      "description": "Liệt kê 3 sinh viên có điểm GPA cao nhất gồm id, name, class, gpa; sắp xếp giảm dần theo gpa và chỉ lấy 3 dòng đầu.",
      "solution": "SELECT id, name, class, gpa FROM students ORDER BY gpa DESC LIMIT 3;",
      "createdAt": "2026-12-06T08:20:00Z",
      "updatedAt": "2026-12-15T09:00:00Z"
    },
    {
      "id": 7,
      "chapterId": 2,
      "type": "er",
      "normalForm": null,
      "title": "Chuyển lược đồ ER thư viện sang mô hình quan hệ",
      "difficulty": "medium",
      "maxScore": 10,
      "status": "active",
      "description": "Từ lược đồ ER gồm DocGia, Sach, PhieuMuon với quan hệ n–n giữa Phiếu mượn và Sách, hãy chuyển sang các bảng quan hệ và chỉ rõ PK, FK.",
      "solution": "DocGia(maDocGia PK, hoTen), Sach(maSach PK, tenSach), PhieuMuon(maPM PK, maDocGia FK, ngayMuon), CT_PhieuMuon(maPM FK, maSach FK, soLuong) với khóa chính (maPM, maSach).",
      "createdAt": "2026-12-06T08:40:00Z",
      "updatedAt": "2026-12-13T10:00:00Z"
    },
    {
      "id": 8,
      "chapterId": 4,
      "type": "normalization",
      "normalForm": "1NF",
      "title": "Đưa bảng điểm danh nhiều giá trị về dạng chuẩn 1NF",
      "difficulty": "easy",
      "maxScore": 10,
      "status": "active",
      "description": "Bảng DiemDanh(maSV, hoTen, danhSachMon) chứa nhiều mã môn học trong cùng một ô. Hãy đưa lược đồ về dạng chuẩn 1NF.",
      "solution": "Tách mỗi môn thành một dòng: DiemDanh(maSV, maMon) với khóa chính (maSV, maMon); thông tin hoTen đưa về bảng SinhVien(maSV, hoTen).",
      "createdAt": "2026-12-06T09:00:00Z",
      "updatedAt": "2026-12-13T10:30:00Z"
    },
    {
      "id": 9,
      "chapterId": 3,
      "type": "normalization",
      "normalForm": null,
      "title": "Tìm khóa ứng viên và bao đóng thuộc tính",
      "difficulty": "medium",
      "maxScore": 10,
      "status": "active",
      "description": "Cho R(A, B, C, D) với tập phụ thuộc hàm F = {A → B, BC → D}. Tìm tất cả khóa ứng viên của R và tính bao đóng A+.",
      "solution": "A+ = {A, B}. Khóa ứng viên duy nhất là AC vì AC+ = {A, B, C, D} và không có tập con thực sự nào của AC là khóa.",
      "createdAt": "2026-12-06T09:20:00Z",
      "updatedAt": "2026-12-13T11:00:00Z"
    }
  ],
  "submissions": [
    { "id": 1, "exerciseId": 1, "studentId": 3, "status": "pending", "score": null, "feedback": "", "content": "Thực thể: DocGia(maDocGia, hoTen, email), Sach(maSach, tenSach, tacGia), PhieuMuon(maPM, ngayMuon, ngayTra).\nQuan hệ: DocGia 1–n PhieuMuon; PhieuMuon n–n Sach (qua bảng CT_PhieuMuon).", "submittedAt": "2026-12-20T14:00:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 2, "exerciseId": 2, "studentId": 3, "status": "passed", "score": 9.0, "feedback": "Tách khóa bộ phận rõ ràng, đúng 2NF.", "content": "SanPham(maSP PK, tenSP, donGia)\nHoaDonChiTiet(maHD, maSP, soLuong) — khóa chính (maHD, maSP).\nGiải thích: tenSP và donGia chỉ phụ thuộc maSP nên tách sang bảng SanPham để loại bỏ phụ thuộc bộ phận.", "submittedAt": "2026-12-19T16:20:00Z", "gradedAt": "2026-12-19T18:00:00Z", "gradedBy": 2 },
    { "id": 3, "exerciseId": 3, "studentId": 4, "status": "failed", "score": 5.5, "feedback": "Còn phụ thuộc bắc cầu MaGV -> TenGV.", "content": "Tách thành DangKy(maSV, maMH, maGV, tenGV) và MonHoc(maMH, tenMH, soTC).\nGiải thích: tenMH và soTC phụ thuộc maMH nên tách sang MonHoc.", "submittedAt": "2026-12-19T17:00:00Z", "gradedAt": "2026-12-19T18:30:00Z", "gradedBy": 2 },
    { "id": 4, "exerciseId": 1, "studentId": 4, "status": "rejected", "score": 0, "feedback": "Thiếu bản số và chưa gán khóa chính cho thực thể.", "content": "Gồm các bảng DocGia, Sach và PhieuMuon có nối với nhau.", "submittedAt": "2026-12-20T09:15:00Z", "gradedAt": "2026-12-20T10:00:00Z", "gradedBy": 2 },
    { "id": 5, "exerciseId": 4, "studentId": 5, "status": "archived", "score": 8.0, "feedback": "Bài nộp kỳ trước đã lưu trữ.", "content": "GiangVien_Phong(maGV PK, phongHoc)\nPhanCong(maGV PK, maMH) — khóa chính (maGV, maMH).", "submittedAt": "2026-11-30T20:00:00Z", "gradedAt": "2026-12-01T09:00:00Z", "gradedBy": 2 },
    { "id": 6, "exerciseId": 3, "studentId": 6, "status": "passed", "score": 8.5, "feedback": "Phân rã đủ 3 bảng, giải thích được phụ thuộc bắc cầu.", "content": "DangKyHoc tách thành:\nDangKy(maSV, maMH, maGV)\nMonHoc(maMH, tenMH, soTC)\nGiangVien(maGV, tenGV)\nDo tenMH, soTC phụ thuộc maMH và tenGV phụ thuộc maGV nên tách để khử phụ thuộc bắc cầu.", "submittedAt": "2026-12-21T09:00:00Z", "gradedAt": "2026-12-21T15:00:00Z", "gradedBy": 2 },
    { "id": 7, "exerciseId": 1, "studentId": 6, "status": "passed", "score": 8.0, "feedback": "Đủ 3 thực thể và bản số 1–n; nên ghi rõ thuộc tính khóa.", "content": "DocGia(maDocGia, hoTen, email) 1–n PhieuMuon(maPM, ngayMuon, ngayTra).\nSach(maSach, tenSach, tacGia) n–n PhieuMuon.", "submittedAt": "2026-12-18T10:00:00Z", "gradedAt": "2026-12-18T16:00:00Z", "gradedBy": 2 },
    { "id": 8, "exerciseId": 6, "studentId": 3, "status": "passed", "score": 10, "feedback": "Truy vấn đúng cú pháp, dùng ORDER BY DESC và LIMIT 3 chuẩn.", "content": "SELECT id, name, class, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;", "submittedAt": "2026-12-22T08:30:00Z", "gradedAt": "2026-12-22T10:00:00Z", "gradedBy": 2 },
    { "id": 9, "exerciseId": 6, "studentId": 4, "status": "passed", "score": 9.0, "feedback": "Đúng kết quả; nên thêm cột phụ khi sắp xếp để kết quả ổn định.", "content": "SELECT id, name, class, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;", "submittedAt": "2026-12-22T08:45:00Z", "gradedAt": "2026-12-22T10:05:00Z", "gradedBy": 2 },
    { "id": 10, "exerciseId": 6, "studentId": 8, "status": "pending", "score": null, "feedback": "", "content": "SELECT id, name, class, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;", "submittedAt": "2026-12-23T14:10:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 11, "exerciseId": 2, "studentId": 8, "status": "failed", "score": 5.0, "feedback": "Chỉ tách bảng mà chưa xác định khóa chính cho bảng mới.", "content": "Tách thành 2 bảng HoaDon(maHD, ngayLap) và ChiTiet(maSP, tenSP, donGia, soLuong).", "submittedAt": "2026-12-19T09:30:00Z", "gradedAt": "2026-12-19T20:00:00Z", "gradedBy": 2 },
    { "id": 12, "exerciseId": 1, "studentId": 9, "status": "pending", "score": null, "feedback": "", "content": "DocGia(maDocGia PK, hoTen, email, lop) 1–n PhieuMuon(maPM PK, ngayMuon, ngayTra).\nSach(maSach PK, tenSach, tacGia, soLuong) n–n PhieuMuon.", "submittedAt": "2026-12-23T15:20:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 13, "exerciseId": 7, "studentId": 9, "status": "passed", "score": 8.5, "feedback": "Chuyển đúng 4 bảng, xác định PK/FK đầy đủ.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM FK, maSach FK, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T11:00:00Z", "gradedAt": "2026-12-20T17:30:00Z", "gradedBy": 2 },
    { "id": 14, "exerciseId": 9, "studentId": 9, "status": "passed", "score": 9.0, "feedback": "Tìm đúng khóa AC và bao đóng A+ = {A, B}.", "content": "A+ = {A, B}\nBC+ = {B, C, D}\nAC+ = {A, B, C, D} → AC là khóa ứng viên duy nhất vì A+ và C+ đều không chứa toàn bộ thuộc tính.", "submittedAt": "2026-12-21T09:00:00Z", "gradedAt": "2026-12-21T14:00:00Z", "gradedBy": 2 },
    { "id": 15, "exerciseId": 8, "studentId": 9, "status": "passed", "score": 8.0, "feedback": "Đã tách đúng mỗi môn một dòng, khóa chính (maSV, maMon).", "content": "SinhVien(maSV PK, hoTen)\nDiemDanh(maSV FK, maMon) — khóa chính (maSV, maMon).", "submittedAt": "2026-12-18T15:00:00Z", "gradedAt": "2026-12-18T19:00:00Z", "gradedBy": 2 },
    { "id": 16, "exerciseId": 9, "studentId": 10, "status": "failed", "score": 4.5, "feedback": "Sai bao đóng A+: thiếu B do bỏ qua A → B.", "content": "A+ = {A}\nKhóa ứng viên: A, C.\nKết luận: A là khóa vì xuất hiện ở vế trái của phụ thuộc hàm.", "submittedAt": "2026-12-21T10:30:00Z", "gradedAt": "2026-12-21T16:00:00Z", "gradedBy": 2 },
    { "id": 17, "exerciseId": 1, "studentId": 10, "status": "pending", "score": null, "feedback": "", "content": "DocGia(maDocGia, hoTen) 1–n PhieuMuon(maPM, maDocGia, maSach, ngayMuon).\nSach(maSach, tenSach, tacGia).", "submittedAt": "2026-12-23T16:05:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 18, "exerciseId": 7, "studentId": 10, "status": "passed", "score": 7.5, "feedback": "Đủ bảng nhưng thiếu khóa ngoại của bảng trung gian.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM, maSach, soLuong).", "submittedAt": "2026-12-20T13:00:00Z", "gradedAt": "2026-12-20T18:00:00Z", "gradedBy": 2 },
    { "id": 19, "exerciseId": 6, "studentId": 10, "status": "failed", "score": 6.0, "feedback": "Dùng LIMIT nhưng quên ORDER BY nên kết quả không ổn định.", "content": "SELECT id, name, class, gpa\nFROM students\nLIMIT 3;", "submittedAt": "2026-12-22T09:10:00Z", "gradedAt": "2026-12-22T11:00:00Z", "gradedBy": 2 },
    { "id": 20, "exerciseId": 3, "studentId": 11, "status": "passed", "score": 9.0, "feedback": "Phân rã chuẩn 3NF, chỉ rõ nguồn gốc phụ thuộc bắc cầu.", "content": "DangKy(maSV, maMH, maGV)\nMonHoc(maMH, tenMH, soTC)\nGiangVien(maGV, tenGV)\nGiải thích: maMH → tenMH, soTC và maGV → tenGV là phụ thuộc bắc cầu nên tách thành 2 bảng riêng.", "submittedAt": "2026-12-21T08:00:00Z", "gradedAt": "2026-12-21T15:30:00Z", "gradedBy": 2 },
    { "id": 21, "exerciseId": 2, "studentId": 11, "status": "passed", "score": 8.5, "feedback": "Tách SanPham và HoaDonChiTiet đúng 2NF.", "content": "SanPham(maSP PK, tenSP, donGia)\nHoaDonChiTiet(maHD, maSP, soLuong) — khóa chính (maHD, maSP).", "submittedAt": "2026-12-19T10:00:00Z", "gradedAt": "2026-12-19T19:00:00Z", "gradedBy": 2 },
    { "id": 22, "exerciseId": 6, "studentId": 11, "status": "passed", "score": 8.0, "feedback": "Sắp xếp và giới hạn đúng; nên dùng AS để đặt tên cột rõ hơn.", "content": "SELECT id, name, class, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;", "submittedAt": "2026-12-22T09:40:00Z", "gradedAt": "2026-12-22T11:10:00Z", "gradedBy": 2 },
    { "id": 23, "exerciseId": 7, "studentId": 11, "status": "passed", "score": 9.0, "feedback": "Chuyển đổi ER → quan hệ chính xác, ghi rõ bản số.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM FK, maSach FK, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T14:00:00Z", "gradedAt": "2026-12-20T18:30:00Z", "gradedBy": 2 },
    { "id": 24, "exerciseId": 4, "studentId": 12, "status": "failed", "score": 5.0, "feedback": "Chưa kiểm tra điều kiện BCNF cho phụ thuộc maGV → phongHoc.", "content": "LichDay(maGV, maMH, phongHoc) đã đạt BCNF vì mọi thuộc tính đều nằm trong khóa.", "submittedAt": "2026-12-22T15:00:00Z", "gradedAt": "2026-12-23T08:30:00Z", "gradedBy": 2 },
    { "id": 25, "exerciseId": 8, "studentId": 12, "status": "passed", "score": 7.5, "feedback": "Đạt 1NF; nên chuẩn hóa thêm phần thông tin sinh viên trùng lặp.", "content": "DiemDanh(maSV, maMon, hoTen) với khóa chính (maSV, maMon).", "submittedAt": "2026-12-18T16:00:00Z", "gradedAt": "2026-12-18T20:00:00Z", "gradedBy": 2 },
    { "id": 26, "exerciseId": 6, "studentId": 12, "status": "pending", "score": null, "feedback": "", "content": "SELECT name, gpa\nFROM students;", "submittedAt": "2026-12-23T17:00:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 27, "exerciseId": 3, "studentId": 13, "status": "failed", "score": 6.5, "feedback": "Còn phụ thuộc bắc cầu giữa maMH và tenMH ở bảng DangKy.", "content": "DangKy(maSV, maMH, maGV, tenMH)\nMonHoc(maMH, tenMH, soTC)\nGiangVien(maGV, tenGV).", "submittedAt": "2026-12-21T16:00:00Z", "gradedAt": "2026-12-22T08:00:00Z", "gradedBy": 2 },
    { "id": 28, "exerciseId": 2, "studentId": 13, "status": "passed", "score": 8.0, "feedback": "Tách bảng đúng; giải thích phụ thuộc bộ phận chưa thật rõ.", "content": "SanPham(maSP PK, tenSP, donGia)\nHoaDonChiTiet(maHD, maSP, soLuong) — PK (maHD, maSP).", "submittedAt": "2026-12-19T11:30:00Z", "gradedAt": "2026-12-19T19:30:00Z", "gradedBy": 2 },
    { "id": 29, "exerciseId": 8, "studentId": 13, "status": "passed", "score": 8.5, "feedback": "Đưa về 1NF đúng, bảng SinhVien tách riêng hợp lý.", "content": "SinhVien(maSV PK, hoTen)\nDiemDanh(maSV FK, maMon) — PK (maSV, maMon).", "submittedAt": "2026-12-18T17:00:00Z", "gradedAt": "2026-12-18T20:30:00Z", "gradedBy": 2 },
    { "id": 30, "exerciseId": 9, "studentId": 7, "status": "passed", "score": 8.5, "feedback": "Xác định đúng khóa ứng viên AC; trình bày bao đóng rõ ràng.", "content": "A+ = {A, B}\nAC+ = {A, B, C, D}\nKhóa ứng viên: AC.", "submittedAt": "2026-12-21T11:00:00Z", "gradedAt": "2026-12-21T17:00:00Z", "gradedBy": 2 },
    { "id": 31, "exerciseId": 1, "studentId": 7, "status": "passed", "score": 7.0, "feedback": "Đúng thực thể chính, còn thiếu thuộc tính ngayTra của Phiếu mượn.", "content": "DocGia(maDocGia, hoTen) 1–n PhieuMuon(maPM, ngayMuon).\nSach(maSach, tenSach, tacGia) n–n PhieuMuon.", "submittedAt": "2026-12-18T09:00:00Z", "gradedAt": "2026-12-18T15:00:00Z", "gradedBy": 2 },
    { "id": 32, "exerciseId": 6, "studentId": 7, "status": "pending", "score": null, "feedback": "", "content": "SELECT id, name, gpa\nFROM students\nORDER BY gpa DESC;", "submittedAt": "2026-12-23T18:20:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 33, "exerciseId": 7, "studentId": 14, "status": "passed", "score": 8.0, "feedback": "Chuyển đúng bảng trung gian n–n; ghi rõ khóa chính tổ hợp.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM, maSach, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T15:00:00Z", "gradedAt": "2026-12-20T19:00:00Z", "gradedBy": 2 },
    { "id": 34, "exerciseId": 3, "studentId": 14, "status": "failed", "score": 5.5, "feedback": "Chưa tách bảng GiangVien nên vẫn lặp tenGV.", "content": "DangKy(maSV, maMH, maGV, tenGV)\nMonHoc(maMH, tenMH, soTC).", "submittedAt": "2026-12-22T10:00:00Z", "gradedAt": "2026-12-22T14:00:00Z", "gradedBy": 2 },
    { "id": 35, "exerciseId": 1, "studentId": 14, "status": "rejected", "score": 2.0, "feedback": "Bài làm không xác định được khóa chính, sơ đồ thiếu thực thể Sách.", "content": "Chỉ vẽ hai bảng DocGia và PhieuMuon nối với nhau bằng một đường thẳng.", "submittedAt": "2026-12-19T08:00:00Z", "gradedAt": "2026-12-19T12:00:00Z", "gradedBy": 2 },
    { "id": 36, "exerciseId": 9, "studentId": 15, "status": "passed", "score": 9.5, "feedback": "Tính bao đóng chính xác, lập luận khóa ứng viên chặt chẽ.", "content": "A+ = {A, B}\nBC+ = {B, C, D}\nAC+ = {A, B, C, D} → AC là khóa ứng viên duy nhất.", "submittedAt": "2026-12-21T13:00:00Z", "gradedAt": "2026-12-21T17:30:00Z", "gradedBy": 2 },
    { "id": 37, "exerciseId": 8, "studentId": 15, "status": "passed", "score": 9.0, "feedback": "Tách 1NF gọn gàng, xác định khóa tổ hợp đúng.", "content": "SinhVien(maSV PK, hoTen)\nDiemDanh(maSV FK, maMon) — PK (maSV, maMon).", "submittedAt": "2026-12-18T18:00:00Z", "gradedAt": "2026-12-18T21:00:00Z", "gradedBy": 2 },
    { "id": 38, "exerciseId": 6, "studentId": 15, "status": "passed", "score": 8.5, "feedback": "Dùng ORDER BY DESC + LIMIT đúng yêu cầu.", "content": "SELECT id, name, class, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;", "submittedAt": "2026-12-22T10:20:00Z", "gradedAt": "2026-12-22T12:00:00Z", "gradedBy": 2 },
    { "id": 39, "exerciseId": 7, "studentId": 15, "status": "passed", "score": 8.0, "feedback": "Đủ 4 bảng quan hệ; cần ghi rõ kiểu dữ liệu khóa.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM, maSach, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T16:00:00Z", "gradedAt": "2026-12-20T19:30:00Z", "gradedBy": 2 },
    { "id": 40, "exerciseId": 2, "studentId": 7, "status": "passed", "score": 7.5, "feedback": "Tách đúng 2NF; nên giữ donGia ở SanPham.", "content": "SanPham(maSP PK, tenSP)\nHoaDonChiTiet(maHD, maSP, donGia, soLuong).", "submittedAt": "2026-12-19T12:00:00Z", "gradedAt": "2026-12-19T19:45:00Z", "gradedBy": 2 },
    { "id": 41, "exerciseId": 4, "studentId": 15, "status": "passed", "score": 8.0, "feedback": "Tách đúng 2 bảng và kiểm tra BCNF đầy đủ.", "content": "GiangVien_Phong(maGV PK, phongHoc)\nPhanCong(maGV, maMH) — PK (maGV, maMH).\nGiải thích: maGV → phongHoc vi phạm BCNF nên tách phongHoc sang bảng riêng.", "submittedAt": "2026-12-22T16:00:00Z", "gradedAt": "2026-12-23T09:00:00Z", "gradedBy": 2 },
    { "id": 42, "exerciseId": 4, "studentId": 13, "status": "pending", "score": null, "feedback": "", "content": "LichDay(maGV, maMH, phongHoc) với maGV → phongHoc.\nTách: PhongHoc(maGV, phongHoc) và LichDay(maGV, maMH).", "submittedAt": "2026-12-23T19:00:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 43, "exerciseId": 7, "studentId": 3, "status": "passed", "score": 7.0, "feedback": "Chuyển được các bảng chính, còn thiếu khóa ngoại bảng trung gian.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM, maSach, soLuong).", "submittedAt": "2026-12-20T10:00:00Z", "gradedAt": "2026-12-20T16:00:00Z", "gradedBy": 2 },
    { "id": 44, "exerciseId": 9, "studentId": 3, "status": "failed", "score": 5.0, "feedback": "Tính đúng A+ nhưng kết luận sai khóa ứng viên (chọn A thay vì AC).", "content": "A+ = {A, B}\nKết luận: khóa ứng viên là A.", "submittedAt": "2026-12-21T08:30:00Z", "gradedAt": "2026-12-21T14:30:00Z", "gradedBy": 2 },
    { "id": 45, "exerciseId": 7, "studentId": 4, "status": "passed", "score": 8.0, "feedback": "Mô hình quan hệ đầy đủ, bản số ghi rõ ràng.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM FK, maSach FK, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T11:30:00Z", "gradedAt": "2026-12-20T17:00:00Z", "gradedBy": 2 },
    { "id": 46, "exerciseId": 9, "studentId": 4, "status": "pending", "score": null, "feedback": "", "content": "A+ = {A, B}; AC+ = {A, B, C, D}.\nKhóa ứng viên: AC.", "submittedAt": "2026-12-23T19:15:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 47, "exerciseId": 1, "studentId": 8, "status": "passed", "score": 7.5, "feedback": "Đủ thực thể và quan hệ; thuộc tính khóa ghi chưa thống nhất.", "content": "DocGia(maDocGia, hoTen, lop) 1–n PhieuMuon(maPM, ngayMuon, ngayTra).\nSach(maSach, tenSach, tacGia, soLuong) n–n PhieuMuon.", "submittedAt": "2026-12-18T08:30:00Z", "gradedAt": "2026-12-18T14:30:00Z", "gradedBy": 2 },
    { "id": 48, "exerciseId": 7, "studentId": 8, "status": "passed", "score": 8.0, "feedback": "Chuyển đổi đúng, xác định PK/FK rõ.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM FK, maSach FK, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T12:00:00Z", "gradedAt": "2026-12-20T17:15:00Z", "gradedBy": 2 },
    { "id": 49, "exerciseId": 8, "studentId": 10, "status": "passed", "score": 7.0, "feedback": "Đạt 1NF cơ bản; nên tách thêm bảng SinhVien.", "content": "DiemDanh(maSV, maMon, hoTen) — khóa chính (maSV, maMon).", "submittedAt": "2026-12-18T16:30:00Z", "gradedAt": "2026-12-18T20:15:00Z", "gradedBy": 2 },
    { "id": 50, "exerciseId": 7, "studentId": 6, "status": "passed", "score": 8.5, "feedback": "Đủ bảng, khóa ngoại đúng; nên vẽ thêm bản số trên sơ đồ.", "content": "DocGia(maDocGia PK, hoTen)\nSach(maSach PK, tenSach)\nPhieuMuon(maPM PK, maDocGia FK, ngayMuon)\nCT_PhieuMuon(maPM FK, maSach FK, soLuong) — PK (maPM, maSach).", "submittedAt": "2026-12-20T14:30:00Z", "gradedAt": "2026-12-20T18:20:00Z", "gradedBy": 2 },
    { "id": 51, "exerciseId": 6, "studentId": 6, "status": "pending", "score": null, "feedback": "", "content": "SELECT id, name, class, gpa\nFROM students\nORDER BY gpa DESC\nLIMIT 3;", "submittedAt": "2026-12-23T19:30:00Z", "gradedAt": null, "gradedBy": null },
    { "id": 52, "exerciseId": 9, "studentId": 14, "status": "failed", "score": 6.0, "feedback": "Tìm thiếu khóa ứng viên, bao đóng tính đúng một phần.", "content": "A+ = {A, B}\nKhóa ứng viên: AC.", "submittedAt": "2026-12-21T12:00:00Z", "gradedAt": "2026-12-21T16:30:00Z", "gradedBy": 2 }
  ],
  "topicFeedbacks": [
    { "id": 1, "authorName": "Phạm Minh Đức", "email": "duc.pm@example.com", "category": "SQL", "topic": "Thêm bài tập subquery và HAVING", "status": "approved", "createdAt": "2026-12-15T10:00:00Z" },
    { "id": 2, "authorName": "Vũ Thu Hà", "email": "ha.vt@example.com", "category": "ER", "topic": "Ví dụ thực thể yếu (Weak Entity)", "status": "pending", "createdAt": "2026-12-16T11:30:00Z" },
    { "id": 3, "authorName": "Hoàng Quốc Bảo", "email": "bao.hq@example.com", "category": "Chuẩn hóa", "topic": "Phân biệt 3NF và BCNF bằng sơ đồ màu", "status": "approved", "createdAt": "2026-12-17T09:45:00Z" },
    { "id": 4, "authorName": "Đỗ Lan Anh", "email": "anh.dl@example.com", "category": "SQL", "topic": "Mô phỏng thứ tự thực thi câu SELECT", "status": "pending", "createdAt": "2026-12-18T15:20:00Z" },
    { "id": 5, "authorName": "Khách ẩn danh", "email": "guest@example.com", "category": "Khác", "topic": "Nội dung ngoài phạm vi môn CSDL", "status": "rejected", "createdAt": "2026-12-19T08:00:00Z" }
  ]
}
;
