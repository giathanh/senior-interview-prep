# W2-D06 · Viết prompt cho model mới: thinking, effort và chỉ dẫn tích cực

> **Khoá:** Prompt engineering (tài liệu chính thức) · **Bài gốc:** Prompting best practices; Prompting Claude Opus 5.5 ([link](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)) · **Đọc:** ~6 phút

## Bạn sẽ học được gì

- Cấu hình thinking đúng trên model mới và đọc phản hồi theo loại khối.
- Dùng `output_config.effort` làm cần gạt chính cho độ sâu suy luận, độ trễ và chi phí.
- Viết chỉ dẫn tích cực (nói cần làm gì) kèm lý do, thay vì liệt kê điều cấm.
- Gỡ các đoạn prompt viết cho model cũ đang gây phản tác dụng.

## Nội dung chính

### Thinking trên model mới

Từ Claude 4.6, thinking (suy nghĩ trước khi trả lời) dùng chế độ **adaptive**: `thinking: {"type": "adaptive"}`. Model tự quyết nghĩ bao lâu dựa vào `effort` và độ khó câu hỏi. Điểm hay bị hỏi:

- Trên `claude-opus-5-5`, thinking **luôn bật**. Gửi `thinking: {"type": "disabled"}` trả lỗi 400 ở mọi mức `effort`.
- `budget_tokens` (cách cấu hình thinking thủ công cũ) trả lỗi 400 từ Claude 4.7 trở đi.
- Trên các model Claude 5, `display` mặc định là `"omitted"`: khối thinking vẫn có nhưng trường `thinking` rỗng. Muốn đọc bản tóm tắt suy luận, đặt `"display": "summarized"`.
- Đọc phản hồi theo `type` từng khối, đừng giả định `content[0]` là text.

### Effort là cần gạt chính

`output_config.effort` (mức nỗ lực) ảnh hưởng **mọi** token đầu ra: thinking, câu trả lời và cả tool call.

| Mức | Khi nào dùng |
|---|---|
| `low` | Tác vụ đơn giản, cần nhanh và rẻ, ví dụ subagent |
| `medium` | Mặc định trên Opus 5.5, cân bằng tốc độ và chất lượng |
| `high` | Suy luận phức tạp, code khó; mặc định trên đa số model khác |
| `xhigh`, `max` | Chỉ khi eval cho thấy chất lượng thật sự tăng |

Các nguyên tắc từ tài liệu:

- **Đặt `effort` tường minh** và thử nhiều mức trên eval. Cùng tên mức nhưng lượng suy nghĩ khác nhau giữa các model.
- **Muốn bớt suy nghĩ, hạ `effort` trước**, đáng tin hơn chỉ dẫn trong prompt.
- **`effort` không phải giới hạn token.** Giới hạn cứng là `max_tokens`, tính cả thinking lẫn câu trả lời. Ở mức cao, đặt `max_tokens` đủ lớn.
- **Giữ `effort` cố định trong hội thoại có cache.** Đổi giữa chừng thì dùng per-message effort (beta) để không mất cache.

### Gỡ prompt cũ đang phản tác dụng

- **Câu "hãy suy nghĩ kỹ" trong chatbot.** Theo thử nghiệm của Anthropic, bỏ câu này giúp phản hồi bắt đầu sớm hơn mà chất lượng không giảm rõ.
- **Yêu cầu viết suy luận ra câu trả lời.** Trên Opus 5.5 có thể bị từ chối với loại `reasoning_extraction`. Đọc thinking tóm tắt thay thế.
- **Lời lẽ ép buộc** như "If in doubt, use [tool]" khiến model mới gọi tool quá mức.
- **Prefill** để ép định dạng: trả lỗi 400, chuyển sang structured outputs.

### Chỉ dẫn tích cực và có lý do

- **Nói cần làm gì, không chỉ nói cấm gì.** Thay "Không dùng markdown" bằng "Viết thành các đoạn văn liền mạch".
- **Kèm lý do.** "Câu trả lời được đọc bằng giọng máy, nên không dùng dấu ba chấm" tốt hơn "KHÔNG dùng dấu ba chấm", vì Claude khái quát từ lý do.
- **Muốn nhiều hơn thì nói rõ**, ví dụ "làm vượt mức cơ bản".
- **Viết prompt theo phong cách đầu ra mong muốn.** Prompt ít markdown giúp đầu ra ít markdown.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

# Chỉ dẫn tích cực, có lý do; không có câu "hãy suy nghĩ kỹ"
SYSTEM = (
    "Câu trả lời sẽ hiển thị trong ứng dụng chat trên điện thoại, nên viết thành "
    "2–3 đoạn văn ngắn, câu đơn giản. Nếu cần code, đặt trong một khối code duy nhất."
)

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,  # giới hạn cứng, tính cả thinking lẫn câu trả lời
    system=SYSTEM,
    thinking={"type": "adaptive", "display": "summarized"},  # luôn bật trên Opus 5.5
    output_config={"effort": "low"},  # cần gạt chính: thử low trước, đo eval rồi mới tăng
    messages=[{"role": "user", "content": "So sánh list và tuple trong Python."}],
)

# Đọc theo loại khối, không giả định content[0] là text
for block in response.content:
    if block.type == "thinking":
        print("[Tóm tắt suy luận]", block.thinking)
    elif block.type == "text":
        print(block.text)

print("stop_reason:", response.stop_reason)  # "max_tokens" nghĩa là max_tokens quá nhỏ
```

## Lưu ý

- Tutorial cũ dùng `budget_tokens`, `temperature` hay prefill đều trả lỗi 400 trên model mới.
- `adaptive` là chế độ thinking, không phải giá trị của `effort`. Viết `effort: "adaptive"` là sai.
- Bỏ `effort` trên Opus 5.5 tương đương `medium`, trên Opus 5 là `high`.
- Mức `effort` đúng phải chọn qua eval ([W2-D01](01-quy-trinh-tieu-chi-thanh-cong-eval-va-lap.md)).

## Tự kiểm tra

1. Request tới `claude-opus-5-5` có `thinking: {"type": "disabled"}`. Kết quả là gì?
   - A. Model trả lời không suy nghĩ
   - B. Lỗi 400
   - C. Model tự chuyển sang `effort: "low"`
   - D. Thinking bị ẩn nhưng vẫn chạy
2. Chatbot chạy Opus 5.5 phản hồi chậm vì nghĩ lâu. Bước đầu tiên nên làm là gì?
   - A. Thêm `budget_tokens: 1024`
   - B. Thêm "hãy suy nghĩ thật kỹ" vào system prompt
   - C. Hạ `output_config.effort` và đo lại chất lượng
   - D. Đặt `temperature=0`
3. Chỉ dẫn nào hiệu quả hơn trên model mới?
   - A. "TUYỆT ĐỐI KHÔNG dùng gạch đầu dòng"
   - B. "Viết thành đoạn văn liền mạch, vì nội dung được chèn vào email cho khách hàng"
   - C. "Không markdown. Không danh sách. Không in đậm."
   - D. "If in doubt, use bullet points"

<details>
<summary>Đáp án</summary>

1. B: Thinking luôn bật trên Opus 5.5, tắt thinking trả lỗi 400 ở mọi mức `effort`.
2. C: Hạ `effort` giảm suy nghĩ đáng tin nhất. A và D trả lỗi 400.
3. B: Nói cần làm gì và kèm lý do giúp Claude khái quát đúng.

</details>

## Nguồn

- [Prompting Claude Opus 5.5](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5)
- [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking)
- Nhóm D không có bài giảng trên Claude Academy. Bài viết dựa trên tài liệu chính thức.
