# W2-B4-02 · Tổng quan dự án thực hành tool use

> **Khoá:** Building with the Claude API · **Bài gốc:** Project overview ([link](https://academy.claude.com/courses/building-with-the-claude-api/project-overview)) · **Đọc:** ~2 phút

## Bạn sẽ học được gì

- Xác định ba giới hạn khiến model thuần ngôn ngữ không thể tự hoàn thành bài toán đặt lời nhắc.
- Phân tách bài toán thành 3 client tool độc lập theo đúng trách nhiệm.
- Áp dụng nguyên tắc mở rộng năng lực bằng tool use (gọi công cụ) thay vì cố xử lý bằng prompt (nội dung gửi cho model).

## Nội dung chính

### Bài toán đặt lời nhắc

Dự án xuyên suốt module này là xây dựng trợ lý đặt lời nhắc bằng ngôn ngữ tự nhiên, ví dụ: *"Nhắc tôi lịch khám bác sĩ vào thứ Năm tuần sau."* Để hệ thống hoạt động đáng tin cậy, bạn cần vượt qua ba giới hạn của Claude:

- **Thiếu thời gian chính xác:** Model có thể biết ngày hiện tại nhưng không có đồng hồ thời gian thực tới từng giờ, phút, giây.
- **Tính toán ngày giờ dễ sai:** Phép cộng nhiều ngày, qua tháng hoặc năm nhuận bằng suy luận ngôn ngữ dễ bị lệch.
- **Không thể tạo hành động bên ngoài:** Model chỉ sinh văn bản, không tự lưu lời nhắc vào hệ thống.

### Ba công cụ cần xây dựng

Thay vì ép model tự tính toán trong prompt, bạn xây dựng ba client tool (công cụ phía client), mỗi công cụ giải quyết đúng một giới hạn:

| Công cụ | Giới hạn cần khắc phục | Vai trò |
|---|---|---|
| Lấy ngày giờ hiện tại | Thiếu giờ phút thực tế | Trả về mốc thời gian chuẩn từ hệ thống |
| Cộng khoảng thời gian vào ngày giờ | Phép tính ngày dễ lệch | Tính mốc mới tất định (deterministic) bằng code |
| Đặt lời nhắc | Không có cơ chế lưu | Tạo và ghi nhận lời nhắc vào hệ thống |

Với câu lệnh *"nhắc tôi sau 1 tuần nữa"*, Claude sẽ phối hợp cả ba công cụ: lấy giờ hiện tại → cộng thêm 7 ngày → lưu lời nhắc, rồi xác nhận với người dùng.

### Cách triển khai và nguyên tắc thiết kế

Các bài sau sẽ xây dựng lần lượt từng công cụ, bắt đầu từ hàm lấy ngày giờ hiện tại để bạn nắm vững hàm Python, schema, xử lý `content block` (khối nội dung) và gửi `tool_result` (kết quả công cụ) trước khi ghép nhiều công cụ vào hội thoại nhiều lượt.

Nguyên tắc cốt lõi cần nhớ: **khi model thiếu dữ liệu thời gian thực, cần phép tính chính xác hoặc phải tác động lên hệ thống ngoài, hãy bổ sung công cụ chạy bằng code thay vì cố sửa bằng prompt**.

## Lưu ý

- Mỗi công cụ nên đảm nhận một nhiệm vụ đơn lẻ để Claude chọn đúng và điền tham số chính xác hơn.
- Với dữ liệu cần độ chính xác tuyệt đối như ngày giờ hay số tiền, luôn giao cho hàm code thay vì để model nhẩm.
- Đề thi thường hỏi tình huống chọn giữa viết thêm tool và chỉnh system prompt (chỉ dẫn chung cho cả cuộc hội thoại).

## Tự kiểm tra

1. Vì sao nên viết công cụ riêng để cộng trừ ngày giờ thay vì để Claude tự tính trong prompt?
   - A. Claude không đọc được định dạng ngày tháng.
   - B. Code tính toán tất định và chính xác, tránh sai lệch khi cộng nhiều ngày.
   - C. API cấm câu hỏi về thời gian nếu không khai báo tool.
   - D. Dùng tool luôn ít token (đơn vị văn bản model xử lý) hơn mọi prompt.
2. Trình tự gọi công cụ hợp lý khi người dùng nói *"nhắc tôi họp sau 3 ngày nữa"* là gì?
   - A. Đặt lời nhắc → Lấy ngày giờ hiện tại → Cộng khoảng thời gian.
   - B. Cộng khoảng thời gian → Đặt lời nhắc → Lấy ngày giờ hiện tại.
   - C. Lấy ngày giờ hiện tại → Cộng khoảng thời gian → Đặt lời nhắc.
   - D. Gọi ngay Đặt lời nhắc với chuỗi `"3 ngày nữa"`.
3. Nguyên tắc chính của bài học khi gặp giới hạn của model là gì?
   - A. Tăng `max_tokens` để model suy nghĩ lâu hơn.
   - B. Mở rộng năng lực bằng công cụ thay vì cố lách bằng prompt.
   - C. Huấn luyện lại model với dữ liệu lịch cá nhân.
   - D. Chuyển đầu ra sang JSON.

<details>
<summary>Đáp án</summary>

1. B: Hàm code cho kết quả tất định, không mắc lỗi cộng trừ ngày tháng.
2. C: Cần mốc hiện tại trước, cộng 3 ngày để ra thời điểm đích rồi mới tạo lời nhắc.
3. B: Khi cần dữ liệu thực, tính toán chuẩn hoặc hành động ngoài, giải pháp đúng là cung cấp công cụ.

</details>

## Nguồn

- [Project overview](https://academy.claude.com/courses/building-with-the-claude-api/project-overview)
- [Tool use with Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
