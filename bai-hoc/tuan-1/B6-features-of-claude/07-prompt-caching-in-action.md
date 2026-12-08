# W1-B6-07 · Thực hành prompt caching (Prompt caching in action)

> **Khoá:** Building with the Claude API · **Bài gốc:** Prompt caching in action ([link](https://academy.claude.com/courses/building-with-the-claude-api/prompt-caching-in-action)) · **Đọc:** ~7 phút

## Bạn sẽ học được gì

- Thêm cache cho tool definition và system prompt vào hàm `chat()` dùng chung, mà không làm hỏng dữ liệu gốc.
- Đọc `usage` qua nhiều request để thấy cache được ghi, được đọc và bị ghi lại một phần.
- Tính tổng input token và chi phí thật khi có cache.

## Nội dung chính

Bài này áp dụng luật ở [W1-B6-06](06-rules-of-prompt-caching.md) vào một trợ lý lập trình có system prompt khoảng 6.000 token và một bộ tool có schema phức tạp. Đây là hai phần gần như không đổi giữa các request, nên đáng cache nhất.

### Cache tool definition: sửa bản sao, không sửa bản gốc

Breakpoint đặt ở **tool cuối cùng** sẽ cache toàn bộ danh sách tool. Bài giảng không gắn `cache_control` thẳng vào list `tools` truyền vào. Thay vào đó, hàm tạo bản sao của list và bản sao của tool cuối, gắn `cache_control` vào bản sao, rồi đưa list mới vào request.

Lý do: list `tools` thường là biến dùng chung. Nếu gắn trực tiếp, lần sau sắp xếp lại tool, tool cũ vẫn còn dính `cache_control`, và breakpoint nằm sai chỗ mà bạn không biết.

### Cache system prompt

Đổi chuỗi `system` thành danh sách một block `text` có `cache_control`. Vì `system` đứng sau `tools` trong tiền tố, breakpoint này cache cả tools lẫn system.

### Đọc `usage` qua các request

| Request | Điều xảy ra | `usage` cho thấy |
|---|---|---|
| 1 | Lần đầu | `cache_creation_input_tokens` ≈ 6.000+, `cache_read_input_tokens` = 0 |
| 2 (trong 5 phút, giữ nguyên prompt) | Trúng cache | `cache_read_input_tokens` ≈ cùng con số đó |
| 3 (sửa một ký tự trong system) | Tools vẫn trúng, system ghi lại | Có cả phần đọc (tools) lẫn phần ghi mới (system) |

Ở request 3, bạn chỉ đọc lại được phần tools khi bản thân tools đã đủ ngưỡng token tối thiểu và có breakpoint riêng. Breakpoint ở phần dưới ngưỡng không ghi gì cả.

Bài giảng nhấn mạnh: sửa **một ký tự** trong tools hoặc system là mất cache của phần đó và mọi phần sau.

### Tính tổng input và chi phí

`input_tokens` khi dùng cache **chỉ là phần sau breakpoint cuối**, không phải tổng. Tổng input thật là:

```text
tổng input = cache_read_input_tokens + cache_creation_input_tokens + input_tokens
```

Hiểu sai chỗ này dẫn tới báo cáo chi phí và ước tính rate limit thấp hơn thực tế. Mỗi phần có giá riêng: đọc cache 0,1× (Opus 5.5 và Sonnet 5.5: 0,05×), ghi cache 1,25× (TTL 5 phút) hoặc 2× (TTL 1 giờ), còn `input_tokens` theo giá thường. Khi dùng TTL 1 giờ, đối tượng `usage.cache_creation` tách số token ghi theo `ephemeral_5m_input_tokens` và `ephemeral_1h_input_tokens`.

### Khi nào áp dụng

Hợp với: schema tool ổn định, system prompt ít đổi, ứng dụng gửi nhiều request có ngữ cảnh giống nhau trong thời gian ngắn. Không hợp với: lưu trữ lâu dài, nội dung đổi liên tục. Khi cache trượt mà không rõ vì sao, tài liệu có tính năng **cache diagnostics**, so hai request liên tiếp và chỉ ra chỗ tiền tố bắt đầu khác nhau.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()
MODEL = "claude-opus-5-5"
PRICE_IN = 4.00  # USD / triệu token input của Opus 5.5

def chat(messages, system=None, tools=None):
    params = {"model": MODEL, "max_tokens": 2048, "messages": messages}

    if tools:
        tools_clone = tools.copy()             # sao chép list
        last_tool = tools_clone[-1].copy()     # sao chép tool cuối
        last_tool["cache_control"] = {"type": "ephemeral"}
        tools_clone[-1] = last_tool            # list gốc không bị sửa
        params["tools"] = tools_clone

    if system:
        params["system"] = [
            {"type": "text", "text": system, "cache_control": {"type": "ephemeral"}}
        ]

    response = client.messages.create(**params)
    report(response.usage)
    return response

def report(u):
    total = u.cache_read_input_tokens + u.cache_creation_input_tokens + u.input_tokens
    # Opus 5.5: đọc 0,05x, ghi TTL 5 phút 1,25x, phần còn lại giá thường
    cost = (u.cache_read_input_tokens * 0.05 + u.cache_creation_input_tokens * 1.25 + u.input_tokens) * PRICE_IN / 1e6
    print(f"tổng input={total} | đọc={u.cache_read_input_tokens} ghi={u.cache_creation_input_tokens} "
          f"thường={u.input_tokens} | ~${cost:.4f}")
```

## Lưu ý

- Câu bẫy: "`input_tokens` là tổng số token đã gửi". Sai khi có cache. Tổng là `cache_read_input_tokens + cache_creation_input_tokens + input_tokens` (xem thêm [W1-A10](../A-claude-platform-101/10-context-management.md)).
- Hàm `report()` chỉ đúng với TTL 5 phút và giá của Opus 5.5. Đổi model hoặc dùng TTL 1 giờ thì phải đổi hệ số.
- `tools.copy()` và `dict.copy()` là sao chép nông. Như vậy đủ cho trường hợp này vì chỉ thêm key mới vào bản sao của tool cuối, không sửa object lồng bên trong.
- Bài giảng không có số liệu giá và công thức tổng input. Hai phần này lấy từ tài liệu hiện hành (11/2026).

## Tự kiểm tra

1. Vì sao hàm `chat()` sao chép list `tools` trước khi gắn `cache_control`?
   - A. Vì API không chấp nhận list gốc.
   - B. Để không sửa biến dùng chung; nếu sau này đổi thứ tự tool, breakpoint cũ không bị dính sai chỗ.
   - C. Để tiết kiệm token.
   - D. Vì `cache_control` chỉ gắn được vào bản sao.
2. Một phản hồi có `cache_read_input_tokens = 6000`, `cache_creation_input_tokens = 0`, `input_tokens = 40`. Tổng input là bao nhiêu?
   - A. 40
   - B. 6.000
   - C. 6.040
   - D. 12.040
3. Bạn sửa một ký tự trong system prompt, tools giữ nguyên và có breakpoint riêng đủ ngưỡng. Request tiếp theo thế nào?
   - A. Trượt toàn bộ cache.
   - B. Đọc cache phần tools, ghi cache mới cho system.
   - C. Đọc cache cả tools và system.
   - D. Lỗi 400.

<details>
<summary>Đáp án</summary>

1. B: tránh tác dụng phụ trên dữ liệu dùng chung.
2. C: cộng cả ba trường.
3. B: tools đứng trước system trong tiền tố nên vẫn khớp; system thay đổi nên phải ghi lại.

</details>

## Nguồn

- [Building with the Claude API · Prompt caching in action](https://academy.claude.com/courses/building-with-the-claude-api/prompt-caching-in-action)
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
