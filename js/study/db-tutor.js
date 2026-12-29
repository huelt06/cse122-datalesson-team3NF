// Kiến thức và quy tắc cục bộ. Không gửi câu hỏi ra ngoài trình duyệt.
const DBTutor = (() => {
  const topics = [
    [
      /\b(khoa chinh|primary key|pk)\b/,
      "Khóa chính (PRIMARY KEY) xác định duy nhất mỗi dòng. Một bảng chỉ có một khóa chính, có thể gồm nhiều cột. Các cột này không được NULL.",
      "Trong students, hai bạn có thể trùng tên nhưng phải có id khác nhau.",
      "CREATE TABLE students (\n  id INT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL\n);",
    ],
    [
      /\b(khoa ngoai|foreign key|fk)\b/,
      "Khóa ngoại (FOREIGN KEY) tham chiếu đến một khóa duy nhất của bảng đích. Nó giúp tránh tạo bản ghi tham chiếu đến dữ liệu không tồn tại.",
      "enrollments.studentId tham chiếu students.id. Nhiều lượt đăng ký có thể thuộc về cùng một sinh viên.",
      "CREATE TABLE enrollments (\n  id INT PRIMARY KEY,\n  studentId INT NOT NULL,\n  FOREIGN KEY (studentId) REFERENCES students(id)\n);",
    ],
    [
      /khoa ghep|khoa phuc hop|composite key/,
      "Khóa ghép dùng nhiều cột để nhận diện một dòng. Từng cột riêng lẻ có thể lặp.",
      "Nếu mỗi sinh viên chỉ đăng ký một môn một lần thì cặp (studentId, courseId) là một khóa ghép.",
      "PRIMARY KEY (studentId, courseId)",
    ],
    [
      /khoa ung (vien|cu)|sieu khoa|candidate key|superkey/,
      "Siêu khóa là tập thuộc tính xác định duy nhất một bản ghi. Khóa ứng viên là siêu khóa tối thiểu, bỏ bất kỳ thuộc tính nào cũng mất tính duy nhất. Chọn một khóa ứng viên làm khóa chính.",
      "Nếu id đã duy nhất thì (id, name) là siêu khóa nhưng không tối thiểu.",
    ],
    [
      /phu thuoc ham|bao dong|functional dependency/,
      "X → Y nghĩa là các dòng trùng X phải trùng Y. Bao đóng X⁺ gồm mọi thuộc tính suy ra từ X. Nếu X⁺ chứa tất cả thuộc tính, X là siêu khóa.",
      "A → B và B → C cho A⁺ = {A, B, C}. Thử nhập R(A,B,C): A->B; B->C để tìm khóa.",
    ],
    [
      /\b1nf\b|chuan (thu )?1\b/,
      "1NF yêu cầu mỗi ô chứa một giá trị nguyên tử theo miền dữ liệu của nó.",
      "Thay ô Môn học chứa “SQL, Java” bằng hai dòng đăng ký riêng cho cùng một sinh viên.",
    ],
    [
      /\b2nf\b|chuan (thu )?2\b/,
      "2NF yêu cầu đạt 1NF và không có thuộc tính ngoài khóa phụ thuộc vào chỉ một phần của bất kỳ khóa ứng viên nào.",
      "Với khóa (MaSV, MaMon), TenSV chỉ phụ thuộc MaSV. Tách SinhVien(MaSV, TenSV) khỏi DangKy(MaSV, MaMon).",
    ],
    [
      /\b3nf\b|chuan (thu )?3\b/,
      "3NF yêu cầu với mỗi phụ thuộc hàm không tầm thường X → A, X là siêu khóa hoặc A thuộc ít nhất một khóa ứng viên.",
      "Nếu MaSV → MaLop và MaLop → TenLop, hãy tách thành SinhVien(MaSV, MaLop) và Lop(MaLop, TenLop) khi MaSV là khóa duy nhất.",
    ],
    [
      /\bbcnf\b|boyce/,
      "BCNF yêu cầu vế trái của mỗi phụ thuộc hàm không tầm thường phải là siêu khóa. BCNF chặt hơn 3NF vì không có ngoại lệ cho thuộc tính thuộc khóa ứng viên.",
      "R(A,B,C) có AB → C và C → B. AB và AC là khóa ứng viên. C → B thỏa 3NF nhưng vi phạm BCNF vì C không xác định được A.",
    ],
    [
      /chuan hoa|dang chuan|normalization/,
      "Chuẩn hóa là tổ chức lại các bảng để giảm lặp dữ liệu và tránh lỗi khi thêm, sửa hoặc xóa. Xác định khóa và phụ thuộc hàm trước khi tách bảng.",
      "Tách thông tin sinh viên ra khỏi bảng đăng ký để khi đổi tên chỉ cần sửa một nơi. Bạn có thể nhập R(A,B,C): A->B; B->C.",
    ],
    [
      /nhieu.{0,6}nhieu|[nm]\s*[:–-]\s*[nm]|many.to.many/,
      "Quan hệ nhiều–nhiều được biểu diễn bằng bảng trung gian có khóa ngoại trỏ tới hai bảng gốc.",
      "Sinh viên học nhiều môn và một môn có nhiều sinh viên. Dùng enrollments(studentId, courseId) để lưu từng cặp.",
    ],
    [
      /mot.{0,6}nhieu|1\s*[:–-]\s*[nm]|one.to.many/,
      "Trong quan hệ một–nhiều, một dòng bên một có thể liên kết với nhiều dòng bên kia. Thường đặt khóa ngoại ở phía nhiều.",
      "Một lớp có nhiều sinh viên. Đặt MaLop trong bảng SinhVien, tham chiếu Lop(MaLop).",
    ],
    [
      /\b(erd?|entity|thuc the|thuoc tinh|ban so)\b|so do quan he/,
      "Sơ đồ ER mô tả thực thể, thuộc tính và mối quan hệ. Bắt đầu bằng các đối tượng cần lưu, chọn khóa rồi xác định quan hệ 1–1, 1–n hay n–m.",
      "SinhVien có MaSV, HoTen. MonHoc có MaMon, TenMon. Hai thực thể liên kết qua quan hệ Đăng ký.",
    ],
    [
      /\b(join|ket bang|noi bang)\b/,
      "INNER JOIN chỉ lấy các cặp dòng khớp điều kiện ON. LEFT JOIN giữ cả dòng bên trái không khớp và điền NULL cho các cột bên phải. RIGHT JOIN làm ngược lại, FULL OUTER JOIN giữ cả hai phía.",
      "Muốn thấy cả sinh viên chưa đăng ký môn nào, đặt students bên trái và dùng LEFT JOIN.",
      "SELECT s.name, e.courseId\nFROM students s\nLEFT JOIN enrollments e ON s.id = e.studentId;",
    ],
    [
      /\b(having|where)\b/,
      "WHERE lọc từng dòng trước khi nhóm. HAVING lọc kết quả sau khi nhóm, nên có thể dùng COUNT, SUM hay AVG của cả nhóm.",
      "Lọc sinh viên GPA từ 3, sau đó chỉ giữ lớp có ít nhất hai bạn đạt điều kiện.",
      "SELECT class, COUNT(*) AS total\nFROM students\nWHERE gpa >= 3\nGROUP BY class\nHAVING COUNT(*) >= 2;",
    ],
    [
      /group by|gom nhom|nhom theo|ham tong hop|\b(count|avg|sum|min|max)\b/,
      "GROUP BY gom các dòng có cùng giá trị. COUNT(*) đếm dòng, COUNT(cột) bỏ qua NULL. SUM tính tổng, AVG tính trung bình, MIN và MAX lấy giá trị nhỏ nhất và lớn nhất.",
      "Mỗi lớp trả về một dòng gồm sĩ số và GPA trung bình.",
      "SELECT class, COUNT(*) AS total, AVG(gpa) AS avg_gpa\nFROM students\nGROUP BY class;",
    ],
    [
      /order by|sap xep|limit/,
      "ORDER BY sắp xếp kết quả. ASC tăng dần, DESC giảm dần. LIMIT giới hạn số dòng trong SQLite, MySQL và PostgreSQL.",
      "Lấy 3 sinh viên GPA cao nhất, dùng id để phân thứ tự khi bằng điểm.",
      "SELECT name, gpa FROM students\nORDER BY gpa DESC, id ASC LIMIT 3;",
    ],
    [
      /\bnull\b/,
      "NULL biểu thị giá trị chưa biết hoặc không có. Dùng IS NULL hoặc IS NOT NULL thay vì so sánh bằng dấu =.",
      "Tìm sinh viên chưa có GPA.",
      "SELECT name FROM students WHERE gpa IS NULL;",
    ],
    [
      /\bdistinct\b|loai trung/,
      "DISTINCT loại những dòng trùng nhau trên toàn bộ các cột được chọn.",
      "Liệt kê các lớp, mỗi lớp chỉ xuất hiện một lần.",
      "SELECT DISTINCT class FROM students;",
    ],
    [
      /\b(index|chi muc)\b/,
      "Chỉ mục là cấu trúc giúp tìm dòng nhanh hơn. Đổi lại, nó tốn dung lượng và cần cập nhật khi ghi dữ liệu.",
      "Nếu thường tra cứu theo lớp, có thể cân nhắc lập chỉ mục cho class và kiểm tra kế hoạch truy vấn.",
      "CREATE INDEX idx_class ON students(class);",
    ],
    [
      /\b(acid|transaction|giao dich|commit|rollback)\b/,
      "Giao dịch gom các thao tác thành một đơn vị. ACID gồm tính nguyên tử, nhất quán, cô lập và bền vững. COMMIT xác nhận thay đổi, ROLLBACK hủy phần chưa xác nhận.",
      "Khi chuyển tiền, trừ bên gửi và cộng bên nhận phải cùng thành công hoặc cùng bị hủy.",
    ],
    [
      /\bnosql\b|mongo/,
      "Cơ sở dữ liệu quan hệ lưu dữ liệu trong bảng với các ràng buộc. NoSQL gồm nhiều mô hình như tài liệu, khóa–giá trị và đồ thị. Chọn theo kiểu dữ liệu, cách truy vấn và yêu cầu nhất quán.",
      "PostgreSQL thường dùng mô hình quan hệ, MongoDB lưu tài liệu.",
    ],
    [
      /\b(crud|ddl|dml|insert|update|delete|drop|truncate|alter)\b/,
      "CRUD gồm tạo (INSERT), đọc (SELECT), sửa (UPDATE), xóa (DELETE). CREATE, ALTER và DROP thay đổi cấu trúc. DELETE xóa dòng, TRUNCATE làm rỗng bảng, DROP xóa cả bảng.",
      "Trước khi sửa hoặc xóa, hãy SELECT với cùng điều kiện WHERE để kiểm tra đúng các dòng cần tác động.",
    ],
    [
      /\b(select|sql|truy van)\b/,
      "SQL là ngôn ngữ làm việc với dữ liệu quan hệ. SELECT chọn cột, FROM cho biết bảng nguồn, WHERE đặt điều kiện lọc. Dấu * lấy tất cả cột.",
      "Liệt kê tên sinh viên lớp CNTT1.",
      "SELECT name FROM students WHERE class = 'CNTT1';",
    ],
    [
      /\b(dbms|he quan tri|mysql|postgresql|sqlite)\b/,
      "Hệ quản trị cơ sở dữ liệu là phần mềm lưu trữ, truy vấn, phân quyền và quản lý dữ liệu. Cơ sở dữ liệu là tập dữ liệu mà phần mềm đó quản lý.",
      "MySQL, PostgreSQL và SQLite là các hệ quản trị. Một trường có thể dùng PostgreSQL để quản lý dữ liệu sinh viên.",
    ],
    [
      /\b(csdl|database|co so du lieu|quan he|bang|table|schema|ban ghi)\b/,
      "Cơ sở dữ liệu là tập dữ liệu có tổ chức để lưu, tìm và cập nhật thông tin. Trong mô hình quan hệ, bảng gồm các cột mô tả thuộc tính và các dòng biểu diễn bản ghi.",
      "Bảng students có cột id, name, class, gpa. Mỗi dòng chứa thông tin của một sinh viên.",
    ],
  ];

  function create(rules, data, previous = null) {
    return function reply(input) {
      const q = input
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replace(/đ/g, "d")
        .replace(/\s+/g, " ");
      const matches = topics.filter(([pattern]) => pattern.test(q));
      if (
        !matches.length &&
        previous &&
        /vi du|minh hoa|tai sao|vi sao|giai thich them|noi ro|cu the|chi tiet|cho xem code/.test(q)
      ) {
        return { text: previous.detail || previous.text, code: previous.code };
      }
      previous = null;
      const schema = input.match(/\bR\s*\(([^)]+)\)\s*[:,;]?\s*(?:F\s*=\s*)?\{?([^}]+)\}?/i);
      try {
        if (schema && /->|→/.test(schema[2])) {
          const r = rules.normalize(schema[1], schema[2].replaceAll("→", "->").replace(/[.?!]+$/, ""));
          return (previous = {
            text: r.text + "\n\n" + r.why.filter((x) => x.includes("Tách")).join("\n"),
            detail: r.why.join("\n"),
          });
        }
        if (
          /\b(sinh vien|hoc vien|sv|gpa|lop|diem|mon hoc|tin chi)\b/.test(q) &&
          /\b(viet|tao|sinh cau|lay|hien thi|liet ke|loc|dem|tim|thong ke|cho xem|bao nhieu|tinh|danh sach|top)\b/.test(
            q,
          ) &&
          !/la gi|khac nhau|so sanh|tao bang/.test(q)
        ) {
          const r = rules.sql(input, data);
          return (previous = {
            text: "Truy vấn gợi ý trên dữ liệu mẫu của SQL Playground:",
            code: r.text,
            detail: r.why.join("\n"),
            explain: r.why.join("\n"),
          });
        }
      } catch (e) {
        return { text: e.message };
      }
      if (
        /\b(sql|csdl|co so du lieu|database)\b/.test(q) &&
        matches.length > 1 &&
        !/phan biet|khac|so sanh/.test(q)
      ) {
        const specific = matches.filter((t) => !topics.slice(-3).includes(t));
        if (specific.length) matches.splice(0, matches.length, ...specific);
      }
      if (matches.length) {
        const [, text, detail, code] = matches[0];
        if (
          matches.length > 1 &&
          (/phan biet|khac|so sanh| va | voi | vs /.test(q) ||
            (matches[0] === topics[0] && matches[1] === topics[1]))
        ) {
          const group = matches.slice(0, 4);
          return (previous = {
            text: group.map((t) => t[1]).join("\n\n"),
            detail: group.map((t) => t[2]).join("\n\n"),
          });
        }
        return (previous = { text, detail, code, explain: detail });
      }
      if (/\b(chao|hello|hi|giup|lam duoc gi|ban la ai)\b/.test(q))
        return {
          text: "Chào bạn! Mình là DB Bot. Mình giải thích kiến thức CSDL, viết SELECT cho bộ dữ liệu mẫu và tìm khóa. Hãy thử “Đếm sinh viên theo lớp” hoặc “R(A,B,C): A->B; B->C”.",
        };
      if (/cam on|thanks/.test(q))
        return { text: "Rất vui được giúp bạn! Bạn muốn tìm hiểu chủ đề nào tiếp theo?" };
      return {
        text: "Mình chưa hiểu rõ câu này. Mình hỗ trợ một số chủ đề CSDL như khóa, quan hệ ER, chuẩn hóa, JOIN, chỉ mục và giao dịch. Bạn thử nêu tên khái niệm hoặc chọn một câu gợi ý nhé.",
      };
    };
  }
  return { create };
})();
if (typeof module !== "undefined") module.exports = DBTutor;
