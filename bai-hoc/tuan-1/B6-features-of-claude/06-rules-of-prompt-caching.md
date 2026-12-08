# W1-B6-06 · Luật của prompt caching (Rules of prompt caching)

> **Khoá:** Building with the Claude API · **Bài gốc:** Rules of prompt caching ([link](https://academy.claude.com/courses/building-with-the-claude-api/rules-of-prompt-caching)) · **Đọc:** ~8 phút

## Bạn sẽ học được gì

- Đặt cache breakpoint đúng chỗ và đúng cú pháp (dạng đầy đủ của content block).
- Giải thích luật khớp tiền tố: vì sao sửa một ký tự cũng làm trượt cache, và thay đổi nào làm mất cache ở phần nào.
- Phát hiện cache âm thầm không hoạt động bằng các trường `usage`.

## Nội dung chính

Bài này đi tiếp [W1-B6-05](05-prompt-caching.md). Phần dưới dùng cache breakpoint đặt tay; automatic caching tuân theo cùng các luật.

### Luật 1: cache tính đến hết breakpoint

Bạn đánh dấu một block bằng `cache_control: {"type": "ephemeral"}`. Mọi thứ **từ đầu request đến hết block đó** được cache. Phần sau breakpoint được xử lý bình thường.

Một breakpoint đặt ở tin nhắn thứ năm sẽ cache luôn cả bốn tin nhắn trước nó, gồm cả lượt `user` lẫn `assistant`.

Breakpoint đặt được trên: tool definition, block trong `system`, block text, ảnh và tài liệu trong lượt `user`, block `tool_use` và `tool_result`. System prompt và tool definition là ứng viên tốt nhất vì hiếm khi đổi. Không đặt trực tiếp được trên block `thinking` hay block text rỗng.

### Luật 2: phải dùng dạng đầy đủ

Tin nhắn viết gọn `"content": "Chào bạn"` là một chuỗi, không có chỗ gắn `cache_control`. Muốn đặt breakpoint, đổi sang dạng đầy đủ: một danh sách content block, rồi gắn `cache_control` vào block cần cache. Với `system` cũng vậy: đổi chuỗi thành danh sách có một block `text`.

### Luật 3: khớp chính xác từng ký tự, theo thứ tự `tools` → `system` → `messages`

Request sau chỉ trúng cache khi toàn bộ nội dung từ đầu đến hết breakpoint **giống hệt** request trước. Thêm một chữ "please" vào system prompt là trượt.

Vì tiền tố ghép theo thứ tự `tools` → `system` → `messages`, thay đổi ở tầng trước làm mất cache của chính tầng đó và mọi tầng sau:

| Thay đổi | Cache `tools` | Cache `system` | Cache `messages` |
|---|---|---|---|
| Sửa tool definition | ✘ | ✘ | ✘ |
| Sửa system prompt | ✓ | ✘ | ✘ |
| Bật/tắt web search hoặc citations | ✓ | ✘ | ✘ |
| Đổi `tool_choice` | ✓ | ✓ | ✘ |
| Thêm hoặc bỏ ảnh | ✓ | ✓ | ✘ |
| Đổi cấu hình thinking hoặc `effort` | Tuỳ model | Tuỳ model | ✘ |

Hệ quả: đặt nội dung ổn định lên đầu, nội dung hay đổi xuống cuối.

### Luật 4: chỉ ghi ở breakpoint, đọc lùi tối đa 20 block

Mỗi breakpoint ghi đúng một mục cache cho tiền tố kết thúc ở đó. Khi đọc, API tính tiền tố tại breakpoint; nếu không khớp, nó lùi từng block, tối đa 20 vị trí, để tìm mục mà **request trước đã ghi**. Nó không tự tìm và cache phần ổn định nằm phía trước.

Lỗi kinh điển: system dài cố định (block 1–5), rồi block 6 chứa thời gian hiện tại và câu hỏi. Đặt breakpoint ở block 6 thì mỗi request ghi một mục mới (vì thời gian đổi), không bao giờ đọc được. Hãy đặt breakpoint ở block 5, block cuối cùng không đổi.

Với hội thoại dài, nếu mỗi lượt thêm từ 20 block trở lên, lần đọc lùi sẽ không tới được mục cũ. Khi đó thêm một breakpoint thứ hai gần đó. Tối đa **4 breakpoint** mỗi request.

### Luật 5: đủ độ dài tối thiểu, nếu không thì âm thầm bỏ qua

Phần được cache phải đạt số token tối thiểu. Ngưỡng tính trên **tổng các block được cache**, không phải từng block. Mức hiện hành là 512 token với Opus 5.5, Sonnet 5.5, Haiku 5.5; bài giảng dùng Haiku 4.5 với ngưỡng 4.096 token.

Dưới ngưỡng, request vẫn chạy bình thường, **không báo lỗi**, chỉ là không có cache. Cách duy nhất để phát hiện là đọc `usage`: nếu `cache_creation_input_tokens` và `cache_read_input_tokens` đều bằng 0 thì cache không hoạt động.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

tools = [
    {"name": "search_docs", "description": "Tìm trong tài liệu nội bộ", "input_schema": {"type": "object", "properties": {"q": {"type": "string"}}, "required": ["q"]}},
    {
        "name": "create_ticket",
        "description": "Tạo ticket hỗ trợ",
        "input_schema": {"type": "object", "properties": {"title": {"type": "string"}}, "required": ["title"]},
        "cache_control": {"type": "ephemeral"},  # breakpoint 1: cache toàn bộ tools
    },
]

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    tools=tools,
    # Dạng đầy đủ: system là danh sách block để gắn được cache_control
    system=[
        {
            "type": "text",
            "text": "Bạn là trợ lý hỗ trợ kỹ thuật... (hướng dẫn dài, cố định)",
            "cache_control": {"type": "ephemeral"},  # breakpoint 2: tools + system
        }
    ],
    # Phần hay đổi (thời gian, câu hỏi) nằm SAU breakpoint
    messages=[{"role": "user", "content": "Bây giờ là 09:15. Máy in tầng 3 hỏng, xử lý sao?"}],
)

u = response.usage
if u.cache_creation_input_tokens == 0 and u.cache_read_input_tokens == 0:
    print("Không có cache: kiểm tra ngưỡng token tối thiểu và vị trí breakpoint")
```

## Lưu ý

- Câu bẫy: "đặt breakpoint ở block cuối cùng cho chắc". Sai nếu block cuối đổi mỗi request. Đặt ở block cuối cùng **không đổi**.
- Câu bẫy: "dưới ngưỡng token thì API báo lỗi". Sai. API âm thầm bỏ qua cache; phải kiểm tra `usage`.
- Một số ngôn ngữ (như Go, Swift) đổi thứ tự key khi tạo JSON. Thứ tự key trong `tool_use` không ổn định cũng làm trượt cache.
- **Khác bài giảng:** ngưỡng 4.096 token trong bài giảng là của Haiku 4.5. Model hiện hành có ngưỡng 512 token. Bảng thay đổi làm mất cache và luật đọc lùi 20 block lấy từ tài liệu hiện hành.

## Tự kiểm tra

1. System prompt 3.000 token, bạn thêm chữ "Cảm ơn." vào cuối. Request sau có trúng cache của phần `system` không?
   - A. Có, vì phần lớn nội dung giống nhau.
   - B. Không, vì nội dung đến hết breakpoint phải giống hệt.
   - C. Có, nếu trong vòng 5 phút.
   - D. Chỉ trúng phần `messages`.
2. Bạn sửa mô tả của một tool. Phần nào mất cache?
   - A. Chỉ `tools`.
   - B. `tools` và `system`, giữ `messages`.
   - C. Cả `tools`, `system` và `messages`.
   - D. Không phần nào.
3. Phản hồi có `cache_creation_input_tokens = 0` và `cache_read_input_tokens = 0` dù đã gắn `cache_control`. Nguyên nhân khả dĩ nhất?
   - A. Phần được cache ngắn hơn ngưỡng token tối thiểu của model.
   - B. Cache đang đầy.
   - C. Phải bật beta header.
   - D. Model không hỗ trợ caching.

<details>
<summary>Đáp án</summary>

1. B: khớp chính xác từng ký tự tới hết breakpoint.
2. C: `tools` đứng đầu tiền tố nên sửa tool làm mất cache mọi tầng sau.
3. A: dưới ngưỡng thì không cache và không báo lỗi; mọi model đang hoạt động đều hỗ trợ caching.

</details>

## Nguồn

- [Building with the Claude API · Rules of prompt caching](https://academy.claude.com/courses/building-with-the-claude-api/rules-of-prompt-caching)
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
