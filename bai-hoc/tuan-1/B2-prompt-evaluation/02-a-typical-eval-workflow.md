# W1-B2-02 · Quy trình đánh giá prompt tiêu chuẩn

> **Khoá:** Building with the Claude API · **Bài gốc:** A typical eval workflow ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Trình bày vòng lặp chuẩn từ thiết kế **eval** (bộ đánh giá) đến phát hành **prompt** (nội dung gửi cho model).
- Áp dụng ba nguyên tắc thiết kế eval: bám tác vụ thật, tự động hoá và ưu tiên độ phủ số lượng.
- Phân biệt tập phát triển (dev set) và tập giữ lại (held-out test set) để tránh tối ưu lệch.

## Nội dung chính

### Vòng lặp 5 bước của quy trình eval

Phát triển prompt chuyên nghiệp vận hành theo vòng lặp đo lường thay vì sửa cảm tính:

1. **Chuẩn bị ca kiểm thử và tiêu chí:** Thu thập các ca đại diện cho bài toán thực tế kèm ca biên (edge case) và chọn **grader** (bộ chấm điểm).
2. **Viết prompt bản nền (baseline):** Tạo phiên bản đơn giản trước để lấy mốc điểm xuất phát.
3. **Chạy eval và ghi nhận điểm:** Đưa toàn bộ ca qua model, chấm tự động và lưu kết quả chi tiết của từng ca.
4. **Phân tích lỗi và tinh chỉnh:** Đọc các ca thất bại, gom nhóm nguyên nhân (như sai định dạng, thiếu quy tắc xử lý ngoại lệ), sửa prompt rồi chạy lại để xác nhận điểm tăng thật sự và không làm hỏng ca cũ.
5. **Kiểm chứng cuối và phát hành:** Khi đạt ngưỡng mục tiêu, chạy xác nhận một lần trên tập giữ lại (held-out test set) rồi mới đưa ra production.

### Ba nguyên tắc thiết kế eval

Tài liệu chính thức nhấn mạnh ba nguyên tắc cốt lõi:

- **Bám sát tác vụ thật:** Phản ánh đúng phân phối thực tế của người dùng, gồm ca biên như dữ liệu rỗng, quá dài, lạc đề hoặc mơ hồ.
- **Tự động hoá tối đa:** Cấu trúc ca test để máy chấm được (trắc nghiệm, khớp chuỗi, code grader hoặc **LLM judge** — model chấm điểm).
- **Ưu tiên số lượng có chấm tự động:** Bộ eval lớn chạy tự động mang lại tín hiệu ổn định và phát hiện hồi quy tốt hơn vài chục ca chấm tay.

### Tách tập phát triển và tập giữ lại

Nếu lặp lại chỉnh prompt trên cùng 50 ca, bạn dễ rơi vào **overfitting** (học tủ — vá đúng 50 ca đó nhưng gặp dữ liệu mới vẫn sai). Hãy tách riêng **dev set** để tinh chỉnh và **held-out test set** để kiểm chứng lần cuối trước khi phát hành.

## Lưu ý

- **Đổi từng yếu tố một:** Mỗi vòng lặp chỉ đổi một biến (prompt, model hoặc **effort** — mức nỗ lực) để biết chính xác nguyên nhân thay đổi điểm.
- **Lưu vết phiên bản:** Ghi lại mã prompt, model ID (ví dụ `claude-opus-5-5`) và ngày chạy để phát hiện hồi quy khi nâng cấp model.
- **Biến lỗi thật thành test case:** Mọi lỗi mới từ người dùng thật nên được bổ sung ngay vào bộ eval để không tái diễn.

## Tự kiểm tra

1. Trong quy trình eval tiêu chuẩn, bước nào diễn ra ngay sau khi chạy xong một lượt eval và có điểm số?
   - A. Phát hành thẳng lên production.
   - B. Phân tích các ca sai để tìm nguyên nhân chung rồi tinh chỉnh prompt.
   - C. Xoá hết các ca bị sai khỏi tập dữ liệu.
   - D. Đổi ngẫu nhiên sang model khác mà không xem kết quả.
2. Vì sao cần giữ riêng một **held-out test set** không dùng trong quá trình lặp chỉnh prompt?
   - A. Để giảm số lượng ca phải chạy khi bắt đầu.
   - B. Để tránh tình trạng prompt chỉ khớp tốt với tập phát triển (overfitting) nhưng kém trên dữ liệu mới.
   - C. Vì Messages API không cho chạy quá 100 request trên một tập dữ liệu.
   - D. Để thay thế hoàn toàn bộ chấm điểm tự động.
3. Theo nguyên tắc thiết kế eval của Anthropic, lựa chọn nào thường hiệu quả hơn khi lặp cải thiện prompt?
   - A. 10 ca chấm tay thật kỹ sau mỗi lần sửa.
   - B. Không dùng bộ test, chỉ đọc trực tiếp 3 câu trả lời mẫu.
   - C. Bộ eval quy mô lớn (hàng trăm đến hàng nghìn ca) dùng bộ chấm điểm tự động.
   - D. Chỉ kiểm thử các ca dễ và loại bỏ toàn bộ ca biên.

<details>
<summary>Đáp án</summary>

1. B: Phân tích lỗi trên các ca thất bại giúp sửa đúng nguyên nhân gốc thay vì đoán mò.
2. B: Tập held-out đo khả năng tổng quát hoá thực sự của prompt trên dữ liệu chưa từng thấy lúc tinh chỉnh.
3. C: Quy mô lớn kèm chấm tự động cho phép lặp nhanh và phát hiện hồi quy đáng tin cậy hơn vài ca chấm tay.

</details>

## Nguồn

- [Building with the Claude API · A typical eval workflow](https://academy.claude.com/courses/building-with-the-claude-api)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.
