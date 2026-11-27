# W1-B2-01 · Đánh giá prompt (Prompt evaluation)

> **Khoá:** Building with the Claude API · **Bài gốc:** Prompt evaluation ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Giải thích vì sao cần **eval** (bộ đánh giá) thay vì thử **prompt** (nội dung gửi cho model) theo cảm tính.
- Đặt tiêu chí thành công (success criteria) cụ thể, đo lường được, khả thi và phù hợp.
- So sánh nhanh ba cách chấm điểm: bằng code, bằng model và bằng con người.

## Nội dung chính

### Vì sao không thể chỉnh prompt theo cảm tính

Thử tay vài câu hỏi rồi thấy "có vẻ ổn" rất dễ gây sai lầm: sửa hướng dẫn cho ca A thường vô tình làm hỏng ca B mà bạn không biết. **Eval** (bộ đánh giá — bộ test đo chất lượng đầu ra của model) đóng vai trò như unit test cho ứng dụng AI. Có eval, bạn đo được bằng con số liệu việc sửa prompt, đổi model (ví dụ `claude-opus-5-5` sang `claude-sonnet-5-5`) hay chỉnh **effort** (mức nỗ lực) thực sự tốt hơn hay tệ đi.

### Đặt tiêu chí thành công (Success criteria)

Trước khi viết bài test, hãy định nghĩa rõ thế nào là "đạt" theo bốn đặc tính:

- **Cụ thể (Specific):** Nêu rõ hành vi mong muốn, ví dụ *"phân loại cảm xúc tích cực, tiêu cực, trung tính"* thay vì *"phân loại tốt"*.
- **Đo lường được (Measurable):** Gắn chỉ số định lượng (accuracy, F1, độ trễ) hoặc thang định tính rõ ràng (Likert 1–5). Ngay cả an toàn cũng đo được, ví dụ *dưới 0,1% trên 10.000 lượt bị gắn cờ độc hại*.
- **Khả thi (Achievable):** Phù hợp năng lực model hiện tại và mức cải thiện thực tế so với bản nền (baseline).
- **Phù hợp (Relevant):** Gắn mục tiêu sản phẩm: y tế ưu tiên độ chính xác và bảo mật; chatbot hỏi đáp nhanh ưu tiên độ trễ và chi phí.

Các tiêu chí phổ biến gồm: độ chính xác, tính nhất quán, mạch lạc, giọng điệu, bảo mật dữ liệu, tận dụng ngữ cảnh, độ trễ và chi phí.

### Ba phương pháp chấm điểm eval

Mỗi eval cần một **grader** (bộ chấm điểm — code hoặc model dùng để chấm kết quả):

| Phương pháp | Tốc độ & chi phí | Điểm mạnh | Hạn chế |
|---|---|---|---|
| **Code-based** (bằng code) | Nhanh, rẻ nhất | Nhất quán 100%, dễ mở rộng | Thiếu linh hoạt với câu trả lời mở |
| **LLM-based** (**LLM judge**) | Nhanh, chi phí thấp | Chấm được giọng điệu, mạch lạc, logic phức tạp | Cần kiểm chứng độ tin cậy trước khi mở rộng |
| **Human** (con người) | Chậm, đắt nhất | Chất lượng và độ linh hoạt cao nhất | Khó chạy lặp lại ở quy mô lớn |

## Lưu ý

- **Có eval trước khi tối ưu sâu:** Thiếu thước đo chuẩn, mọi vòng lặp sửa prompt hay nâng cấp model đều mơ hồ.
- **Theo dõi đa chiều:** Prompt mới có thể tăng nhẹ độ chính xác nhưng tốn gấp đôi **token** (đơn vị văn bản model xử lý và tính phí) và độ trễ; hãy đo cả ba.
- **Không lạm dụng chấm tay:** Dành con người để tạo chuẩn và hiệu chuẩn **LLM judge** (model chấm điểm); chạy hồi quy hằng ngày nên tự động hoá.

## Tự kiểm tra

1. Tiêu chí nào dưới đây đạt chuẩn cụ thể và đo lường được?
   - A. Chatbot phải trả lời hay và tự nhiên.
   - B. Đạt F1 tối thiểu 0,85 trên tập 1.000 đánh giá sản phẩm và độ trễ trung vị dưới 2 giây.
   - C. Model không bao giờ được sai.
   - D. Phản hồi thân thiện như người thật.
2. Để đánh giá sự đồng cảm trong giọng điệu chăm sóc khách hàng trên hàng nghìn ca, phương pháp nào phù hợp nhất?
   - A. So khớp chuỗi chính xác bằng code (`==`).
   - B. Chấm tay toàn bộ sau mỗi lần sửa prompt.
   - C. LLM-based grading kèm thang tiêu chí rõ ràng sau khi đã hiệu chuẩn.
   - D. Không thể đánh giá giọng điệu.
3. Vì sao cần đo cả chất lượng, độ trễ và chi phí trong cùng một bộ eval?
   - A. Vì Messages API bắt buộc khai báo tiêu chí eval.
   - B. Vì sửa prompt có thể tăng nhẹ độ chính xác nhưng làm tăng mạnh chi phí token hoặc thời gian phản hồi.
   - C. Vì các chỉ số định lượng không thể dùng riêng lẻ.
   - D. Vì độ trễ luôn tỷ lệ nghịch với độ chính xác.

<details>
<summary>Đáp án</summary>

1. B: Có chỉ số định lượng rõ ràng (F1 ≥ 0,85, độ trễ < 2 giây) và tập kiểm thử cụ thể.
2. C: LLM judge chấm tốt các tiêu chí có sắc thái như giọng điệu và mở rộng được ở quy mô lớn.
3. B: Đo đa chiều tránh đánh đổi quá lớn về chi phí hoặc độ trễ để lấy mức tăng chất lượng nhỏ.

</details>

## Nguồn

- [Building with the Claude API · Prompt evaluation](https://academy.claude.com/courses/building-with-the-claude-api)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.
