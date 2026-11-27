# W1-A06 · Thinking là gì?

> **Khoá:** Claude Platform 101 · **Bài gốc:** What is thinking? ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~5 phút

## Bạn sẽ học được gì

- Giải thích được vì sao thinking giúp cải thiện chất lượng ở bài toán lập trình, toán học và agent nhiều bước.
- Cấu hình đúng adaptive thinking kết hợp `output_config.effort` trên các model Claude hiện hành.
- Hiểu cách đọc block `thinking`, quy tắc truyền lại `signature` và cách tính phí token suy luận.

## Nội dung chính

### Thinking là gì và vì sao cần thiết

Nếu phải trả lời ngay trong một lượt sinh duy nhất, model không có chỗ nháp hay tự kiểm tra lại hướng giải. **thinking** (suy nghĩ trước khi trả lời) cho phép Claude phân tích đề bài, thử phương án, kiểm tra bước trung gian và bỏ hướng sai trước khi tạo câu trả lời cuối. Phần suy luận này được tách riêng vào **content block** (một phần của tin nhắn) kiểu `thinking` nằm trước block `text`. Trong **vòng lặp agent** (gọi model → chạy tool → gửi kết quả → lặp), thinking còn tự động xen kẽ giữa các lần **tool use** (gọi công cụ) để đánh giá kết quả trước khi quyết định bước tiếp theo.

### Adaptive thinking và tham số `effort`

Trên các model hiện hành, thinking vận hành theo cơ chế thích ứng (**adaptive thinking**): với từng request, model tự đánh giá độ phức tạp để quyết định có cần suy luận hay không và sâu đến mức nào. Câu hỏi đơn giản có thể trả lời thẳng để giảm độ trễ, còn bài toán khó sẽ kích hoạt suy luận sâu.

Bạn điều hướng độ kỹ của suy luận thông qua tham số `output_config.effort` (**effort** — mức nỗ lực, ví dụ `low`, `medium`, `high`, `xhigh`, `max`). Trên `claude-opus-5-5`, thinking luôn bật và `effort` mặc định là `medium`.

### Hiển thị, chữ ký và chi phí token

- **Hiển thị (`display`):** đặt `"summarized"` để nhận bản tóm tắt quá trình suy luận trong `block.thinking`; giá trị `"omitted"` (mặc định trên nhiều model) trả về trường `thinking` rỗng.
- **Chữ ký (`signature`):** mỗi block `thinking` mang một chuỗi mã hoá phần suy luận đầy đủ. Khi gửi tiếp trong **hội thoại nhiều lượt** (cuộc hội thoại có nhiều lượt hỏi đáp) hoặc vòng lặp tool, bạn phải giữ nguyên block `thinking` kèm `signature` đó.
- **Chi phí:** toàn bộ **token** (đơn vị văn bản model xử lý và tính phí) dành cho suy luận đều được tính như output token (kể cả khi `display` là `"omitted"`) và trừ chung vào giới hạn `max_tokens`.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,  # Đặt đủ lớn vì cả thinking và text đều tính vào max_tokens
    thinking={"type": "adaptive", "display": "summarized"},
    output_config={"effort": "high"},  # Điều chỉnh độ sâu suy luận thay cho budget_tokens
    messages=[
        {
            "role": "user",
            "content": "Tìm ước chung lớn nhất của 1071 và 462 và giải thích từng bước.",
        }
    ],
)

for block in response.content:
    if block.type == "thinking":
        print("--- Tóm tắt suy luận ---")
        print(block.thinking)
    elif block.type == "text":
        print("--- Câu trả lời ---")
        print(block.text)
```

## Lưu ý

- **Khác với tài liệu và bài giảng cũ:** `budget_tokens` đã bị loại bỏ trên các model mới và trả lỗi `400`. Luôn dùng `thinking: {"type": "adaptive"}` và điều chỉnh bằng `output_config.effort`.
- Trên `claude-opus-5-5` và `claude-fable-5-2`, thinking luôn bật; truyền `thinking: {"type": "disabled"}` sẽ gây lỗi `400`.
- Đừng giả định mọi lượt phản hồi đều có block `thinking`, vì ở câu hỏi đơn giản adaptive thinking có thể bỏ qua bước suy luận.
- Đặt `max_tokens` đủ rộng khi dùng mức `effort` cao vì token suy luận và văn bản trả lời dùng chung ngân sách này.

## Tự kiểm tra

1. Trên `claude-opus-5-5`, cách đúng để kiểm soát độ sâu suy luận là gì?
   - A. Truyền `thinking: {"type": "enabled", "budget_tokens": 4000}`
   - B. Điều chỉnh `output_config: {"effort": ...}` kết hợp `thinking: {"type": "adaptive"}`
   - C. Tăng tham số `temperature` lên 1.0
   - D. Gửi thêm `thinking: {"type": "disabled"}` khi muốn giảm chi phí
2. Khi đặt `display: "omitted"`, token suy luận của Claude được tính phí như thế nào?
   - A. Miễn phí hoàn toàn vì không trả nội dung suy luận về cho client
   - B. Tính bằng một nửa giá input token
   - C. Vẫn tính như output token bình thường và tính chung vào `max_tokens`
   - D. Chỉ tính phí khi có gọi tool
3. Vì sao bạn phải giữ nguyên block `thinking` cùng trường `signature` khi nối phản hồi vào lịch sử hội thoại nhiều lượt có dùng tool?
   - A. Để trình duyệt hiển thị đẹp hơn
   - B. Để API xác thực và khôi phục mạch suy luận gốc của model cho lượt tiếp theo
   - C. Để không cần truyền `max_tokens` ở lượt sau
   - D. Để bỏ qua kiểm tra schema của tool

<details>
<summary>Đáp án</summary>

1. B: `budget_tokens` đã bị loại bỏ trên model mới (lỗi 400); bạn dùng adaptive thinking và điều chỉnh độ sâu bằng `output_config.effort`.
2. C: Dù ẩn bản tóm tắt bằng `"omitted"`, model vẫn sinh token suy luận nên vẫn tính phí như output token và trừ vào `max_tokens`.
3. B: `signature` chứa bản mã hoá suy luận đầy đủ giúp Claude duy trì mạch lập luận chính xác ở các lượt kế tiếp.

</details>

## Nguồn

- [Claude Platform 101 · What is thinking?](https://academy.claude.com/courses/claude-platform-101)
- [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking)
- [Steering thinking](https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost)
- [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.
