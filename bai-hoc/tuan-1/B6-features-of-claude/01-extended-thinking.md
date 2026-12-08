# W1-B6-01 · Thinking trong ứng dụng thực tế (Extended thinking)

> **Khoá:** Building with the Claude API · **Bài gốc:** Extended thinking ([link](https://academy.claude.com/courses/building-with-the-claude-api/extended-thinking)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Quyết định khi nào nên dùng nhiều thinking, khi nào nên giảm, dựa trên chi phí và độ trễ.
- Chuyển code bài giảng (dùng `budget_tokens`) sang adaptive thinking và `effort` của API hiện hành.
- Xử lý đúng block `redacted_thinking`, thinking trong vòng lặp tool và tác động lên prompt caching.

## Nội dung chính

Bài này bổ sung cho [W1-A06](../A-claude-platform-101/06-what-is-thinking.md). A06 đã giải thích thinking là gì, block `thinking`, `display` và `signature`. Bài này tập trung vào cách dùng trong code thật.

### Khi nào dùng thinking

Bài giảng nêu ba lợi ích: suy luận tốt hơn ở bài toán phức tạp, chính xác hơn ở câu hỏi khó, và thấy được hướng suy luận để gỡ lỗi prompt. Đổi lại có ba cái giá: tốn thêm token output, chậm hơn, và code xử lý phản hồi phức tạp hơn vì có thêm loại block.

Lời khuyên của bài giảng là **tối ưu prompt trước, rồi mới tăng thinking**. Chạy eval với prompt đã sửa kỹ; chỉ khi độ chính xác vẫn chưa đạt mới cho model suy nghĩ nhiều hơn. Đây cũng là thứ tự ở [W4-L03](../../tuan-4/L-intro-evals/03-iterate-the-prompt-before-you-upgrade-the-model.md): sửa prompt → tăng `effort` → cuối cùng mới đổi model.

### Từ `budget_tokens` sang `effort`

Bài giảng dùng Claude Haiku 4.5 và bật thinking bằng `thinking: {"type": "enabled", "budget_tokens": N}`, với `budget_tokens` tối thiểu 1024 và `max_tokens` phải lớn hơn budget. Cách này nay là **legacy**: Claude 4.7 trở về sau trả lỗi 400 khi gặp `budget_tokens`.

Trên model hiện hành, bạn không đặt ngân sách thinking. Có hai nút điều khiển:

| Nút | Loại | Tác dụng |
|---|---|---|
| `output_config.effort` | Mềm | Định hướng mức độ và tần suất model suy nghĩ (`low` → `max`) |
| `max_tokens` | Cứng | Giới hạn tổng output, gồm cả thinking lẫn câu trả lời |

Với adaptive thinking, model tự quyết định từng request có cần nghĩ hay không. Muốn model nghĩ ít đi, **hạ `effort` trước**. Chỉ dẫn bằng lời trong system prompt ("trả lời thẳng khi câu hỏi đơn giản") cũng có tác dụng, nhưng phụ thuộc cách diễn đạt. Tài liệu ghi rằng trên Sonnet 5.5 và Haiku 5.5, dặn bằng lời không giảm thinking một cách ổn định.

Nếu gặp `stop_reason: "max_tokens"` ở `effort` cao, có hai cách: tăng `max_tokens` nếu câu đó thật sự cần suy luận, hoặc hạ `effort` nếu model đang nghĩ thừa.

### Redacted thinking

Đôi khi phản hồi chứa block `redacted_thinking`: một phần suy luận bị hệ thống an toàn che đi. Block này có trường `data` đã mã hoá, không đọc được. Bạn vẫn phải gửi lại nó nguyên vẹn ở lượt sau, giống block `thinking`.

Lỗi hay gặp là lọc block theo `block.type == "thinking"` khi lưu lịch sử. Cách lọc này âm thầm bỏ mất `redacted_thinking` và làm hỏng hội thoại có tool. Cách an toàn nhất là nối nguyên `response.content` vào lượt `assistant`.

### Thinking với tool use và cache

- **Một vòng lặp tool là một lượt `assistant`.** Không đổi cấu hình thinking giữa lúc gửi `tool_use` và trả `tool_result`. Nếu đổi, API không báo lỗi mà âm thầm tắt thinking cho request đó. Muốn đổi thì đổi giữa hai lượt người dùng.
- **Ép tool:** `tool_choice` kiểu `any` hoặc `tool` không dùng được với chế độ `budget_tokens` cũ. Trên Opus 5.5 và Sonnet 5.5, hai kiểu này đều trả lỗi 400 (xem [W1-A05](../A-claude-platform-101/05-what-is-tool-use.md)).
- **Cache:** cấu hình thinking và mức `effort` được đưa vào prompt. Đổi một trong hai làm mất cache ở phần `messages` (trên một số model, mất cả cache của `tools` và `system`). Vì vậy hãy giữ cố định chúng trong một cuộc hội thoại. Chi tiết về cache ở [W1-B6-05](05-prompt-caching.md).

### Đo chi phí thinking

Bạn bị tính tiền cho toàn bộ token thinking, kể cả khi `display` là `"omitted"` hoặc chỉ nhận bản tóm tắt. Trường `usage.output_tokens_details.thinking_tokens` cho biết bao nhiêu phần trong `output_tokens` là suy luận. Ghi lại số này cùng điểm eval để biết tăng `effort` có đáng tiền không.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()
messages = [{"role": "user", "content": "Một hồ có 3 vòi... (bài toán nhiều bước)"}]

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,                     # đủ chỗ cho cả thinking và câu trả lời
    thinking={"type": "adaptive"},        # không dùng budget_tokens
    output_config={"effort": "high"},     # nút điều khiển chính
    messages=messages,
)

if response.stop_reason == "max_tokens":
    print("Bị cắt: tăng max_tokens hoặc hạ effort")

# Đếm loại block, gồm cả redacted_thinking
for block in response.content:
    if block.type in ("thinking", "redacted_thinking"):
        print("Có block", block.type)
    elif block.type == "text":
        print(block.text)

# Bao nhiêu output token là suy luận (có thể không có nếu model không nghĩ)
details = getattr(response.usage, "output_tokens_details", None)
print("thinking_tokens:", getattr(details, "thinking_tokens", 0))

# Lưu lịch sử: nối NGUYÊN response.content, không lọc theo type
messages.append({"role": "assistant", "content": response.content})
```

## Lưu ý

- **Khác bài giảng:** bài giảng dùng `budget_tokens` với Haiku 4.5. Trên Claude 4.7 trở về sau, `budget_tokens` trả lỗi 400; dùng `thinking: {"type": "adaptive"}` và `output_config.effort`.
- Bài giảng có nhắc một chuỗi đặc biệt để ép sinh `redacted_thinking` khi kiểm thử. Bài này không ghi lại chuỗi đó; hãy tra tài liệu nếu cần.
- Câu bẫy: "muốn Claude nghĩ ít hơn thì viết vào system prompt". Cách nên làm trước là hạ `effort`, vì đây là nút đã hiệu chỉnh; chỉ dẫn bằng lời phụ thuộc cách viết.
- Câu bẫy: "`display: \"omitted\"` giúp tiết kiệm tiền". Sai. Chỉ thay đổi thứ bạn nhìn thấy, không thay đổi số token bị tính.

## Tự kiểm tra

1. Theo bài giảng, nên bật hoặc tăng thinking khi nào?
   - A. Ngay từ đầu cho mọi prompt.
   - B. Sau khi đã tối ưu prompt mà độ chính xác vẫn chưa đạt.
   - C. Chỉ khi dùng model nhỏ.
   - D. Khi cần giảm độ trễ.
2. Code lưu lịch sử bằng cách chỉ giữ block có `type == "thinking"` và `type == "tool_use"`. Lỗi tiềm ẩn là gì?
   - A. Không có lỗi.
   - B. Bỏ mất block `redacted_thinking`, làm hỏng hội thoại có tool.
   - C. Tốn thêm token.
   - D. Cache bị ghi hai lần.
3. Ứng dụng đổi `effort` từ `medium` sang `high` ở giữa một cuộc hội thoại dài đang dùng prompt caching. Điều gì xảy ra?
   - A. Không ảnh hưởng gì.
   - B. Cache phần `messages` bị mất hiệu lực, phải ghi cache lại.
   - C. API trả lỗi 400.
   - D. `effort` mới chỉ áp dụng sau 5 phút.

<details>
<summary>Đáp án</summary>

1. B: thinking tốn token và độ trễ, nên chỉ dùng khi prompt tốt vẫn chưa đủ.
2. B: phải gửi lại nguyên vẹn mọi block thinking, kể cả bản bị che.
3. B: cấu hình thinking và `effort` nằm trong prompt, đổi là đổi tiền tố cache.

</details>

## Nguồn

- [Building with the Claude API · Extended thinking](https://academy.claude.com/courses/building-with-the-claude-api/extended-thinking)
- [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking)
- [Steering thinking](https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost)
- [Extended thinking (legacy)](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)
