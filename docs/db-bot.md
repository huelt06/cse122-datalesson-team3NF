# DB Bot từ TASK-02 đến TASK-09

Mở index.html trực tiếp để dùng ngoại tuyến. Bot hoạt động theo quy tắc, không gọi Google.

## Chạy với Gemini

1. Dùng Node.js 22.12 trở lên. Không cần cài gói npm.
2. Tạo khóa của dự án Free Tier tại https://aistudio.google.com/apikey. Kiểm tra dự án chưa bật thanh toán. Mã không thể xác minh tài khoản có tính phí hay không.
3. Nếu chưa có .env, sao chép .env.example thành .env trong thư mục chứa server.cjs. Điền khóa sau GEMINI_API_KEY= rồi lưu. Không gửi khóa trong chat, đưa lên Git hoặc chia sẻ thư mục chứa .env. Khi sao lưu dự án, loại trừ tệp .env.
4. Trong thư mục dự án chạy `node server.cjs` và mở http://127.0.0.1:4173. Chỉ dùng máy chủ này để phục vụ thư mục có khóa. Không dùng Live Server vì có thể làm lộ tệp cấu hình.
5. Mở robot lần đầu trên trang, Gemini tự bật nếu máy chủ có khóa và trình duyệt trực tuyến. Khi mất mạng hoặc hết hạn mức, bot trả lời câu đang chờ bằng chế độ ngoại tuyến. Gemini tự bật lại khi có mạng hoặc sau thời gian chờ do máy chủ báo. Nếu không có mốc cụ thể, thời gian chờ khi hết hạn mức bắt đầu từ 60 giây và tăng dần đến 5 phút. Bot chỉ kiểm tra hạn mức thực tế với câu hỏi mới. Tin nhắn và bản nháp ngoại tuyến không được gửi lại. Chọn “Giữ ngoại tuyến” để hủy tự bật lại. Nếu bạn chủ động tắt Gemini, lựa chọn này được giữ khi chuyển trang cho đến khi bạn bật lại. Thử hỏi “Khi nào nên dùng LEFT JOIN?” rồi hỏi “Cho ví dụ với bảng students”. Máy chủ đọc lại khóa mỗi lần nên sau khi sửa chỉ cần bật lại công tắc.
6. Tắt Gemini để ngừng gửi câu hỏi. Nút + bắt đầu cuộc trò chuyện mới. Nhấn Ctrl+C trong terminal chạy máy chủ để dừng.

## Gợi ý theo trang

DB Bot dùng tên trang và lựa chọn mẫu (lớp, bước chuẩn hóa, loại liên kết ER, nhiệm vụ SQL, chủ đề góp ý hoặc thẻ ghi nhớ). Đóng và mở lại Bot sau khi đổi lựa chọn để xem gợi ý mới. Máy chủ tra cứu hướng dẫn cố định cho Gemini. Bot không tự gửi nội dung biểu mẫu, bản nháp SQL hay điểm cá nhân. Khi ngoại tuyến, thử hỏi “Trang này dùng để làm gì?” hoặc bấm gợi ý theo bài.

## Lịch sử chung

Mở các trang qua cùng địa chỉ máy chủ và cùng hồ sơ trình duyệt. DB Bot lưu tối đa 50 lượt hỏi đáp trong localStorage. Bất kỳ ai dùng chung hồ sơ này đều có thể xem lịch sử. Nút + xóa cuộc trò chuyện trên các tab cùng địa chỉ. Câu hỏi đang chờ khi rời trang được đánh dấu gián đoạn và không tự gửi lại. Nếu trình duyệt chặn lưu trữ, lịch sử mới chỉ còn trên trang hiện tại.

## Dữ liệu và giới hạn

- Gemini 3.1 Flash-Lite nhận câu hỏi, tên lớp của ví dụ và tối đa ba cặp hỏi đáp trực tuyến gần nhất. Tắt Gemini hoặc bắt đầu cuộc trò chuyện mới để xóa ngữ cảnh đang gửi. Các tin nhắn ngoại tuyến không được gửi lên.
- Dịch vụ miễn phí có thể sử dụng nội dung để cải thiện sản phẩm. Không nhập thông tin cá nhân hoặc nội dung bí mật. Xem https://ai.google.dev/gemini-api/docs/terms và https://ai.google.dev/gemini-api/docs/pricing.
- Máy chủ giới hạn 6 lượt/phút trên máy, không gửi lại câu cũ và không đổi sang mô hình khác. Hạn mức thực tế phụ thuộc Google. Khi lỗi API, DB Bot chuyển về ngoại tuyến.
- Đây là máy chủ cục bộ cho bản thực hành. Không mở cổng ra Internet. SQL chỉ được hiển thị để tham khảo.
- Chạy `node --test tests/db-bot.test.cjs` để kiểm tra máy chủ bằng phản hồi giả lập, không dùng khóa thật.
