window.studySeed = {
  "courses": [
    {
      "id": 1,
      "code": "CSE201",
      "title": "Cơ sở dữ liệu",
      "credits": 3,
      "status": "active",
      "createdAt": "2026-12-01T10:00:00Z"
    }
  ],
  "chapters": [
    {
      "id": 1,
      "courseId": 1,
      "order": 1,
      "title": "Mô hình Thực thể – Quan hệ (ER)",
      "status": "active"
    },
    {
      "id": 2,
      "courseId": 1,
      "order": 2,
      "title": "Mô hình dữ liệu quan hệ & Khóa",
      "status": "active"
    },
    {
      "id": 3,
      "courseId": 1,
      "order": 3,
      "title": "Phụ thuộc hàm & Bao đóng",
      "status": "active"
    },
    {
      "id": 4,
      "courseId": 1,
      "order": 4,
      "title": "Chuẩn hóa 1NF, 2NF, 3NF và BCNF",
      "status": "active"
    },
    {
      "id": 5,
      "courseId": 1,
      "order": 5,
      "title": "Ngôn ngữ truy vấn SQL",
      "status": "active"
    }
  ],
  "lessons": [
    {
      "id": 1,
      "chapterId": 1,
      "title": "Thực thể, thuộc tính và tỉ số bản số",
      "type": "interactive",
      "durationMin": 25,
      "isPublic": true,
      "status": "published",
      "content": "Thực thể là đối tượng cần quản lý. Ví dụ một lớp có nhiều sinh viên. Đặt khóa ngoại MaLop trong SinhVien để biểu diễn quan hệ 1–n."
    },
    {
      "id": 2,
      "chapterId": 2,
      "title": "Chuyển lược đồ ER sang quan hệ",
      "type": "theory",
      "durationMin": 20,
      "isPublic": false,
      "status": "published",
      "content": "Mỗi thực thể tạo thành một bảng. Khóa chính nhận diện một dòng. Quan hệ n–m giữa SinhVien và MonHoc cần bảng DangKy có khóa ghép (MaSV, MaMon)."
    },
    {
      "id": 3,
      "chapterId": 3,
      "title": "Tìm bao đóng thuộc tính và khóa ứng viên",
      "type": "flashcard",
      "durationMin": 15,
      "isPublic": false,
      "status": "published",
      "content": "Với A → B và B → C, bắt đầu từ A, thêm B rồi thêm C. Bao đóng A⁺ = {A, B, C}. Nếu đây là toàn bộ thuộc tính, A là khóa ứng viên."
    },
    {
      "id": 4,
      "chapterId": 4,
      "title": "Phân rã bảo toàn thông tin về 3NF",
      "type": "interactive",
      "durationMin": 30,
      "isPublic": true,
      "status": "published",
      "content": "Trong SinhVien(MaSV, MaLop, TenLop), MaSV → MaLop và MaLop → TenLop. Tách Lop(MaLop, TenLop) và SinhVien(MaSV, MaLop). Ghép lại theo MaLop để khôi phục dữ liệu."
    },
    {
      "id": 5,
      "chapterId": 5,
      "title": "SELECT, JOIN và GROUP BY thực chiến",
      "type": "interactive",
      "durationMin": 35,
      "isPublic": false,
      "status": "published",
      "content": "JOIN kết nối các bảng theo khóa. WHERE lọc từng dòng trước khi GROUP BY gom nhóm. Ví dụ SELECT class, COUNT(*) FROM students GROUP BY class;"
    }
  ],
  "schemaBlueprints": [
    {
      "id": 1,
      "chapterId": 1,
      "title": "Quản lý thư viện",
      "entities": [
        "DocGia",
        "Sach",
        "PhieuMuon"
      ],
      "createdBy": 2,
      "status": "published",
      "updatedAt": "2026-12-10T14:00:00Z",
      "fields": "DocGia (PK id, name)\nSach (PK id, name, FK parentId)\nPhieuMuon (PK id, name, FK parentId)",
      "relations": "DocGia.id 1–n Sach.parentId\nDocGia.id 1–n PhieuMuon.parentId"
    },
    {
      "id": 2,
      "chapterId": 1,
      "title": "Quản lý sinh viên – học phần",
      "entities": [
        "Student",
        "Course",
        "Enrollment",
        "Grade"
      ],
      "createdBy": 2,
      "status": "published",
      "updatedAt": "2026-12-11T09:00:00Z",
      "fields": "Student (PK id, name)\nCourse (PK id, name, FK parentId)\nEnrollment (PK id, name, FK parentId)\nGrade (PK id, name, FK parentId)",
      "relations": "Student.id 1–n Course.parentId\nStudent.id 1–n Enrollment.parentId\nStudent.id 1–n Grade.parentId"
    },
    {
      "id": 3,
      "chapterId": 2,
      "title": "Bán hàng minimarket",
      "entities": [
        "SanPham",
        "HoaDon",
        "NhaCungCap",
        "PhieuChi"
      ],
      "createdBy": 2,
      "status": "published",
      "updatedAt": "2026-12-12T10:30:00Z",
      "fields": "SanPham (PK id, name)\nHoaDon (PK id, name, FK parentId)\nNhaCungCap (PK id, name, FK parentId)\nPhieuChi (PK id, name, FK parentId)",
      "relations": "SanPham.id 1–n HoaDon.parentId\nSanPham.id 1–n NhaCungCap.parentId\nSanPham.id 1–n PhieuChi.parentId"
    }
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
      "prompt": "Mô hình hóa độc giả, sách và phiếu mượn, ghi rõ bản số.",
      "answer": "Độc giả 1–n Phiếu mượn. Tách chi tiết phiếu để liên kết sách."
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
      "prompt": "ChiTiet(MaHD, MaSP, TenSP, SoLuong), khóa (MaHD, MaSP), MaSP → TenSP. Hãy tách về 2NF.",
      "answer": "SanPham(MaSP, TenSP) và ChiTiet(MaHD, MaSP, SoLuong)."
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
      "prompt": "DangKy(MaSV, MaLop, TenLop), MaSV → MaLop → TenLop. Tách về 3NF.",
      "answer": "SinhVien(MaSV, MaLop) và Lop(MaLop, TenLop)."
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
      "prompt": "R(A,B,C), AB → C, C → B. Xác định vi phạm BCNF và phân rã.",
      "answer": "C không là siêu khóa. Phân rã thành CB và AC, giao C xác định CB."
    }
  ],
  "submissions": [],
  "sqlQueries": [],
  "topicFeedbacks": [],
  "aiTutorLogs": [],
  "dataset": {
    "students": [
      {
        "id": 1,
        "name": "Nguyễn Văn A",
        "class": "CNTT1",
        "gpa": 3.4
      },
      {
        "id": 2,
        "name": "Trần Thị B",
        "class": "CNTT1",
        "gpa": 3.7
      },
      {
        "id": 3,
        "name": "Lê Văn C",
        "class": "CNTT2",
        "gpa": 2.9
      },
      {
        "id": 4,
        "name": "Phạm Thị D",
        "class": "CNTT2",
        "gpa": 3.5
      },
      {
        "id": 5,
        "name": "Hoàng Văn E",
        "class": "ANM1",
        "gpa": 3.2
      }
    ],
    "courses": [
      {
        "id": 101,
        "title": "Cơ sở dữ liệu",
        "credits": 3
      },
      {
        "id": 102,
        "title": "Hệ quản trị CSDL",
        "credits": 3
      },
      {
        "id": 103,
        "title": "Mạng máy tính",
        "credits": 3
      },
      {
        "id": 104,
        "title": "Lập trình Web",
        "credits": 3
      },
      {
        "id": 105,
        "title": "An toàn thông tin",
        "credits": 2
      }
    ],
    "enrollments": [
      {
        "id": 1,
        "studentId": 1,
        "courseId": 101
      },
      {
        "id": 2,
        "studentId": 2,
        "courseId": 101
      },
      {
        "id": 3,
        "studentId": 3,
        "courseId": 102
      },
      {
        "id": 4,
        "studentId": 4,
        "courseId": 101
      },
      {
        "id": 5,
        "studentId": 5,
        "courseId": 102
      }
    ],
    "grades": [
      {
        "id": 1,
        "enrollmentId": 1,
        "score": 8.5
      },
      {
        "id": 2,
        "enrollmentId": 2,
        "score": 7.2
      },
      {
        "id": 3,
        "enrollmentId": 3,
        "score": 6.8
      },
      {
        "id": 4,
        "enrollmentId": 4,
        "score": 9
      },
      {
        "id": 5,
        "enrollmentId": 5,
        "score": 7.8
      }
    ]
  }
};
