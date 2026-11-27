# W1-B3-01 · Kỹ thuật thiết kế prompt

> **Khoá:** Building with the Claude API · **Bài gốc:** Prompt engineering ([link](https://academy.claude.com/courses/building-with-the-claude-api)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu prompt engineering (kỹ thuật thiết kế prompt) và ba điều kiện cần chuẩn bị trước khi tối ưu.
- Phân biệt khi nào nên sửa prompt và khi nào nên đổi model, dùng RAG hay structured outputs.
- Nắm lộ trình áp dụng các kỹ thuật prompt theo vòng lặp dựa trên eval (bộ đánh giá).

## Nội dung chính

### Prompt engineering là gì và cần gì trước?

**Prompt engineering** (kỹ thuật thiết kế prompt) là việc viết và tinh chỉnh đầu vào để model trả về kết quả đúng tiêu chí, ổn định trên nhiều tình huống thật. Khác với trò chuyện ngẫu hứng, prompt trong sản phẩm cần hoạt động nhất quán ở quy mô lớn.

Trước khi chỉnh prompt, tài liệu Anthropic khuyến nghị bạn có đủ ba nền tảng:

1. **Tiêu chí thành công rõ ràng:** Biết chính xác thế nào là đầu ra đạt (định dạng, độ chính xác, giọng văn).
2. **Cách kiểm thử định lượng:** Có eval (bộ đánh giá) để đo tác động sau mỗi lần sửa.
3. **Prompt bản nháp đầu tiên:** Một phiên bản chạy được làm mốc so sánh, tự viết hoặc tạo từ công cụ sinh prompt.

Thiếu eval, bạn dễ sửa đúng một mẫu nhưng làm giảm chất lượng ở nhiều mẫu khác.

### Khi nào sửa prompt, khi nào chọn hướng khác?

Không phải lỗi nào cũng giải tối ưu bằng cách viết lại prompt:

| Vấn đề cần xử lý | Hướng ưu tiên | Lý do |
|---|---|---|
| Sai bố cục, thiếu ý, lệch giọng văn | Prompt engineering | Model đủ khả năng, chỉ cần chỉ dẫn rõ hơn |
| Phản hồi chậm hoặc chi phí cao | Đổi model hoặc chỉnh `effort` (mức nỗ lực) | Chuyển sang Haiku/Sonnet giảm độ trễ và phí trực tiếp hơn |
| Thiếu dữ liệu nội bộ hoặc tin mới | RAG (truy xuất rồi sinh) hoặc tool use (gọi công cụ) | Prompt không tự sinh được dữ liệu model chưa học |
| Cần JSON đúng tuyệt đối | Structured outputs (đầu ra có cấu trúc) | Ép theo JSON Schema ổn định hơn nhắc bằng chữ |

### Bản đồ kỹ thuật và vòng lặp cải tiến

Áp dụng các kỹ thuật từ đơn giản, tác động cao đến nâng cao:

1. **Rõ ràng và trực tiếp:** Viết chỉ dẫn mạch lạc kèm ngữ cảnh mục đích.
2. **Cụ thể hoá:** Nêu rõ phạm vi, định dạng và cách xử lý khi thiếu dữ liệu.
3. **Cấu trúc thẻ XML:** Tách chỉ dẫn, ngữ cảnh và dữ liệu bằng thẻ như `<instructions>`, `<input>`.
4. **Đưa ví dụ (`few-shot`):** Bổ sung 3–5 ví dụ đa dạng để cố định định dạng và phong cách.
5. **Gán vai trò:** Dùng system prompt (chỉ dẫn chung cho cả hội thoại) để định hướng chuyên môn.
6. **Kỹ thuật nâng cao:** Nối chuỗi bước (`prompt chaining` — tách tác vụ lớn thành các prompt nối tiếp) hoặc dùng thinking (suy nghĩ trước khi trả lời) cho suy luận phức tạp.

Trong mỗi vòng lặp, hãy sửa **một yếu tố**, chạy lại eval và đọc kỹ ca lỗi trước khi thêm quy tắc mới. Cách làm này giữ prompt gọn và tránh các chỉ dẫn mâu thuẫn.

## Lưu ý

- **Không phức tạp hoá sớm:** Chỉ dẫn rõ ràng kèm eval thường hiệu quả hơn nhồi nhiều kỹ thuật ngay từ đầu.
- **API hiện hành (11/2026):** Prefill (điền sẵn đầu lượt `assistant`) đã bị loại bỏ trên model mới (lỗi 400); thay bằng chỉ dẫn trực tiếp hoặc structured outputs.
- **Không ép in suy luận nội bộ ra text:** Trên `claude-opus-5-5`, yêu cầu tái hiện suy nghĩ nội bộ trong phản hồi dễ bị bộ lọc `reasoning_extraction` từ chối; hãy dùng adaptive thinking (suy luận thích ứng) với cấu hình hiển thị phù hợp.

## Tự kiểm tra

1. Ba điều kiện cần chuẩn bị trước khi tối ưu prompt là gì?
   - A. Giảm `temperature`, bật caching và dùng tool
   - B. Tiêu chí thành công rõ ràng, cách kiểm thử bằng eval và prompt bản nháp
   - C. Ít nhất 50 ví dụ `few-shot` và file XML mẫu
   - D. Chuyển sang kiến trúc multi-agent

2. Ứng dụng đã đạt độ chính xác nhưng quá chậm và tốn phí. Hướng nào hiệu quả nhất?
   - A. Thêm nhiều thẻ XML lồng nhau
   - B. Bổ sung ví dụ vào cuối prompt
   - C. Đổi sang model nhẹ hơn hoặc giảm `effort`
   - D. Dùng `prefill` để cắt ngắn câu trả lời

3. Vì sao nên thay đổi từng yếu tố một trong vòng lặp thiết kế prompt?
   - A. API giới hạn lượng chữ sửa mỗi lần
   - B. Để đo đúng tác động qua eval và tránh chỉ dẫn thừa
   - C. Thẻ XML không dùng chung được với ví dụ
   - D. Để hệ thống tự bật prompt caching

<details>
<summary>Đáp án</summary>

1. B: Ba nền tảng này giúp xác định đích đến và đo được mức cải thiện thực tế.
2. C: Độ trễ và chi phí thường tối ưu tốt hơn bằng chọn model hoặc chỉnh `effort` thay vì sửa chữ.
3. B: Cô lập từng thay đổi kết hợp eval giúp biết chính xác yếu tố nào làm tăng hoặc giảm chất lượng.

</details>

## Nguồn

- [Building with the Claude API](https://academy.claude.com/courses/building-with-the-claude-api)
- [Prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.
