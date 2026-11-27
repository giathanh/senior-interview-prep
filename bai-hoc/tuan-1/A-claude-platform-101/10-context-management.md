# W1-A10 · Quản lý ngữ cảnh (Context management)

> **Khoá:** Claude Platform 101 · **Bài gốc:** Context management ([link](https://academy.claude.com/courses/claude-platform-101)) · **Đọc:** ~4 phút

## Bạn sẽ học được gì

- Hiểu những thành phần nào chiếm dụng context window và hiện tượng context rot.
- Phân biệt các chiến lược quản lý ngữ cảnh: compaction, context editing và đo token trước khi gửi.
- Biết cách bật server-side context editing qua API và tránh ảnh hưởng xấu đến prompt caching.

## Nội dung chính

**Context window (cửa sổ ngữ cảnh)** là "bộ nhớ làm việc" chứa system prompt (chỉ dẫn chung), định nghĩa tool (công cụ), lịch sử `messages` (gồm `tool_result`, ảnh, PDF) và đầu ra kèm thinking (suy nghĩ trước khi trả lời). Các model hiện hành (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, `claude-fable-5-2`) mặc định có cửa sổ 1M token (đơn vị văn bản tính phí) và tối đa 128K output token.

Tuy cửa sổ lớn, nhồi quá nhiều thông tin lại phản tác dụng. Khi token tăng cao, độ chính xác và khả năng bám sát chi tiết giảm dần — hiện tượng gọi là **context rot** (suy giảm chất lượng ngữ cảnh). Với agent chạy nhiều lượt, quản lý ngữ cảnh giúp giữ chi phí thấp và chất lượng ổn định.

### Các chiến lược quản lý ngữ cảnh

Anthropic cung cấp các cơ chế phía server giúp giữ ngữ cảnh gọn mà không phải tự viết lại toàn bộ lịch sử ở client:

| Chiến lược | Cơ chế | Khi nào nên dùng |
|---|---|---|
| **Compaction (nén ngữ cảnh)** | Thay các lượt hội thoại cũ bằng bản tóm tắt do Claude tạo trên server | Chiến lược chính cho hội thoại và agent chạy rất dài |
| **Tool result clearing** | Tự động xoá các `tool_result` (kết quả công cụ) cũ nhất khi vượt ngưỡng | Agent gọi nhiều tool trả về tệp, log hoặc kết quả tìm kiếm dài |
| **Thinking block clearing** | Kiểm soát số lượt giữ lại các khối `thinking` cũ | Hội thoại dài có bật thinking, cần cân bằng ngữ cảnh và cache |
| **Token counting** | Gọi API ước lượng token trước khi gửi request thật | Chủ động quyết định thời điểm nén hoặc cắt bớt dữ liệu |

### Compaction và Context editing

- **Server-side compaction** (beta) có hai chế độ: *on-demand compaction* (khuyến nghị, beta `compact-2026-09-04`, bạn quyết định khi nào nén, có thể chạy nền và giữ nguyên vài lượt gần nhất) và *threshold compaction* (API tự nén khi input vượt ngưỡng cấu hình).
- **Context editing** (beta `context-management-2025-06-27`) áp dụng ngay trên server trước khi prompt đến model, gồm `clear_tool_uses_20250919` và `clear_thinking_20251015`. Client vẫn giữ nguyên lịch sử đầy đủ, không cần tự đồng bộ bản đã bị cắt.

## Ví dụ code

```python
import anthropic

client = anthropic.Anthropic()

messages = [{"role": "user", "content": "Tìm tin mới về AI và tóm tắt 3 ý chính."}]

# Ước lượng số token đầu vào trước khi gửi request chính
token_info = client.messages.count_tokens(
    model="claude-opus-5-5",
    messages=messages,
)
print("Input tokens:", token_info.input_tokens)

# Bật context editing phía server để tự dọn tool_result cũ khi ngữ cảnh phình to
response = client.beta.messages.create(
    model="claude-opus-5-5",
    max_tokens=4096,
    messages=messages,
    tools=[{"type": "web_search_20260209", "name": "web_search"}],
    betas=["context-management-2025-06-27"],
    context_management={
        "edits": [{"type": "clear_tool_uses_20250919"}],
    },
)

for block in response.content:
    if block.type == "text":
        print(block.text)
```

## Lưu ý

- **Tính đủ token khi bật prompt caching (cache prompt):** tổng token vào context window là `input_tokens + cache_read_input_tokens + cache_creation_input_tokens`.
- **Tác động lên cache:** xoá `tool_result` hoặc `thinking` cũ làm mất hiệu lực cache từ điểm bị xoá. Đặt `clear_at_least` đủ lớn để lượng token tiết kiệm bù chi phí ghi cache mới.
- **Preserved thinking:** trên các model giữ thinking giữa các lượt (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, `claude-fable-5-2`), context editing phía server không làm hỏng khối thinking, còn tự sửa lịch sử phía client có thể làm hỏng thinking của các lượt sau.

## Tự kiểm tra

1. Hiện tượng *context rot* mô tả vấn đề gì?
   - A. API tự động từ chối request quá 10 lượt.
   - B. Độ chính xác và khả năng truy xuất thông tin của model giảm khi ngữ cảnh quá dài và nhiều nhiễu.
   - C. Model quên system prompt ngay ở lượt thứ hai.
   - D. Chi phí mỗi token tăng gấp đôi sau mỗi lượt.
2. Khi dùng `clear_tool_uses_20250919` trong `context_management`, ứng dụng client có phải tự xoá các lượt cũ trong mảng `messages` cục bộ không?
   - A. Có, bắt buộc phải đồng bộ ngay.
   - B. Không, chỉnh sửa diễn ra phía server trước khi gửi vào model; client giữ nguyên lịch sử gốc.
   - C. Chỉ cần xoá khi dùng với Haiku.
   - D. Có, nếu không sẽ lỗi 400.
3. Chiến lược nào được Anthropic khuyến nghị làm giải pháp chính cho hội thoại hoặc agent chạy rất dài?
   - A. Tắt hoàn toàn tool use.
   - B. Tăng `max_tokens` lên tối đa.
   - C. Server-side compaction (nén ngữ cảnh phía server).
   - D. Gửi lại từng câu hỏi mà không giữ lịch sử.

<details>
<summary>Đáp án</summary>

1. B: Dù cửa sổ ngữ cảnh lớn đến 1M token, nội dung thừa và quá dài vẫn làm giảm khả năng tập trung và độ chính xác của model.
2. B: Context editing chạy phía server nên client giữ nguyên toàn bộ lịch sử hội thoại, đồng thời tránh làm hỏng thinking blocks trên các model mới.
3. C: Server-side compaction tóm tắt các lượt cũ ngay trên server, giữ ngữ cảnh nhỏ gọn cho các tác vụ chạy dài.

</details>

## Nguồn

- [Claude Platform 101](https://academy.claude.com/courses/claude-platform-101)
- [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)
- [Compaction overview](https://platform.claude.com/docs/en/build-with-claude/compaction)
- Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng.
