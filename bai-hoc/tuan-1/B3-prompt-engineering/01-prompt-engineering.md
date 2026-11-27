# W1-B3-01 · Kỹ thuật thiết kế prompt

> **Khoá:** Building with the Claude API · **Bài gốc:** Prompt engineering ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu prompt engineering (kỹ thuật thiết kế prompt) và ba điều kiện cần có trước khi tinh chỉnh prompt.
- Chọn đúng hướng cải thiện chất lượng, độ trễ hoặc chi phí thay vì cố sửa mọi lỗi bằng prompt.
- Nắm lộ trình áp dụng các kỹ thuật cốt lõi theo vòng lặp dựa trên eval (bộ đánh giá).

## Nội dung chính

### Prompt engineering là gì và cần chuẩn bị gì?

**Prompt engineering** (kỹ thuật thiết kế prompt) là việc viết và tinh chỉnh đầu vào để model trả về kết quả đúng tiêu chí, ổn định ở quy mô thực tế.

Trước khi chỉnh prompt, tài liệu Anthropic khuyến nghị bạn có đủ ba nền tảng:

1. **Tiêu chí thành công rõ ràng:** Định nghĩa cụ thể đầu ra đạt chuẩn (định dạng, độ chính xác, giọng văn).
2. **Cách kiểm thử định lượng:** Có eval (bộ đánh giá) để đo tác động mỗi lần sửa.
3. **Bản nháp prompt đầu tiên:** Một phiên bản chạy được làm mốc so sánh.

Thiếu eval, bạn dễ sửa đúng một ca nhưng làm hỏng nhiều ca khác.

### Khi nào sửa prompt, khi nào chọn hướng khác?

| Vấn đề | Hướng ưu tiên | Lý do |
|---|---|---|
| Sai bố cục, thiếu ý, lệch giọng | Prompt engineering | Model đủ năng lực, chỉ cần chỉ dẫn rõ hơn |
| Chậm hoặc tốn chi phí | Đổi model hoặc chỉnh `effort` (mức nỗ lực) | Chọn Haiku/Sonnet giảm độ trễ và phí trực tiếp hơn |
| Thiếu dữ liệu nội bộ/mới | RAG (truy xuất rồi sinh) hoặc tool use (gọi công cụ) | Prompt không tự tạo dữ liệu model chưa học |
| Cần JSON đúng tuyệt đối | Structured outputs (đầu ra có cấu trúc) | Ép theo JSON Schema ổn định hơn nhắc bằng chữ |

### Lộ trình kỹ thuật và vòng lặp cải tiến

Áp dụng kỹ thuật theo thứ tự từ đơn giản đến nâng cao:

1. **Rõ ràng và trực tiếp:** Nêu yêu cầu mạch lạc kèm mục đích.
2. **Cụ thể hoá:** Quy định phạm vi, định dạng và cách xử lý khi thiếu dữ liệu.
3. **Thẻ XML:** Tách chỉ dẫn, ngữ cảnh và dữ liệu bằng thẻ như `<instructions>`, `<input>`.
4. **Ví dụ (`few-shot`):** Đưa 3–5 ví dụ đa dạng để cố định định dạng và giọng văn.
5. **Gán vai trò:** Dùng system prompt (chỉ dẫn chung cho hội thoại) để định hướng chuyên môn.
6. **Kỹ thuật nâng cao:** Nối chuỗi prompt (`prompt chaining`) hoặc dùng thinking (suy nghĩ trước khi trả lời) cho bài toán khó.

Mỗi vòng lặp chỉ sửa **một yếu tố**, chạy lại eval rồi đọc ca sai trước khi thêm quy tắc mới.

## Lưu ý

- **Không phức tạp hoá sớm:** Chỉ dẫn rõ ràng kèm eval thường hiệu quả hơn nhồi nhiều kỹ thuật cùng lúc.
- **API hiện hành (11/2026):** Prefill (điền sẵn đầu lượt `assistant`) đã bị loại bỏ trên model mới (lỗi 400); thay bằng chỉ dẫn trực tiếp hoặc structured outputs.
- **Không ép in suy luận nội bộ:** Trên `claude-opus-5-5`, yêu cầu tái hiện suy nghĩ nội bộ trong phản hồi dễ bị bộ lọc `reasoning_extraction` từ chối; hãy dùng adaptive thinking (suy luận thích ứng).

## Tự kiểm tra

1. Ba điều kiện cần chuẩn bị trước khi tối ưu prompt là gì?
   - A. Giảm `temperature`, bật caching và dùng tool
   - B. Tiêu chí thành công, cách kiểm thử bằng eval và prompt bản nháp
   - C. Ít nhất 50 ví dụ `few-shot` và file XML
   - D. Chuyển sang kiến trúc multi-agent

2. Ứng dụng đã đạt độ chính xác nhưng quá chậm và tốn phí. Hướng nào hiệu quả nhất?
   - A. Thêm nhiều thẻ XML lồng nhau
   - B. Bổ sung ví dụ vào cuối prompt
   - C. Đổi sang model nhẹ hơn hoặc giảm `effort`
   - D. Dùng `prefill` để rút ngắn câu trả lời

3. Vì sao nên thay đổi từng yếu tố một trong vòng lặp thiết kế prompt?
   - A. API giới hạn lượng chữ sửa mỗi lần
   - B. Để đo đúng tác động qua eval và tránh chỉ dẫn thừa
   - C. Thẻ XML không dùng chung được với ví dụ
   - D. Để hệ thống tự bật prompt caching

<details>
<summary>Đáp án</summary>

1. B: Ba nền tảng này giúp biết rõ đích đến và đo được mức cải thiện thực tế.
2. C: Độ trễ và chi phí tối ưu trực tiếp hơn bằng chọn model hoặc chỉnh `effort`.
3. B: Cô lập từng thay đổi kết hợp eval giúp xác định đúng nguyên nhân tăng giảm điểm số.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.
