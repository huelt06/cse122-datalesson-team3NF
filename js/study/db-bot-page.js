// Dùng chung cho trình duyệt và máy chủ. Chỉ tra cứu nội dung định sẵn.
(() => {
  const stages = {
    0: [
      "1NF",
      "Mỗi ô chỉ chứa một giá trị. Nếu một sinh viên học hai môn, hãy tạo hai dòng đăng ký, mỗi dòng cho một môn.",
    ],
    1: [
      "2NF",
      "Khóa của ĐăngKý là (MãSV, MãMôn). TênMôn chỉ cần MãMôn nên chuyển sang bảng Môn. Điểm cần cả hai mã nên giữ lại.",
    ],
    2: [
      "3NF",
      "MãSV → MãLớp → TênLớp là phụ thuộc bắc cầu. Tách Lớp(MãLớp, TênLớp), giữ MãLớp trong SinhViên để liên kết.",
    ],
    3: [
      "BCNF",
      "Với AB → C và C → B, C không xác định được A nên không phải siêu khóa. Tách theo C → B thành (C,B) và (A,C).",
    ],
  };
  const pages = {
    home: [
      "Trang chủ",
      "Thử đổi lớp ở mục “Thử lọc dữ liệu”, so sánh bảng students với kết quả rồi học theo 3 bước bên dưới: Sơ đồ ER, Chuẩn hóa và Truy vấn SQL.",
      "Bắt đầu từ đâu?",
      "Giải thích bảng này",
      "WHERE và HAVING",
    ],
    preview: [
      "Bài giảng mẫu",
      "Chọn một bước hoặc bấm Tiếp tục. So sánh Trước khi tách và Sau khi tách, rồi làm 2 câu kiểm tra nhanh.",
      "Cách xem bài mẫu?",
      "Giải thích bước này",
      "Chuẩn hóa là gì?",
      { ...stages, 4: ["Kiểm tra nhanh", "Xem lại phụ thuộc bộ phận ở 2NF và phụ thuộc bắc cầu ở 3NF. Xác định khóa trước khi chọn đáp án."] },
    ],
    feedback: [
      "Góp ý chủ đề",
      "Chọn ER Diagram, SQL, Chuẩn hóa hoặc Khác. Điền họ tên, email và nội dung góp ý (5–500 ký tự), rồi bấm Gửi góp ý. Theo dõi phản hồi trong Lịch sử góp ý.",
      "Gửi góp ý thế nào?",
      "Cho mẫu góp ý",
      "JOIN và LEFT JOIN",
      {
        "Khác": ["Khác", "Mình muốn có bản tóm tắt các ký hiệu thường gặp trong bài giảng để tra cứu khi làm bài."],
        ER: ["ER", "Mình muốn xem cách chuyển quan hệ nhiều–nhiều giữa SinhViên và Môn thành bảng ĐăngKý."],
        SQL: ["SQL", "Mình muốn so sánh JOIN và LEFT JOIN với ví dụ sinh viên chưa đăng ký môn học."],
        "Chuẩn hóa": [
          "Chuẩn hóa",
          "Mình muốn xem cách tìm khóa của R(A,B,C) từ A → B và B → C bằng bao đóng.",
        ],
      },
    ],
    er: [
      "Sơ đồ ER",
      "Trong Liên kết bảng, chọn bảng nguồn, bản số và bảng đích. Bấm Nối bảng, kiểm tra đường nối rồi bấm Lưu bản vẽ.",
      "Cách nối bảng?",
      "Giải thích bản số này",
      "Khóa chính và khóa ngoại",
      {
        "1–n": ["1–n", "Một lớp có nhiều sinh viên. Đặt MãLớp làm khóa ngoại ở bảng SinhViên, phía nhiều."],
        "1–1": [
          "1–1",
          "Một sinh viên có một hồ sơ riêng. Dùng MãSV làm khóa ngoại duy nhất trong HồSơ để tránh hai hồ sơ cho cùng một người.",
        ],
        "n–m": [
          "n–m",
          "Nhiều sinh viên học nhiều môn. Khi chuyển sang bảng, dùng ĐăngKý(MãSV, MãMôn) làm bảng trung gian.",
        ],
      },
    ],
    sql: [
      "SQL Playground",
      "Chọn nhiệm vụ, viết truy vấn trong Trình soạn SQL và bấm Chạy thử. Xem dòng dữ liệu qua từng mệnh đề trước khi nộp.",
      "Cách chạy SQL?",
      "Gợi ý bài này",
      "WHERE và HAVING",
      {
        "ch-where-cntt1": [
          "Lọc lớp CNTT1",
          "Chọn id, name, class, gpa từ students. Dùng WHERE class = 'CNTT1' để giữ đúng lớp.",
        ],
        "ch-join-score": [
          "JOIN bốn bảng",
          "Nối students.id với enrollments.studentId, courses.id với enrollments.courseId và grades.enrollmentId với enrollments.id. Lọc score >= 8.0 rồi lấy tên sinh viên, tên môn và điểm.",
          "JOIN và LEFT JOIN",
        ],
        "ch-group-class": [
          "Thống kê theo lớp",
          "Nhóm students theo class bằng GROUP BY. Dùng COUNT(*) đếm sinh viên và AVG(gpa) tính điểm trung bình mỗi lớp.",
          "Đếm sinh viên theo lớp",
        ],
      },
    ],
    student: [
      "Góc học tập",
      "Xem Bản đồ chinh phục, chọn nhiệm vụ chưa có dấu ✓ trong Tiến độ SQL. Nếu mới bắt đầu, hãy làm bài lọc lớp CNTT1 trước khi học JOIN và GROUP BY.",
      "Nên học gì tiếp?",
      "Cách nhận XP?",
      "SQL là gì?",
    ],
    norm: [
      "Bài tập chuẩn hóa",
      "Xem các bước tách bảng ĐăngKý, làm phần Kiểm tra kiến thức rồi bấm Nộp bài. Hãy xác định khóa trước khi xét phụ thuộc hàm.",
      "Cách làm bài?",
      "Gợi ý bước này",
      "Phụ thuộc hàm là gì?",
      stages,
    ],
    library: [
      "Thư viện",
      "Tìm bài giảng theo từ khóa hoặc lọc theo chương. Khi ôn, thử tự định nghĩa thuật ngữ trước khi bấm Lật thẻ, rồi luyện bằng Đố nhanh.",
      "Cách ôn bằng thẻ?",
      "Giải thích thẻ này",
      "Khóa chính và khóa ngoại",
      {
        "Khóa chính": [
          "Khóa chính",
          "MãSV phân biệt các sinh viên trùng tên. Khóa chính phải duy nhất và không được NULL.",
        ],
        "Khóa ngoại": [
          "Khóa ngoại",
          "MãLớp trong SinhViên tham chiếu đến khóa của bảng Lớp. Nhiều sinh viên có thể cùng thuộc một lớp.",
        ],
        "Bao đóng": [
          "Bao đóng",
          "Với A → B và B → C, bắt đầu từ A, thêm B rồi thêm C. Bao đóng A⁺ là {A,B,C}.",
        ],
        "Bản số": [
          "Bản số",
          "Bản số cho biết mỗi bên có thể liên kết với bao nhiêu thực thể. Một lớp có nhiều sinh viên là quan hệ 1–n.",
        ],
        "Phép chọn": [
          "Phép chọn",
          "Phép chọn giữ các dòng thỏa điều kiện. Ví dụ WHERE gpa >= 3 chỉ giữ sinh viên có GPA từ 3 trở lên.",
        ],
      },
    ],
  };
  function lookup(page, selection) {
    if (typeof page !== "string" || !Object.hasOwn(pages, page)) return null;
    const [title, guide, first, second, third, options = {}] = pages[page];
    const key =
      typeof selection === "string" && Object.hasOwn(options, selection)
        ? selection
        : Object.keys(options)[0];
    const [topic, hint, extra] = options[key] || [];
    return {
      title,
      guide,
      key,
      topic,
      hint:
        hint ||
        (page === "student"
          ? "Hoàn thành bài chuẩn hóa để nhận 150 XP thưởng. Theo dõi XP của các bài SQL trong Tiến độ SQL."
          : guide),
      questions: [first, second, extra || third],
    };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = lookup;
  else window.dbBotPage = lookup;
})();
